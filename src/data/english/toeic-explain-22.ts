/**
 * TOEIC(R) L&R 形式 模試 22 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 22
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_22: ToeicExplain = {
  "id": "toeic-test-22",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "mover",
          "m": "引っ越し業者、運搬作業員"
        },
        {
          "w": "place",
          "m": "~を置く、配置する"
        },
        {
          "w": "next to ~",
          "m": "~の隣に"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Tiwari さんは運搬作業員に、新しい机を彼女の事務室の隣に置くよう頼みました。",
          "correct": "選択肢は代名詞 she のさまざまな形。空所は前置詞 next to の後ろにあり、さらに後ろに名詞 office が続いている。名詞の前に置いて「誰の事務室か」を示すのは所有格なので、her を入れると「彼女の事務室の隣に」となり、形も意味も合う。her は目的格と所有格が同じ形なので、ここでは所有格として働いている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼女のもの(所有代名詞)",
              "why": "「彼女のもの」と1語で名詞の働きをする形。後ろに office があるので hers office とは言えない。next to hers だけなら成り立つので、前置詞の後ろだけ見た人が選ぶ。"
            },
            {
              "label": "B",
              "jp": "彼女は(主格)",
              "why": "主格は動詞の主語になる形で、前置詞の後ろにも名詞の前にも置けない。"
            },
            {
              "label": "C",
              "jp": "彼女の(所有格)、彼女を(目的格)"
            },
            {
              "label": "D",
              "jp": "彼女自身(再帰代名詞)",
              "why": "主語と同じ人を指すときの形だが、名詞 office の前に置いて修飾することはできない。主語が Ms. Tiwari なので選びたくなる。"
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
          "w": "self-service machine",
          "m": "セルフ式の機械、セルフレジ"
        },
        {
          "w": "now",
          "m": "(以前と違って)今では"
        },
        {
          "w": "securely",
          "m": "安全に、しっかりと"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "Town Square Grocery の客は、今ではセルフ式の機械で安全に支払いをすることができます。",
          "correct": "選択肢は secure の派生語と変化形。can pay の pay はここでは目的語を取らない自動詞「支払いをする」として使われていて、空所の後ろは at the self-service machines という場所の説明が続くだけ。動詞 pay を修飾する語が入るので、副詞の securely を入れると「安全に支払いができる」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "安全、警備(名詞)",
              "why": "pay の目的語として名詞を入れたくなるが、「安全を支払う」では意味が通らない。払うのは代金。"
            },
            {
              "label": "B",
              "jp": "確保された、固定された(過去分詞)",
              "why": "過去分詞は名詞を修飾するか受動態を作る形で、動詞 pay を後ろから修飾できない。"
            },
            {
              "label": "C",
              "jp": "安全に(副詞)"
            },
            {
              "label": "D",
              "jp": "安全な(形容詞)、~を確保する(動詞)",
              "why": "形容詞は動詞を修飾できない。pay secure と並べると口語的に聞こえて誘われるが、ここで必要なのは副詞。"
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
          "w": "waiting room",
          "m": "待合室"
        },
        {
          "w": "so ~ that ...",
          "m": "とても~なので…"
        },
        {
          "w": "fall asleep",
          "m": "眠りに落ちる、寝てしまう"
        },
        {
          "w": "appointment",
          "m": "(診察などの)予約"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "新しい待合室はとても快適なので、予約の時間が来る前に眠ってしまう患者もいます。",
          "correct": "選択肢は全て形容詞。so ------- that ...「とても~なので…」の形で、that 以下が結果を表す。結果は「予約の前に眠ってしまう患者もいる」なので、眠くなるほどの待合室の様子が空所に入る。comfortable「快適な」を入れると、くつろげるから眠ってしまうという因果がつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "明るい",
              "why": "新しい部屋の褒め言葉として選びたくなるが、明るいことは眠ってしまう理由にならない。むしろ逆。"
            },
            {
              "label": "B",
              "jp": "狭い",
              "why": "部屋の様子を表す語だが、狭いと眠ってしまうという結果につながらない。"
            },
            {
              "label": "C",
              "jp": "混雑した",
              "why": "待合室でよく使う語なので誘われるが、混んでいることは眠る理由にならない。待ち時間が長いと読み込みすぎた人が選ぶ。"
            },
            {
              "label": "D",
              "jp": "快適な"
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
          "w": "visitor",
          "m": "来訪者"
        },
        {
          "w": "sign in",
          "m": "(名前を書いて)受付をする、記帳する"
        },
        {
          "w": "front desk",
          "m": "受付"
        },
        {
          "w": "design studio",
          "m": "デザイン事務所"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "来訪者は、デザイン事務所に入る前に、受付で記帳しなければなりません。",
          "correct": "選択肢は前置詞や接続詞として使う語。空所の後ろは entering the design studio という動名詞のかたまり。受付で記帳するのは事務所に入る前のことなので、before を入れると「事務所に入る前に受付で記帳しなければならない」と順序が合う。before は前置詞として動名詞を後ろに取れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(3つ以上)の間で",
              "why": "後ろに複数の人や物が来る前置詞。entering という動作の前には置けない。"
            },
            {
              "label": "B",
              "jp": "~以来",
              "why": "ある時点からの継続を表し、ふつう現在完了と組む。must sign in という一回の義務とは合わない。"
            },
            {
              "label": "C",
              "jp": "~まで(ずっと)",
              "why": "「入るまでずっと記帳し続ける」となり意味が通らない。until は動作が続く場合に使う。"
            },
            {
              "label": "D",
              "jp": "~の前に"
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
          "w": "branch",
          "m": "支店"
        },
        {
          "w": "downtown",
          "m": "中心街の、繁華街の"
        },
        {
          "w": "hold a meeting",
          "m": "会議を開く"
        },
        {
          "w": "staff meeting",
          "m": "職員会議"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "中心街にある2つの支店の支店長は、毎週月曜日の朝に職員会議を開きます。",
          "correct": "選択肢は動詞 hold の変化形。この文には述語動詞が無いので、空所に述語動詞が入る。主語は The manager で、of the two downtown branches はそれを修飾しているだけ。主語は3人称単数で、every Monday morning は習慣を表すので、現在形の holds が合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "開くこと、開くために(不定詞)",
              "why": "不定詞は述語動詞になれない。文に動詞が無いまま終わる。"
            },
            {
              "label": "B",
              "jp": "開く(3人称単数現在形)"
            },
            {
              "label": "C",
              "jp": "開いている(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。is holding なら成り立つが be 動詞が無い。"
            },
            {
              "label": "D",
              "jp": "開く(原形、現在形)",
              "why": "空所の直前の branches を主語と見誤った人を誘う形。本当の主語は単数の The manager なので、s が要る。"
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
          "w": "lead",
          "m": "~を担当する、指導する"
        },
        {
          "w": "training session",
          "m": "研修会"
        },
        {
          "w": "be away",
          "m": "不在である、出かけている"
        },
        {
          "w": "conference",
          "m": "会議、学会"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "Tate さんが会議に出かけていて不在なので、Valdez さんが今日の研修会を担当します。",
          "correct": "選択肢は全て接続詞。前半は「Valdez さんが今日の研修を担当する」、後半は「Tate さんが会議で不在だ」。Tate さんが不在であることが、Valdez さんが代わりに担当する理由になっている。理由を表す because を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~でない限り",
              "why": "「Tate さんが不在でない限り担当する」となり、いるときだけ代わりに担当するという逆の話になる。"
            },
            {
              "label": "B",
              "jp": "~だけれども",
              "why": "不在であることと代わりに担当することは逆接の関係ではない。「~なのに」とつなぐ理由が無い。"
            },
            {
              "label": "C",
              "jp": "~するように、~するために",
              "why": "「Tate さんが不在になるように担当する」となり、目的として意味が通らない。"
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
          "w": "attached",
          "m": "添付された"
        },
        {
          "w": "floor plan",
          "m": "間取り図、平面図"
        },
        {
          "w": "measurement",
          "m": "寸法"
        },
        {
          "w": "review",
          "m": "~を見直す、確認する"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "添付の間取り図を確認して、寸法に間違いがあればお知らせください。",
          "correct": "選択肢は全て動詞の原形。空所の後ろは the attached floor plan で、その後に「寸法に間違いがあれば知らせてほしい」と続く。間違いを見つけるには図に目を通す必要があるので、review「~を確認する、見直す」を入れると、図を確認してから間違いを知らせるという流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を届ける",
              "why": "添付で送られた図を相手が届ける話ではない。届けても寸法の間違いは見つからない。"
            },
            {
              "label": "B",
              "jp": "~を承認する",
              "why": "書類と相性のよい語なので誘われるが、承認しておいて「間違いがあれば言って」と続けるのは順序が逆。"
            },
            {
              "label": "C",
              "jp": "~を額に入れる",
              "why": "図や写真と結びつく語だが、額に入れても寸法の確認にはならない。"
            },
            {
              "label": "D",
              "jp": "~を確認する、見直す"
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
          "w": "real estate agency",
          "m": "不動産会社"
        },
        {
          "w": "handle",
          "m": "~を扱う、処理する"
        },
        {
          "w": "growing",
          "m": "増えつつある"
        },
        {
          "w": "listing",
          "m": "(売り出し中の)物件情報"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "その不動産会社は、増え続ける物件情報に対応するため、助手を2人雇いました。",
          "correct": "選択肢は assist の派生語と変化形。空所は has hired の目的語で、直前に two があるので、数えられる名詞の複数形が入る。assistants「助手」を入れると「助手を2人雇った」となり、形も意味も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "助手、アシスタント(名詞の複数形)"
            },
            {
              "label": "B",
              "jp": "~を手伝う(動詞)",
              "why": "two の後ろに動詞は置けない。hired の目的語にもなれない。"
            },
            {
              "label": "C",
              "jp": "援助、支援(名詞)",
              "why": "名詞が入ると分かった人を誘う語。ただし assistance は数えられない名詞で、two assistance とは言えない。雇うのも人。"
            },
            {
              "label": "D",
              "jp": "手伝った(過去形、過去分詞)",
              "why": "過去分詞は名詞を修飾する形で、two assisted だけでは雇った相手がいなくなる。"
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
          "w": "heavy rain",
          "m": "大雨"
        },
        {
          "w": "grand opening",
          "m": "開店記念行事、グランドオープン"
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
          "no": 109,
          "questionJp": "大雨にもかかわらず、新しい支店のグランドオープンは予定どおり行われました。",
          "correct": "選択肢は全て前置詞。空所の後ろは the heavy rain「大雨」、後半は「予定どおり行われた」。大雨はふつう行事の中止や延期の原因になるので、それでも予定どおり行われたなら逆接の関係。Despite「~にもかかわらず」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~のために、~が原因で",
              "why": "雨と行事の組み合わせから因果を表す語を選びたくなるが、「大雨のために予定どおり行われた」では理由になっていない。"
            },
            {
              "label": "B",
              "jp": "~に沿って",
              "why": "道や川などに沿うことを表す語で、雨とは組まない。"
            },
            {
              "label": "C",
              "jp": "~にもかかわらず"
            },
            {
              "label": "D",
              "jp": "~なしで、~がなければ",
              "why": "「大雨がなければ」と仮定の意味になり、実際に大雨が降ったという文の内容と合わない。"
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
          "w": "insurance",
          "m": "保険"
        },
        {
          "w": "claim",
          "m": "(保険金の)請求",
          "star": "★ 日本語の「クレーム(苦情)」とは違う。保険では「保険金の請求」"
        },
        {
          "w": "instead of ~ing",
          "m": "~する代わりに"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "Tower Insurance の顧客は、今では事務所に出向く代わりに、オンラインで保険金を請求できるようになりました。",
          "correct": "選択肢は全て動詞の原形。主語は保険会社の customers「顧客」で、目的語は a claim「保険金の請求」。顧客が請求についてすることは、請求を出すこと。submit「~を提出する」を入れると「オンラインで保険金請求を提出できる」となり、instead of visiting an office「事務所に出向く代わりに」ともつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を調査する",
              "why": "請求を調べるのは保険会社の側で、顧客がすることではない。"
            },
            {
              "label": "B",
              "jp": "~を承認する",
              "why": "claim と組む語だが、請求を承認するのは保険会社。顧客が自分の請求を承認することはない。"
            },
            {
              "label": "C",
              "jp": "~を却下する",
              "why": "これも保険会社がする動作。顧客が却下しても意味が無い。"
            },
            {
              "label": "D",
              "jp": "~を提出する"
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
          "w": "supervisor",
          "m": "監督者、上司"
        },
        {
          "w": "cleaning staff",
          "m": "清掃スタッフ"
        },
        {
          "w": "schedule",
          "m": "勤務表、予定"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "新しい勤務表が始まる前に、監督者は清掃スタッフの一人一人と話をしました。",
          "correct": "選択肢は数や範囲を表す語。空所の後ろは member という数えられる名詞の単数形で、前に冠詞が無い。単数名詞の前に冠詞なしで置けるのは each「それぞれの」だけ。each を入れると「清掃スタッフの一人一人と話した」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それぞれの、各~"
            },
            {
              "label": "B",
              "jp": "両方の",
              "why": "後ろに複数形の名詞が来る語。member が単数形なので合わない。"
            },
            {
              "label": "C",
              "jp": "全ての",
              "why": "「全員と話した」という意味で選びたくなるが、all の後ろは複数形か数えられない名詞。all members なら成り立つ。"
            },
            {
              "label": "D",
              "jp": "いくつかの",
              "why": "後ろは複数形の名詞。several member とは言えない。"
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
          "w": "checkout system",
          "m": "会計システム、レジのシステム"
        },
        {
          "w": "payment process",
          "m": "支払いの手続き"
        },
        {
          "w": "cashier",
          "m": "レジ係"
        },
        {
          "w": "considerably",
          "m": "かなり、相当に"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "新しい会計システムによって、レジ係にとって支払いの手続きがかなり速くなりました。",
          "correct": "選択肢は consider の派生語と変化形。文の形は make A B「A を B にする」で、A が the payment process、B が faster。空所は形容詞の比較級 faster の直前にあり、それを修飾する語が入る。形容詞を修飾するのは副詞なので、considerably「かなり」を入れると「かなり速くした」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "考慮、配慮(名詞)",
              "why": "名詞は faster を修飾できない。make A B の B に入れても process が consideration になるのでは意味が通らない。"
            },
            {
              "label": "B",
              "jp": "かなり(副詞)"
            },
            {
              "label": "C",
              "jp": "~を考慮する(動詞)",
              "why": "make A do「A に~させる」の形と思わせるが、process が考慮するのでは意味が通らず、後ろの faster も浮く。"
            },
            {
              "label": "D",
              "jp": "かなりの、相当な(形容詞)",
              "why": "意味は近いので選びたくなるが、形容詞は名詞を修飾する語。比較級の形容詞 faster を修飾するには副詞が要る。"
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
          "w": "lease",
          "m": "賃貸借契約(書)"
        },
        {
          "w": "tenant",
          "m": "借主、テナント"
        },
        {
          "w": "once",
          "m": "(接続詞)いったん~すると、~したらすぐ"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "賃貸借契約が署名されたら、借主は建物の鍵を受け取ります。",
          "correct": "選択肢は全て接続詞。前半は「契約が署名される」、後半は「借主が建物の鍵を受け取る」。契約が済んでから鍵が渡されるという順序の関係なので、Once「~したら、~するとすぐ」を入れると意味が通る。once は副詞の「一度」として覚えている人が多いが、ここでは接続詞。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども",
              "why": "契約の署名と鍵の受け取りは逆接の関係ではない。"
            },
            {
              "label": "B",
              "jp": "~でない限り",
              "why": "「契約が署名されない限り鍵を受け取る」となり、話が逆になる。"
            },
            {
              "label": "C",
              "jp": "~したら、いったん~すると"
            },
            {
              "label": "D",
              "jp": "~である一方で",
              "why": "2つの事柄を対比する語。署名と鍵の受け取りは対比の関係ではない。"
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
          "w": "recommend",
          "m": "~を勧める"
        },
        {
          "w": "lighting",
          "m": "照明"
        },
        {
          "w": "waiting area",
          "m": "待合スペース"
        },
        {
          "w": "be easy on the eyes",
          "m": "目に優しい"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "デザイナーは、目に優しいという理由で、待合スペースにやわらかな照明を勧めました。",
          "correct": "選択肢は全て形容詞で、空所の後ろの lighting「照明」を修飾する。because 以下の理由は「それが目に優しいから」。目に優しい照明とは、まぶしくないやわらかい光のこと。soft を入れると、勧めた理由と照明の種類が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "やわらかい"
            },
            {
              "label": "B",
              "jp": "色とりどりの",
              "why": "照明と組む語だが、色が多いことは目に優しい理由にならない。"
            },
            {
              "label": "C",
              "jp": "明るい",
              "why": "照明と最もよく組む語なので誘われるが、明るい光は目に優しいとは言いにくく、because 以下の理由と合わない。"
            },
            {
              "label": "D",
              "jp": "屋外用の",
              "why": "waiting area は建物の中の待合スペース。屋外用の照明は場所にも理由にも合わない。"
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
          "w": "stay the same",
          "m": "同じままである、据え置かれる"
        },
        {
          "w": "through ~",
          "m": "~の終わりまでずっと"
        },
        {
          "w": "the end of the year",
          "m": "年末"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "Vu Family Market の全店舗の価格は、年末までずっと据え置かれます。",
          "correct": "選択肢は全て前置詞。空所の前は will stay the same「同じままである」という状態の継続、後ろは the end of the year「年末」という時点。状態がある時点まで続くことを表すには through「~までずっと」を使う。through を入れると「年末までずっと据え置かれる」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~以内に",
              "why": "within の後ろには within a month のように期間が来る。the end of the year という時点とは組まない。"
            },
            {
              "label": "B",
              "jp": "~の終わりまでずっと"
            },
            {
              "label": "C",
              "jp": "~以来",
              "why": "過去のある時点からの継続を表し、現在完了と組む。未来の will と、未来の年末とは合わない。"
            },
            {
              "label": "D",
              "jp": "~に沿って",
              "why": "道などに沿うことを表す語で、時の表現とは組まない。"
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
          "w": "proposal",
          "m": "提案"
        },
        {
          "w": "redesign",
          "m": "改装、デザインの見直し"
        },
        {
          "w": "be praised for ~",
          "m": "~で称賛される"
        },
        {
          "w": "natural light",
          "m": "自然光"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "Vieira さんのロビー改装の提案は、自然光の独創的な使い方で称賛されました。",
          "correct": "選択肢は create の派生語と変化形。空所の前は所有格の its、後ろは名詞 use「使い方」。所有格と名詞の間に入って名詞を修飾するのは形容詞なので、creative「独創的な」を入れると「その独創的な自然光の使い方」となる。ここでの use は動詞ではなく名詞。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "創造、作品(名詞)",
              "why": "its creation だけで切れてしまい、後ろの use がつながらない。"
            },
            {
              "label": "B",
              "jp": "創造的に(副詞)",
              "why": "use を動詞と読んだ人を誘う形。its の後ろの use は名詞なので、修飾するのは副詞ではなく形容詞。"
            },
            {
              "label": "C",
              "jp": "独創的な、創造的な(形容詞)"
            },
            {
              "label": "D",
              "jp": "~を創造する(動詞)",
              "why": "所有格 its の後ろに動詞は置けない。"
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
          "w": "renovation",
          "m": "改装工事"
        },
        {
          "w": "patient room",
          "m": "病室"
        },
        {
          "w": "ahead of schedule",
          "m": "予定より早く"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "3階の病室の改装工事は、予定より2週間早く完了しました。",
          "correct": "選択肢は動詞 complete の変化形。この文には述語動詞が無いので、空所に述語動詞が入る。主語は The renovation「改装工事」で、工事は人によって「完了される」もの。complete は「~を完了させる」という他動詞で、後ろに目的語が無いので受動態にする。過去の出来事なので was completed が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "完了された(受動態の過去形)"
            },
            {
              "label": "B",
              "jp": "完了している(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。"
            },
            {
              "label": "C",
              "jp": "完了すること、完了するために(不定詞)",
              "why": "不定詞は述語動詞になれず、文が成り立たない。"
            },
            {
              "label": "D",
              "jp": "~を完了した(能動態の過去形)",
              "why": "過去形なので選びたくなるが、能動態の completed は「何を」完了したかという目的語が要る。後ろの two weeks は目的語ではない。"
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
          "w": "agency",
          "m": "代理店(ここでは不動産会社)"
        },
        {
          "w": "allow A to do",
          "m": "A が~できるようにする"
        },
        {
          "w": "distance from ~",
          "m": "~からの距離"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "その会社のウェブサイトでは、購入希望者が価格や広さ、駅からの距離で住宅を比較することができます。",
          "correct": "選択肢は全て動詞の原形。空所の後ろは homes「住宅」で、その後に by price, size, and distance from the station「価格、広さ、駅からの距離で」と、物件を見比べるときの基準が並んでいる。compare「~を比較する」を入れると「価格などで住宅を比較できる」となり、基準の並びとかみ合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を飾る",
              "why": "住宅と結びつく語だが、ウェブサイトで価格や距離によって飾ることはできない。"
            },
            {
              "label": "B",
              "jp": "~を比較する"
            },
            {
              "label": "C",
              "jp": "~を購入する",
              "why": "buyers「購入希望者」から選びたくなるが、「価格や駅からの距離で購入する」では by 以下とかみ合わない。"
            },
            {
              "label": "D",
              "jp": "~を点検する",
              "why": "住宅の点検は現地でするもので、価格や距離の順に点検するという言い方にもならない。"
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
          "w": "request",
          "m": "~を求める、請求する"
        },
        {
          "w": "copy",
          "m": "写し、コピー"
        },
        {
          "w": "record",
          "m": "記録(ここでは診療記録)"
        },
        {
          "w": "online portal",
          "m": "オンラインの窓口サイト"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "患者は、オンラインの窓口サイトを通じて、または受付で、自分の記録の写しを請求することができます。",
          "correct": "選択肢には前置詞と接続詞が混ざっている。空所の後ろは the online portal という名詞なので、前置詞が入る。また、空所以下は or at the front desk と並んでいて、「受付で」と同じく請求する手段や場所を表している。through「~を通じて」を入れると、「オンラインの窓口を通じて、または受付で」と並びがそろう。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども(接続詞)",
              "why": "接続詞の後ろには主語と動詞が要る。名詞だけの the online portal は続けられない。"
            },
            {
              "label": "B",
              "jp": "~を通じて、~経由で(前置詞)"
            },
            {
              "label": "C",
              "jp": "~について(前置詞)",
              "why": "前置詞なので形は合うが、「窓口サイトについて請求する」では意味が通らず、at the front desk との並びも崩れる。"
            },
            {
              "label": "D",
              "jp": "~でない限り(接続詞)",
              "why": "接続詞なので名詞だけを続けられない。意味の上でも条件にならない。"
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
          "w": "insurance plan",
          "m": "保険プラン"
        },
        {
          "w": "cover",
          "m": "(保険が)~を補償の対象とする"
        },
        {
          "w": "contract",
          "m": "契約"
        },
        {
          "w": "last",
          "m": "(動詞)続く"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "新しい保険プランは、契約期間が少なくとも6か月ある全従業員を補償の対象とします。",
          "correct": "選択肢は全て関係代名詞。先行詞は all employees で、空所の後ろは contracts last at least six months「契約が少なくとも6か月続く」という主語と動詞のそろった文。contracts は従業員の契約なので、「その人の」という所有の関係を表す whose を入れると「契約が6か月以上続く従業員」となる。ここでの last は「続く」という動詞。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(人)を(目的格)",
              "why": "後ろの文に欠けている目的語が無い。contracts last ... は主語も動詞もそろっている。"
            },
            {
              "label": "B",
              "jp": "(人)が(主格)",
              "why": "先行詞が人なので選びたくなるが、主格の後ろには動詞が来る。ここは contracts という名詞が続いている。"
            },
            {
              "label": "C",
              "jp": "(人・物)の(所有格)"
            },
            {
              "label": "D",
              "jp": "(物)が、(物)を",
              "why": "先行詞が人の employees なので使えない。後ろの文にも欠けている要素が無い。"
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
          "w": "applicant",
          "m": "応募者、申請者"
        },
        {
          "w": "ensure that ~",
          "m": "~であることを確かめる"
        },
        {
          "w": "accurate",
          "m": "正確な"
        },
        {
          "w": "submit",
          "m": "~を提出する"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "応募者は、提出する前に、用紙の情報が全て正確であることを確かめてください。",
          "correct": "選択肢は全て動詞の原形。空所の後ろには直接 that 節が続いている。ensure that ~「~であることを確かめる、確実にする」を入れると「用紙の情報が全て正確であることを、提出前に確かめる」となり、形も意味も合う。ほかの3つは、後ろに「人」を目的語に置かないと that 節を続けられない。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に知らせる",
              "why": "notify は notify 人 that ~ の形で、知らせる相手が要る。that 節を直接続けられない。"
            },
            {
              "label": "B",
              "jp": "~を許可する",
              "why": "「情報が正確であることを許可する」では意味が通らない。許可の後ろに that 節も続けない。"
            },
            {
              "label": "C",
              "jp": "~を確かめる、確実にする"
            },
            {
              "label": "D",
              "jp": "~に思い出させる",
              "why": "remind も remind 人 that ~ の形で、相手が要る。応募者が誰に思い出させるのかも分からない。"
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
          "m": "~に対応する、応じる"
        },
        {
          "w": "complaint",
          "m": "苦情"
        },
        {
          "w": "arrive damaged",
          "m": "傷んだ状態で届く"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "店長は、届いた棚が傷んでいたという客の苦情に迅速に対応しました。",
          "correct": "選択肢は prompt の派生語と変化形。空所の前は responded「対応した」、後ろは to the customer's complaint で、respond to ~「~に対応する」のかたまりの間に空所がある。responded は目的語を取らない形で使われているので、動詞を修飾する副詞が入る。promptly「迅速に」を入れると「迅速に対応した」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "迅速な(形容詞)、~を促す(動詞)",
              "why": "形容詞は動詞 responded を修飾できない。"
            },
            {
              "label": "B",
              "jp": "迅速さ(名詞)",
              "why": "responded の後ろに名詞を置くと目的語のようになるが、respond は respond to ~ の形で使う語なので、名詞を直接続けられない。"
            },
            {
              "label": "C",
              "jp": "迅速に(副詞)"
            },
            {
              "label": "D",
              "jp": "促された(過去形、過去分詞)",
              "why": "動詞の過去形が2つ並ぶことになり、文が成り立たない。"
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
          "w": "firm",
          "m": "会社"
        },
        {
          "w": "reimburse",
          "m": "(費用)を払い戻す、精算する"
        },
        {
          "w": "travel expenses",
          "m": "出張費、旅費"
        },
        {
          "w": "receipt",
          "m": "領収書"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "出張から30日以内に領収書が提出されるという条件で、会社は旅費を払い戻します。",
          "correct": "選択肢は全て接続詞の働きをする語句。前半は「会社は旅費を払い戻す」、後半は「出張から30日以内に領収書が提出される」。領収書の提出は払い戻しを受けるための条件にあたるので、provided that「~という条件で」を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "まるで~のように",
              "why": "実際とは違うことをたとえる語句。払い戻しと領収書の提出をつなぐ関係ではない。"
            },
            {
              "label": "B",
              "jp": "~するように、~するために",
              "why": "「領収書が提出されるように払い戻す」と目的にすると順序が逆になる。払い戻しは提出の後。"
            },
            {
              "label": "C",
              "jp": "~にもかかわらず",
              "why": "領収書を出すことと払い戻すことは逆接の関係ではない。"
            },
            {
              "label": "D",
              "jp": "~という条件で、もし~ならば"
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
          "w": "because of ~",
          "m": "~のために、~が理由で"
        },
        {
          "w": "interest",
          "m": "関心"
        },
        {
          "w": "workshop",
          "m": "講習会、ワークショップ"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "顧客からの関心がかなり高いため、そのスタジオは土曜日にデザイン講習会をもう1つ追加します。",
          "correct": "選択肢は全て形容詞で、空所の後ろの interest「関心」を修飾する。後半は「土曜日に2つ目の講習会を追加する」。講習会を増やすのは参加したい人が多いからなので、関心が大きいことを表す considerable「かなりの、相当な」を入れると、理由と結果がつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "かなりの、相当な"
            },
            {
              "label": "B",
              "jp": "限られた",
              "why": "interest と組む語だが、関心が少ないなら講習会を追加する理由にならず、逆の結果になる。"
            },
            {
              "label": "C",
              "jp": "以前の",
              "why": "「以前の関心」では、なぜ今講習会を増やすのかの理由にならない。"
            },
            {
              "label": "D",
              "jp": "相互の",
              "why": "mutual interest「共通の関心」という言い方は知られているので誘われるが、顧客からの関心が「相互」というのは意味が通らない。"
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
          "w": "prefer to do",
          "m": "~するほうを好む"
        },
        {
          "w": "quarterly report",
          "m": "四半期報告書"
        },
        {
          "w": "rather than ~",
          "m": "~するよりむしろ"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "Tucker さんは、助手に手伝いを頼むよりも、四半期報告書を自分で作るほうを好みます。",
          "correct": "選択肢は代名詞 he のさまざまな形。空所の前で prepare the quarterly reports「四半期報告書を作る」と文の形はそろっていて、目的語も済んでいる。後ろには rather than ask his assistant for help「助手に手伝いを頼むよりも」が続く。主語を強めて「自分で」と言う再帰代名詞の himself を入れると、助手に頼むことと対比されて意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼は(主格)",
              "why": "主格は主語になる形で、文の後ろに置く場所が無い。"
            },
            {
              "label": "B",
              "jp": "彼自身、自分で(再帰代名詞)"
            },
            {
              "label": "C",
              "jp": "彼を(目的格)",
              "why": "prepare の目的語 the quarterly reports はもうある。him を置いても働く場所が無い。"
            },
            {
              "label": "D",
              "jp": "彼の(所有格)、彼のもの",
              "why": "後ろの rather than の his assistant につられて選ぶ人がいる。所有格なら後ろに名詞が要り、「彼のもの」と読んでも意味が通らない。"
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
          "w": "resident",
          "m": "住民"
        },
        {
          "w": "notify A of B",
          "m": "A に B を知らせる"
        },
        {
          "w": "water outage",
          "m": "断水"
        },
        {
          "w": "in advance",
          "m": "前もって"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "住民は、予定されている断水について、1週間前に手紙で知らされました。",
          "correct": "選択肢は全て「伝える」に関わる動詞の過去分詞で、空所の前の were と合わせて受動態を作る。主語は Residents「住民」という人で、空所の後ろは of the scheduled water outage。notify A of B「A に B を知らせる」の A を主語にした受動態 A be notified of B「A が B を知らされる」の形にすると、「住民は断水について知らされた」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "知らされた"
            },
            {
              "label": "B",
              "jp": "発表された",
              "why": "意味は近いが、announce は「事柄」を目的語に取る語で、人を目的語にしない。Residents were announced では住民が発表されたことになる。"
            },
            {
              "label": "C",
              "jp": "報告された",
              "why": "report も伝える内容を目的語に取る語。人を主語にした受動態で of を続ける形にはならない。"
            },
            {
              "label": "D",
              "jp": "言及された",
              "why": "「住民が言及された」となり、住民が話題にされたという意味になってしまう。"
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
          "w": "signed",
          "m": "署名済みの"
        },
        {
          "w": "lease",
          "m": "賃貸借契約(書)"
        },
        {
          "w": "tenant",
          "m": "借主"
        },
        {
          "w": "property owner",
          "m": "物件の所有者、家主"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "署名済みの賃貸借契約書の写しは、先週、借主と家主の両方に送られました。",
          "correct": "選択肢は動詞 send の変化形。この文には述語動詞が無いので、空所に述語動詞が入る。主語は Copies で、of the signed lease はそれを修飾しているだけなので、主語は複数。写しは人に「送られる」ものなので受動態で、last week があるので過去形。were sent を入れると、数・態・時制がそろう。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "送ること、送るために(不定詞)",
              "why": "不定詞は述語動詞になれない。"
            },
            {
              "label": "B",
              "jp": "送られた(受動態の過去形、単数)",
              "why": "直前の the signed lease を主語と見誤った人を誘う形。本当の主語は複数の Copies なので、were が要る。"
            },
            {
              "label": "C",
              "jp": "送られた(受動態の過去形、複数)"
            },
            {
              "label": "D",
              "jp": "送っている(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。写しが自分で送るという能動の意味にもならない。"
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
          "w": "attendance",
          "m": "出席"
        },
        {
          "w": "safety briefing",
          "m": "安全についての説明会"
        },
        {
          "w": "mandatory",
          "m": "義務の、必須の"
        },
        {
          "w": "those who ~",
          "m": "~する人たち"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "金曜日の安全説明会への出席は、昨年出席した人も含めて、全職員に義務づけられています。",
          "correct": "選択肢は全て形容詞。主語は Attendance「出席」で、空所の後ろは for all staff「全職員にとって」。including those who attended last year「昨年出席した人も含めて」は、去年出た人も例外ではないということで、全員が出なければならないことを強めている。mandatory「義務の、必須の」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "以前の",
              "why": "last year という過去の話につられる語だが、これからある金曜日の出席が「以前の」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "連続した",
              "why": "昨年に続いての出席と読みたくなるが、consecutive は「連続した日・回」のように数えるものに付く。出席が連続とは言わない。"
            },
            {
              "label": "C",
              "jp": "義務の、必須の"
            },
            {
              "label": "D",
              "jp": "仮の、暫定的な",
              "why": "予定と組む語だが、「出席が仮だ」では including 以下の、昨年の出席者まで含める強調とつながらない。"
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
          "w": "due",
          "m": "支払期限が来て"
        },
        {
          "w": "upon receipt of ~",
          "m": "~を受け取り次第"
        },
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "late fee",
          "m": "延滞料"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "お支払いは請求書を受け取り次第お願いします。10日を過ぎると延滞料がかかります。",
          "correct": "選択肢は全て前置詞。空所の後ろは receipt of the invoice「請求書の受け取り」。upon receipt of ~「~を受け取り次第、~を受け取ったときに」は請求書や支払いの文書で決まって使われる言い方で、Payment is due upon receipt「受け取り次第支払期限」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の方へ、~に向けて",
              "why": "方向や目標を表す語。「受け取りの方へ支払う」では期限の説明にならない。"
            },
            {
              "label": "B",
              "jp": "~の下に",
              "why": "物の位置を表す語で、時を表すことができない。"
            },
            {
              "label": "C",
              "jp": "(3つ以上)の間で",
              "why": "後ろに複数の物が来る語。receipt は1回の受け取りで、「間」にならない。"
            },
            {
              "label": "D",
              "jp": "~するとすぐに、~の際に"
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
          "w": "insurance firm",
          "m": "保険会社"
        },
        {
          "w": "consolidate",
          "m": "~を統合する、一本化する"
        },
        {
          "w": "in order to do",
          "m": "~するために"
        },
        {
          "w": "reduce costs",
          "m": "費用を削減する"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "その2つの保険会社は、費用を削減するため、顧客サービス部門を統合することで合意しました。",
          "correct": "選択肢は全て動詞の原形。主語は The two insurance firms「2つの保険会社」、目的語は their customer service teams「両社の顧客サービス部門」、目的は in order to reduce costs「費用を削減するため」。2社の部門を1つにまとめれば重なる費用が減るので、consolidate「~を統合する」を入れると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を統合する"
            },
            {
              "label": "B",
              "jp": "~を見積もる",
              "why": "費用の話なので誘われるが、部門を見積もっても費用は減らない。"
            },
            {
              "label": "C",
              "jp": "~を払い戻す",
              "why": "保険やお金と結びつく語だが、払い戻す対象は費用で、部門を払い戻すことはできない。"
            },
            {
              "label": "D",
              "jp": "~を延期する",
              "why": "延期するのは予定や行事で、部門を延期するとは言わない。費用の削減にもつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "To: Carlos Torres <ctorres@mailbox.com>\nFrom: Twin Oaks Dental <appointments@twinoaksdental.com>\nDate: September 8\nSubject: Your next visit\n\nDear Mr. Torres,\n\n【1】Our records show that you are due for a routine cleaning this month, and 【2】booking that visit is now easier than before. §131§, 【3】patients can choose a time through our Web site at any hour of the day. §132§ 【4】You will then receive a text message two days before your appointment.\n\n【5】We also want to let you know that Dr. Vincent Tang has joined our practice. 【6】He §133§ patients on Tuesday and Thursday evenings, 【7】which many working people find §134§.\n\nIf you have any questions, please call our front desk at 555-0143.\n\nSincerely,\n\nMaria Vidal, Patient Services\nTwin Oaks Dental",
      "bodyJp": "宛先: Carlos Torres <ctorres@mailbox.com>\n差出人: Twin Oaks Dental <appointments@twinoaksdental.com>\n日付: 9月8日\n件名: 次回のご来院について\n\nTorres 様\n\n【1】当院の記録によりますと、今月は定期クリーニングの時期にあたります。また、【2】そのご予約は以前より簡単になりました。§131§、【3】患者様は当院のウェブサイトから、1日のどの時間でもご都合のよい時間を選ぶことができます。§132§ 【4】その後、ご予約の2日前にショートメッセージが届きます。\n\n【5】また、Vincent Tang 先生が当院に加わったことをお知らせいたします。【6】Tang 先生は火曜日と木曜日の夕方に患者様を§133§。【7】これは、お勤めの多くの方々にとって§134§と感じていただけるものです。\n\nご不明な点がございましたら、受付 555-0143 までお電話ください。\n\nよろしくお願いいたします。\n\nMaria Vidal(患者サービス係)\nTwin Oaks Dental",
      "gloss": [
        {
          "w": "be due for ~",
          "m": "~の時期が来ている"
        },
        {
          "w": "routine cleaning",
          "m": "定期的な(歯の)クリーニング"
        },
        {
          "w": "book",
          "m": "~を予約する"
        },
        {
          "w": "at any hour of the day",
          "m": "1日のどの時間でも"
        },
        {
          "w": "text message",
          "m": "(携帯電話の)ショートメッセージ"
        },
        {
          "w": "practice",
          "m": "(医師・歯科医の)診療所",
          "star": "★ 「練習」ではない。医師や弁護士の「事務所・診療所」の意味で頻出"
        },
        {
          "w": "see patients",
          "m": "患者を診る、診察する"
        },
        {
          "w": "find A B",
          "m": "A を B だと思う、感じる"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は全て文と文をつなぐ副詞(句)。空所の前の【2】は「予約は以前より簡単になった」、後ろの【3】は「ウェブサイトから1日のどの時間でも予約の時間を選べる」。【3】は、予約が簡単になったことの具体的な中身を示している。For example「例えば」を入れると、簡単になった点を具体的に挙げる流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そうでなければ",
              "why": "前の内容が成り立たない場合を表す語。「簡単になった。そうでなければ、ウェブで選べる」では話がつながらない。"
            },
            {
              "label": "B",
              "jp": "それでも",
              "why": "前の内容から予想されることと反対のことを続ける語。予約が簡単になったこととウェブで予約できることは、反対の関係ではない。"
            },
            {
              "label": "C",
              "jp": "しかしながら",
              "why": "逆接の語。【3】は【2】を打ち消す内容ではなく、むしろ【2】を具体的に説明している。"
            },
            {
              "label": "D",
              "jp": "例えば"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の前の【3】はウェブサイトで予約の時間を選べるという話、後ろの【4】は「その後、予約の2日前にショートメッセージが届く」。【4】の then「その後」は、予約の手続きが済んだ後を指す。(C)「患者番号を入力して、空いている時間を選ぶだけです」を入れると、ウェブでの予約の手順が示され、その後にメッセージが届くという順序がつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Tang 先生は来年から患者の診察を始めます。",
              "why": "後の段落の Tang 先生の話を先取りした文。【5】【6】では既に当院に加わって診察していると述べているので矛盾し、予約の手順の流れも切れる。"
            },
            {
              "label": "B",
              "jp": "待合室は先月塗り直されました。",
              "why": "歯科医院のお知らせらしい文だが、予約の話から外れていて、【4】の then が何の後なのか分からなくなる。"
            },
            {
              "label": "C",
              "jp": "患者番号を入力して、空いている時間を選ぶだけです。"
            },
            {
              "label": "D",
              "jp": "クリーニングの15分前にお越しください。",
              "why": "予約に関わる案内なので入りそうに見えるが、来院の後に「その後、予約の2日前にメッセージが届く」と続くと、時間の順序が逆になる。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は動詞 see の変化形。【6】は Tang 先生の診察日を説明していて、on Tuesday and Thursday evenings「火曜日と木曜日の夕方に」は毎週繰り返す決まった予定を表す。【5】で先生は当院に加わったばかりなので、これから続く習慣的な予定として、現在形の sees を入れると意味が通る。【7】で働く人にとって都合がよいと続くのも、今後通える予定だから。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "診た(過去形)",
              "why": "過去の話になり、加わったばかりの先生の今後の診察日の案内にならない。"
            },
            {
              "label": "B",
              "jp": "診ていた(過去進行形)",
              "why": "過去のある時点で進行中だったことを表し、これからの診察日の案内と合わない。"
            },
            {
              "label": "C",
              "jp": "診ていた(過去完了形)",
              "why": "過去のある時点より前のことを表す形。基準となる過去の時点が本文に無い。"
            },
            {
              "label": "D",
              "jp": "診る(3人称単数現在形)"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は convenient の派生語と変化形。【7】の which は前の内容「火曜と木曜の夕方に診察すること」を受ける関係代名詞で、which many working people find ------- は find A B「A を B だと思う」の A が which になった形。空所には B にあたる、A の性質を表す形容詞が入る。convenient「都合がよい」を入れると「働く多くの人が都合がよいと思う」となり、夕方の診察が勤め人に向いているという内容に合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "便利さ、好都合(名詞)",
              "why": "find A B の B に名詞を置くと「A は B というものだ」となる。夕方の診察が「便利さそのもの」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "都合がよい、便利な(形容詞)"
            },
            {
              "label": "C",
              "jp": "都合よく(副詞)",
              "why": "副詞は find A B の B になれない。動詞 find を修飾すると「都合よく見つける」となり意味がずれる。"
            },
            {
              "label": "D",
              "jp": "便利な物、設備(名詞の複数形)",
              "why": "名詞の複数形で、単数の内容を受ける which の言い換えにならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "Notice to Visitors\n\n【1】Starting on Monday, March 3, the second-floor galleries of the Vernon County History Museum will be closed for §135§. 【2】During this time, workers will install new lighting and climate controls that will better protect our oldest letters and photographs. 【3】The first-floor exhibits will remain open as usual. §136§, 【4】the museum shop and café will keep their regular hours.\n\n【5】Because fewer rooms will be available, adult admission will be §137§ reduced to $6. 【6】Members will continue to enter free of charge. 【7】The second floor is scheduled to reopen on May 12 with a new exhibit on the history of the county's railroads. §138§",
      "bodyJp": "ご来館の皆様へ\n\n【1】3月3日(月)より、Vernon County History Museum の2階展示室は§135§のため閉鎖いたします。【2】この期間中、作業員が新しい照明と空調設備を取り付け、当館で最も古い手紙や写真をこれまで以上に守れるようにいたします。【3】1階の展示は通常どおり開いております。§136§、【4】ミュージアムショップとカフェも通常の営業時間を維持いたします。\n\n【5】ご覧いただける展示室が少なくなるため、大人の入館料は§137§6ドルに引き下げられます。【6】会員の方は引き続き無料でご入館いただけます。【7】2階は、郡の鉄道の歴史に関する新しい展示とともに、5月12日に再開する予定です。§138§",
      "gloss": [
        {
          "w": "gallery",
          "m": "展示室"
        },
        {
          "w": "install",
          "m": "~を取り付ける、設置する"
        },
        {
          "w": "climate control",
          "m": "空調(温度・湿度の調節)設備"
        },
        {
          "w": "exhibit",
          "m": "展示、展示品"
        },
        {
          "w": "as usual",
          "m": "いつもどおり"
        },
        {
          "w": "admission",
          "m": "入館料、入場料"
        },
        {
          "w": "free of charge",
          "m": "無料で"
        },
        {
          "w": "be scheduled to do",
          "m": "~する予定である"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は全て名詞。【1】は「2階の展示室は~のため閉鎖する」という文で、空所には閉鎖の理由が入る。すぐ後の【2】に「この期間中、作業員が新しい照明と空調設備を取り付け、古い手紙や写真をよりよく守れるようにする」とある。設備を新しくしてよりよくする工事なので、improvements「改良、改修」を入れると内容が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "改良、改修"
            },
            {
              "label": "B",
              "jp": "棚卸し、在庫調べ",
              "why": "博物館が所蔵品を調べるために閉めることはありそうに見えるが、【2】で行うのは照明や空調の取り付けで、在庫を数える話ではない。"
            },
            {
              "label": "C",
              "jp": "祝賀行事",
              "why": "【7】の新しい展示での再開から行事を連想させるが、閉鎖中に行うのは設備の工事。祝賀のために展示室を閉めるのでは【2】と合わない。"
            },
            {
              "label": "D",
              "jp": "清掃",
              "why": "閉館の理由としてよくある語だが、【2】の内容は新しい設備の取り付けで、掃除ではない。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は全て文と文をつなぐ副詞。空所の前の【3】は「1階の展示は通常どおり開いている」、後ろの【4】は「ショップとカフェも通常の営業時間を維持する」。どちらも2階の閉鎖の影響を受けずにいつもどおり、という同じ種類の情報を並べている。Similarly「同様に」を入れると、1階の展示と同じくショップとカフェも通常どおりという流れになる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その代わりに",
              "why": "前の内容に代わるものを示す語。ショップとカフェは1階の展示の代わりではなく、どちらも開いている。"
            },
            {
              "label": "B",
              "jp": "そうでなければ",
              "why": "「1階が開いていなければ、ショップが営業する」という条件の関係になり、本文の内容に合わない。"
            },
            {
              "label": "C",
              "jp": "同様に"
            },
            {
              "label": "D",
              "jp": "しかしながら",
              "why": "逆接の語。【3】も【4】も「通常どおり」で、反対の内容ではない。2階の閉鎖と対比させたくなるが、直前の文は1階の話。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "選択肢は temporary の派生語と変化形。空所は will be と reduced の間にあり、受動態 will be reduced「引き下げられる」の過去分詞 reduced を修飾する語が入る。動詞(過去分詞)を修飾するのは副詞なので、temporarily「一時的に」を入れる。【5】の理由は「見られる展示室が少なくなるため」で、【7】で2階は5月12日に再開するので、値下げは閉鎖中だけの一時的なものという意味でも合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一時的に(副詞)"
            },
            {
              "label": "B",
              "jp": "一時的な(形容詞)",
              "why": "意味は合うが、形容詞は過去分詞 reduced を修飾できない。be temporary と読んでしまうと後ろの reduced が浮く。"
            },
            {
              "label": "C",
              "jp": "一時的であること(名詞)",
              "why": "be と reduced の間に名詞は入らない。"
            },
            {
              "label": "D",
              "jp": "臨時の人(名詞の複数形)",
              "why": "名詞で、受動態の間に置けない。入館料が「臨時の人」になり意味も通らない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "空所は本文の最後で、直前の【7】は「2階は郡の鉄道の歴史に関する新しい展示とともに、5月12日に再開する予定だ」。(C)「その展示の詳細は、4月に当館のウェブサイトに掲載されます」を入れると、that exhibit が【7】の new exhibit を受け、再開日の案内に続けて新しい展示の情報の出し方を知らせる流れになる。4月は再開前なので、時期も合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "鉄道は100年以上前にこの郡に初めて通じた。",
              "why": "【7】の railroads につられて選びたくなるが、展示の中身の豆知識で、来館者へのお知らせの締めくくりにならない。"
            },
            {
              "label": "B",
              "jp": "カフェは今月末で閉店いたします。",
              "why": "【4】で、カフェは通常の営業時間を維持すると述べているので矛盾する。"
            },
            {
              "label": "C",
              "jp": "その展示の詳細は、4月に当館のウェブサイトに掲載されます。"
            },
            {
              "label": "D",
              "jp": "1階への入館は、現在どなたも無料です。",
              "why": "入館料の話は【5】【6】にあるので入りそうに見えるが、【5】で大人の入館料は6ドルとされ、無料なのは【6】の会員だけ。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "TORONTO (June 2)—【1】Two Rivers Press, a publisher of travel guides, §139§ on Monday that all of its new titles will also be released as audiobooks starting next year. 【2】Until now, the company has sold only printed books and e-books. §140§\n\n【3】\"Many of our readers listen to books while they are driving or walking,\" said editor-in-chief Grace Tembo. \"【4】A travel guide is something you use on the road, so the §141§ made sense to us.\" 【5】The audio versions will be recorded at the company's own studio, which opened in April. 【6】Each one will be read by the guide's §142§ author whenever possible.",
      "bodyJp": "TORONTO(6月2日)-- 【1】旅行ガイドの出版社である Two Rivers Press は月曜日、来年から新刊を全てオーディオブックとしても発売すると§139§。【2】これまで同社は、紙の本と電子書籍だけを販売してきた。§140§\n\n【3】「読者の多くは、車を運転しながら、あるいは歩きながら本を聞いています」と、編集長の Grace Tembo は語った。「【4】旅行ガイドは移動中に使うものですから、この§141§は私たちにとって筋が通っていたのです」。【5】オーディオ版は、4月に開設された同社のスタジオで収録される。【6】それぞれ、可能な限りそのガイドの§142§著者が朗読する。",
      "gloss": [
        {
          "w": "publisher",
          "m": "出版社"
        },
        {
          "w": "title",
          "m": "(出版物の)タイトル、書籍"
        },
        {
          "w": "release",
          "m": "~を発売する"
        },
        {
          "w": "until now",
          "m": "これまで"
        },
        {
          "w": "editor-in-chief",
          "m": "編集長"
        },
        {
          "w": "on the road",
          "m": "移動中に、旅先で"
        },
        {
          "w": "make sense",
          "m": "筋が通る、理にかなう"
        },
        {
          "w": "whenever possible",
          "m": "可能なときはいつでも"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は動詞 announce の変化形。【1】には述語動詞が無いので、空所に述語動詞が入る(a publisher of travel guides は主語 Two Rivers Press の言い換え)。記事の日付は June 2 で、発表したのは on Monday「月曜日に」。記事が書かれた時点で既に済んだ出来事なので、過去形の announced が合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "発表している(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれず、文が成り立たない。"
            },
            {
              "label": "B",
              "jp": "発表するだろう(未来)",
              "why": "文中の starting next year の未来につられる形。発表は記事の日付より前の月曜日で、来年なのは発売。"
            },
            {
              "label": "C",
              "jp": "発表した(過去形)"
            },
            {
              "label": "D",
              "jp": "発表する(3人称単数現在形)",
              "why": "on Monday と特定の日の出来事を言っているので、習慣を表す現在形は合わない。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "空所の前の【2】は「これまで同社は紙の本と電子書籍だけを販売してきた」。【1】のオーディオブックの発売は、これまでのやり方からの変更になる。(B)「しかし、音声はもう無視できないほど人気が高まっている」を入れると、However が【2】のこれまでの方針と対比し、オーディオブックに乗り出す理由を示す。次の段落【3】の「読者の多くが本を聞いている」という編集長の言葉にもつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そのスタジオはポッドキャストにも使われる。",
              "why": "the studio と既に話に出たもののように言っているが、スタジオが出てくるのは後の【5】で、この時点では何のスタジオか分からない。"
            },
            {
              "label": "B",
              "jp": "しかし、音声はもう無視できないほど人気が高まっている。"
            },
            {
              "label": "C",
              "jp": "Tembo さんは2015年に編集者として同社に入った。",
              "why": "Tembo さんが初めて紹介されるのは【3】。紹介の前に Ms. Tembo と呼ぶのは不自然で、話の流れにも関係しない。"
            },
            {
              "label": "D",
              "jp": "紙のガイドには、たいてい詳しい街路地図が載っている。",
              "why": "【2】の printed books につられる文だが、オーディオブックを始める話から外れる。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は全て名詞。【4】は「旅行ガイドは移動中に使うものなので、この~は私たちにとって筋が通っていた」という編集長の言葉。the が付いているので、空所の語は既に話に出たことを指す。この記事の話題は【1】【2】の、紙と電子書籍だけだった出版社がオーディオブックも出すという方針の変更。change「変更」を入れると、移動中に聞けるオーディオ版に切り替える判断が理にかなっていた、と意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "遅れ、延期",
              "why": "発売が来年からなので延期を連想させるが、遅れたという話は本文に無い。"
            },
            {
              "label": "B",
              "jp": "変更"
            },
            {
              "label": "C",
              "jp": "値引き",
              "why": "書籍の販売と結びつく語だが、本文に値段の話は無い。移動中に使うことも値引きの理由にならない。"
            },
            {
              "label": "D",
              "jp": "合併",
              "why": "会社の記事によく出る語だが、他社との合併の話は本文に無い。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は origin の派生語と変化形。空所は所有格 the guide's と名詞 author の間にあり、名詞を修飾する形容詞が入る。original を入れると「そのガイドのもとの著者」、つまり本を書いた本人が朗読するという意味になる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "もとの、最初の(形容詞)"
            },
            {
              "label": "B",
              "jp": "生じる、始まる(動詞)",
              "why": "所有格と名詞の間に動詞は入らない。"
            },
            {
              "label": "C",
              "jp": "起源、出身(名詞)",
              "why": "名詞を2つ並べて origin author とすることもできそうに見えるが、「起源の著者」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "もともとは(副詞)",
              "why": "副詞は名詞 author を修飾できない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "To: All On-Air Staff\nFrom: Laura Vogel, Station Manager\nDate: November 14\nSubject: Studio B\n\n【1】As many of you know, the equipment in Studio B is more than fifteen years old. §143§ 【2】Beginning on November 24, the studio will be closed for two weeks while new microphones and mixing boards are installed. 【3】During that period, all live programs will be broadcast from Studio A, and 【4】recorded programs will be §144§ in the editing room on the third floor. §145§, 【5】the morning news program will end fifteen minutes earlier than usual so that the next crew has time to set up in Studio A. 【6】Please check the revised schedule, which is attached, and tell Mr. Teo if §146§ conflicts with any of your other duties.",
      "bodyJp": "宛先: 出演スタッフ各位\n差出人: Laura Vogel(局長)\n日付: 11月14日\n件名: スタジオ B\n\n【1】多くの皆さんがご存じのとおり、スタジオ B の機材は15年以上前のものです。§143§ 【2】11月24日から2週間、新しいマイクとミキシング卓の取り付けのため、スタジオを閉鎖します。【3】その期間中、生放送の番組は全てスタジオ A から放送し、【4】収録番組は3階の編集室で§144§。§145§、【5】次の担当班がスタジオ A で準備する時間を取れるよう、朝のニュース番組はいつもより15分早く終わります。【6】添付の改訂版の予定表を確認し、§146§がほかの業務と重なる場合は Teo さんに伝えてください。",
      "gloss": [
        {
          "w": "on-air staff",
          "m": "放送に出るスタッフ"
        },
        {
          "w": "station manager",
          "m": "(放送)局長"
        },
        {
          "w": "equipment",
          "m": "機材、設備"
        },
        {
          "w": "mixing board",
          "m": "ミキシング卓(音声の調整卓)"
        },
        {
          "w": "broadcast",
          "m": "~を放送する"
        },
        {
          "w": "crew",
          "m": "(作業の)班、スタッフ"
        },
        {
          "w": "set up",
          "m": "準備する、設営する"
        },
        {
          "w": "conflict with ~",
          "m": "~とぶつかる、重なる"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "空所の前の【1】は「スタジオ B の機材は15年以上前のものだ」、後ろの【2】は「新しいマイクとミキシング卓を取り付けるため、2週間閉鎖する」。古い機材を新しくする理由を補う文が入ると流れができる。(A)「8月以降、3回故障している」を入れると、It が【1】の the equipment を受け、古くて故障が続いているから入れ替える、という筋道になる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "8月以降、それは3回故障しています。"
            },
            {
              "label": "B",
              "jp": "それについての会議にご出席いただき、ありがとうございました。",
              "why": "社内メールでよく見る一文だが、会議の話は本文のどこにも無く、機材の入れ替えの理由にもならない。"
            },
            {
              "label": "C",
              "jp": "スタジオ A は局の開局時に作られました。",
              "why": "【3】で Studio A が出てくるので入りそうに見えるが、スタジオ B の機材を替える理由とは関係が無い。"
            },
            {
              "label": "D",
              "jp": "リスナーは新しいマイクを褒めています。",
              "why": "【2】の new microphones につられる文だが、新しいマイクはこれから取り付けるもので、まだ使われていない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は produce の派生語と変化形。【4】の主語は recorded programs「収録番組」で、空所の前に will be がある。番組は人によって「制作される」ものなので、過去分詞 produced を入れて受動態 will be produced「制作される」にすると、「収録番組は3階の編集室で制作される」となる。前半の all live programs will be broadcast from Studio A と同じ受動態で並ぶ形にもなる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "制作、生産(名詞)",
              "why": "be の後ろに名詞を置くと「番組=制作」となり、意味が通らない。in production「制作中で」なら成り立つが in が無い。"
            },
            {
              "label": "B",
              "jp": "生産的な(形容詞)",
              "why": "形の上では be の後ろに置けるが、「収録番組は編集室で生産的だ」となり、場所を移して作るという話にならない。"
            },
            {
              "label": "C",
              "jp": "生産的に(副詞)",
              "why": "be の後ろに副詞だけを置いても文が成り立たない。"
            },
            {
              "label": "D",
              "jp": "制作される(過去分詞)"
            }
          ]
        },
        {
          "no": 145,
          "correct": "選択肢は全て文と文をつなぐ副詞(句)。空所の前の【3】【4】は、閉鎖期間中に生放送はスタジオ A から、収録番組は編集室で、という変更。後ろの【5】は「朝のニュースが15分早く終わる」という、もう1つの変更。前の内容に別の変更を付け加えているので、In addition「さらに」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それどころか、反対に",
              "why": "前の内容を否定して反対のことを述べる語句。【5】は【3】【4】を打ち消していない。"
            },
            {
              "label": "B",
              "jp": "それにもかかわらず",
              "why": "逆接の語。スタジオ A を使うことと朝のニュースを早く終えることは、逆接ではなく同じ方向の変更。"
            },
            {
              "label": "C",
              "jp": "さらに、加えて"
            },
            {
              "label": "D",
              "jp": "例えば",
              "why": "【5】も予定の変更なので例のように見えるが、【3】【4】の番組の場所の変更の具体例ではない。別の変更を付け加えている。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は全て代名詞。【6】は「添付の改訂版の予定表を確認し、~がほかの業務と重なる場合は Teo さんに伝えてください」。ほかの業務と重なるかどうかを確かめる対象は、直前の the revised schedule「改訂版の予定表」。単数の物を受ける it を入れると、動詞 conflicts の3人称単数の形とも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "どちらか一方",
              "why": "2つのものから1つを指す語。直前で話に出ているのは予定表1つだけで、2つの候補が無い。"
            },
            {
              "label": "B",
              "jp": "それ(改訂版の予定表)"
            },
            {
              "label": "C",
              "jp": "それぞれ",
              "why": "複数のものを1つずつ指す語。受ける複数の名詞が直前に無い。"
            },
            {
              "label": "D",
              "jp": "彼",
              "why": "直前の Mr. Teo を受けたくなるが、「Teo さんがあなたの業務と重なったら Teo さんに伝える」では意味が通らない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Twin City Electronics\n410 Lakeshore Drive, Milwaukee, WI 53202\n\nInvoice No. 7716\nDate: October 3\n【1】Bill to: Vela Group, 15 Bay Street, Duluth, MN 55802\n\n| Item | Qty | Amount |\n| 【2】Card-reader door lock, model DL-20 | 30 | $5,400.00 |\n| 【3】Blank guest key cards (box of 100) | 6 | $210.00 |\n| Subtotal | | $5,610.00 |\n| 【4】Installation (2 technicians, 1 day) | | $640.00 |\n| 【5】Freight (Coastline Carriers) | | $185.00 |\n| Total | | $6,435.00 |\n| 【6】Deposit received September 12 | | -$3,000.00 |\n| 【7】Balance due by November 2 | | $3,435.00 |",
      "bodyJp": "Twin City Electronics\n410 Lakeshore Drive, Milwaukee, WI 53202\n\n請求書番号 7716\n日付: 10月3日\n【1】請求先: Vela Group, 15 Bay Street, Duluth, MN 55802\n\n| 品目 | 数量 | 金額 |\n| 【2】カード読み取り式ドアロック (型番 DL-20) | 30 | 5,400.00ドル |\n| 【3】宿泊客用の未記録キーカード (100枚入り) | 6 | 210.00ドル |\n| 小計 | | 5,610.00ドル |\n| 【4】取り付け工事 (技術者2名、1日) | | 640.00ドル |\n| 【5】運送料 (Coastline Carriers) | | 185.00ドル |\n| 合計 | | 6,435.00ドル |\n| 【6】9月12日受領の前払い金 | | -3,000.00ドル |\n| 【7】11月2日までの支払い残高 | | 3,435.00ドル |",
      "gloss": [
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "bill to ~",
          "m": "請求先 ~"
        },
        {
          "w": "card-reader",
          "m": "カード読み取り式の"
        },
        {
          "w": "blank",
          "m": "何も記録されていない、空の"
        },
        {
          "w": "guest",
          "m": "宿泊客",
          "star": "★ ホテルの客は guest。店の客 customer、弁護士などの客 client と使い分ける"
        },
        {
          "w": "freight",
          "m": "運送料、貨物"
        },
        {
          "w": "deposit",
          "m": "前払い金、手付金"
        },
        {
          "w": "balance due",
          "m": "支払い残高",
          "star": "★ due は「支払い期限が来ている」"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "Vela Group はどんな業種だと考えられるか。",
          "correct": "【1】の請求先が Vela Group なので、Vela Group は商品を買った側。【3】に guest key cards (宿泊客用のキーカード) があり、【2】のカード読み取り式のドアロックを30個そろえている。客室の扉にロックを取り付け、泊まる客にカードを渡す施設なので、ホテルだと考えられる。本文に hotel という語は出てこないが、guest key cards と30個のドアロックから判断する。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "取り付け業者",
              "why": "【4】の Installation は、Twin City Electronics が技術者2名を出して行う作業。Vela Group は工事を受ける側である。"
            },
            {
              "label": "B",
              "jp": "運送業者",
              "why": "【5】の Freight の欄にある運送業者は Coastline Carriers。Vela Group ではない。"
            },
            {
              "label": "C",
              "jp": "電子機器メーカー",
              "why": "電子機器を売っているのは、請求書を出した Twin City Electronics のほう。社名の Electronics につられると選んでしまう。Vela Group は買う側。"
            },
            {
              "label": "D",
              "jp": "ホテル"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "注文について何が示されているか。",
          "correct": "【6】に Deposit received September 12 (9月12日に前払い金を受領) とあり、合計の6,435ドルから3,000ドルが差し引かれている。代金の一部はすでに支払われているということ。本文の Deposit received を、選択肢では Part of its cost has already been paid と言い換えている。よって、(A)が正解。 deposit「前払い金」",
          "choices": [
            {
              "label": "A",
              "jp": "代金の一部はすでに支払われている。"
            },
            {
              "label": "B",
              "jp": "売り手の自社のトラックで配送される。",
              "why": "【5】のとおり、運送は Coastline Carriers という別の会社が行う。Twin City Electronics 自身のトラックではない。"
            },
            {
              "label": "C",
              "jp": "取り付けに2日かかる。",
              "why": "【4】の (2 technicians, 1 day) の「2」は技術者の人数で、日数は1日。数字の取り違えをねらった選択肢。"
            },
            {
              "label": "D",
              "jp": "10月3日までに全額を支払わなければならない。",
              "why": "10月3日は請求書の日付。【7】のとおり残額の期限は11月2日で、しかも一部はもう支払われている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Customer Reviews: Venture Office Supply\n\nPosted by: Kevin Tanner\nDate: May 19\nRating: 4 out of 5 stars\n\n【1】I order supplies for a staff of about sixty, and I switched to Venture Office Supply in January. 【2】Its prices on paper and toner are lower than those of our old supplier, and bulk orders over $300 ship free. 【3】My one complaint concerns the delivery window. 【4】Orders arrive between 7:00 A.M. and noon, but our reception desk isn't staffed until 9:00, so drivers have twice left boxes outside in the rain. 【5】When I mentioned this, a customer service agent arranged a later window right away. 【6】Since then, everything has arrived dry and on time. 【7】I have already recommended the company to two other office managers in our building.",
      "bodyJp": "お客様のレビュー: Venture Office Supply\n\n投稿者: Kevin Tanner\n日付: 5月19日\n評価: 5つ星中4つ\n\n【1】私は約60人のスタッフのために備品を注文していて、1月に Venture Office Supply に切り替えました。【2】紙とトナーの値段は以前の業者より安く、300ドルを超えるまとめ買いは送料無料です。【3】唯一の不満は配達の時間帯です。【4】注文品は午前7時から正午のあいだに届くのですが、うちの受付には9時まで人がいないため、配達員が2度、雨の中で箱を外に置いていったことがありました。【5】この件を伝えたところ、顧客サービスの担当者がすぐに遅い時間帯に変えてくれました。【6】それ以来、すべて濡れずに時間どおりに届いています。【7】同じビルのほかの事務所の管理者2人にも、すでにこの会社を薦めました。",
      "gloss": [
        {
          "w": "supplies",
          "m": "備品、消耗品"
        },
        {
          "w": "switch to ~",
          "m": "~に切り替える"
        },
        {
          "w": "supplier",
          "m": "仕入れ先、業者"
        },
        {
          "w": "bulk order",
          "m": "大口の注文、まとめ買い"
        },
        {
          "w": "delivery window",
          "m": "配達の時間帯",
          "star": "★ window は「時間の枠」。time window とも言う"
        },
        {
          "w": "staffed",
          "m": "人員が配置されている"
        },
        {
          "w": "arrange",
          "m": "~を手配する、取り決める"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "Tanner さんは誰だと考えられるか。",
          "correct": "【1】で「約60人のスタッフのために備品を注文している」と書き、【7】で「同じビルの other office managers (ほかの事務所の管理者) 2人にも薦めた」と述べている。other が付いているのは、自分も office manager だから。備品の注文を受け持つ仕事とも合う。よって、(D)が正解。 office manager「事務所の管理者、総務担当」",
          "choices": [
            {
              "label": "A",
              "jp": "受付係",
              "why": "【4】の reception desk は「9時まで受付に人がいない」という事情の説明に出てくるだけ。Tanner さんの仕事ではない。"
            },
            {
              "label": "B",
              "jp": "配達員",
              "why": "drivers は【4】で箱を雨の中に置いていった配達員のこと。Tanner さんは配達を受ける側である。"
            },
            {
              "label": "C",
              "jp": "顧客サービスの担当者",
              "why": "【5】の customer service agent は、Tanner さんの苦情を受けて配達時間を変えた Venture Office Supply 側の社員。"
            },
            {
              "label": "D",
              "jp": "事務所の管理者"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "Tanner さんは会社に何を報告したか。",
          "correct": "【5】の When I mentioned this の this は、直前の【4】の内容を指す。受付が9時まで無人なので、配達員が2度、箱を雨の中の外に置いていったという件である。boxes ... outside を、選択肢では Packages had been left outdoors と言い換えている。よって、(D)が正解。 mention「~を伝える、~に触れる」",
          "choices": [
            {
              "label": "A",
              "jp": "送料が請求された。",
              "why": "【2】で、300ドルを超えるまとめ買いは送料無料とほめている。送料を取られたという話はない。"
            },
            {
              "label": "B",
              "jp": "トナーの値段が間違っていた。",
              "why": "toner は【2】で「以前の業者より安い」とほめている品物。値段の誤りの話ではない。"
            },
            {
              "label": "C",
              "jp": "注文品が正午すぎに届いた。",
              "why": "noon は【4】の配達時間帯「午前7時から正午」の終わり。困っていたのは遅すぎることではなく、受付が開く前に届いてしまうことである。"
            },
            {
              "label": "D",
              "jp": "荷物が屋外に置かれていた。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "An Announcement from Tri-Star Packaging\n\n【1】Tri-Star Packaging is pleased to announce that its new plant in Fresno will begin operating on August 4. 【2】The plant will produce the recycled cardboard boxes that are currently made at our Stockton site, allowing that facility to focus entirely on food-safe containers.\n\n【3】Customers will notice no change in prices or product codes. 【4】However, all box shipments will now leave from Fresno, so deliveries to locations south of Bakersfield should arrive about one day sooner. 【5】Customers who collect their orders in person should note the new address: 2250 Industrial Way, Fresno.\n\n【6】Questions may be directed to Daniel Thakur, Customer Relations, at 559-555-0190.",
      "bodyJp": "Tri-Star Packaging からのお知らせ\n\n【1】Tri-Star Packaging は、Fresno の新工場が8月4日に稼働を始めることをお知らせいたします。【2】新工場では、現在 Stockton の工場で作っている再生段ボール箱を生産します。これにより、Stockton の工場は食品用の容器に全面的に専念できるようになります。\n\n【3】お客様にとって、価格や製品番号の変更はありません。【4】ただし、箱の出荷はすべて Fresno から行うことになるため、Bakersfield より南の地域への配達は約1日早く届くはずです。【5】ご注文品を直接引き取りに来られるお客様は、新しい住所にご注意ください。2250 Industrial Way, Fresno です。\n\n【6】ご質問は、顧客対応部の Daniel Thakur (559-555-0190) までお寄せください。",
      "gloss": [
        {
          "w": "plant",
          "m": "工場"
        },
        {
          "w": "begin operating",
          "m": "稼働を始める"
        },
        {
          "w": "recycled cardboard",
          "m": "再生段ボール"
        },
        {
          "w": "facility",
          "m": "施設"
        },
        {
          "w": "focus entirely on ~",
          "m": "~だけに専念する"
        },
        {
          "w": "food-safe",
          "m": "食品に使って安全な"
        },
        {
          "w": "collect",
          "m": "~を引き取る",
          "star": "★ pick up と同じ。「集める」だけではない"
        },
        {
          "w": "be directed to ~",
          "m": "(質問などを) ~に向ける"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "お知らせの目的は何か。",
          "correct": "【1】で Fresno の新工場が8月4日に稼働すると伝え、【2】で、いま Stockton で作っている再生段ボール箱をその新工場で作ると説明している。続く【4】【5】も、出荷元と引き取り先が Fresno に変わることの説明。全体として、段ボール箱をどこで作るかが変わることを伝えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "価格の変更を知らせること",
              "why": "【3】に no change in prices とあり、価格は変わらない。"
            },
            {
              "label": "B",
              "jp": "一部の製品がどこで作られるかを説明すること"
            },
            {
              "label": "C",
              "jp": "食品容器の新しい商品群を紹介すること",
              "why": "food-safe containers は【2】で Stockton が今後専念する製品として出てくるだけ。新商品の紹介ではない。"
            },
            {
              "label": "D",
              "jp": "工場の働き手を募集すること",
              "why": "新工場の話ではあるが、求人には触れていない。【6】の問い合わせ先も Customer Relations (顧客対応部) である。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "Stockton の工場について何が示唆されているか。",
          "correct": "【2】によると、Stockton で作っていた再生段ボール箱は Fresno に移り、Stockton は食品用の容器に entirely (全面的に) 専念する。これまで箱と容器の両方を作っていたのが容器だけになるので、作る製品の種類が減る。よって、(D)が正解。 focus entirely on ~「~だけに専念する」",
          "choices": [
            {
              "label": "A",
              "jp": "8月4日に閉鎖される。",
              "why": "8月4日は【1】の Fresno の新工場が稼働する日。Stockton は閉鎖されず、食品用の容器を作り続ける。"
            },
            {
              "label": "B",
              "jp": "倉庫としてだけ使われる。",
              "why": "【2】のとおり Stockton は食品用容器の生産に専念する。倉庫になるとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "Bakersfield より南にある。",
              "why": "【4】の south of Bakersfield は、配達が早くなる届け先の地域。Stockton の場所の話ではない。"
            },
            {
              "label": "D",
              "jp": "作る製品の種類が少なくなる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Violet Rose Cosmetics\nCustomer Survey\n\nThank you for trying our new Daily Glow face cream. 【1】Every response received by April 30 will be entered in a drawing for a $100 gift card.\n\nName: Priya Trivedi\n【2】How did you receive the product?  [ ] Purchased in a store  [ ] Purchased online  [X] Free sample\n【3】How often did you use it?  [X] Daily  [ ] A few times a week  [ ] Once a week\n\nComments:\n【4】I used the sample during a week of outdoor fashion shoots, and the skin of the people I was preparing never looked dry. 【5】The scent is too strong, though. 【6】Some of the models I work with have sensitive skin, so I would need a version without perfume. 【7】I would add a full jar of that one to the kit I carry to work.",
      "bodyJp": "Violet Rose Cosmetics\nお客様アンケート\n\n新しいフェイスクリーム Daily Glow をお試しいただき、ありがとうございます。【1】4月30日までに届いたご回答はすべて、100ドルのギフトカードが当たる抽選の対象になります。\n\nお名前: Priya Trivedi\n【2】製品はどのように受け取りましたか。 [ ] 店舗で購入 [ ] オンラインで購入 [X] 無料の試供品\n【3】どのくらいの頻度で使いましたか。 [X] 毎日 [ ] 週に数回 [ ] 週に1回\n\nご意見:\n【4】屋外のファッション撮影が続いた1週間に試供品を使いましたが、私が準備をした人たちの肌は一度も乾燥して見えませんでした。【5】ただ、香りが強すぎます。【6】一緒に仕事をするモデルの中には肌の敏感な人もいるので、香料の入っていない製品が必要です。【7】それなら、大きい瓶を1つ、仕事に持っていく道具箱に加えたいと思います。",
      "gloss": [
        {
          "w": "drawing",
          "m": "抽選"
        },
        {
          "w": "free sample",
          "m": "無料の試供品"
        },
        {
          "w": "fashion shoot",
          "m": "ファッション撮影",
          "star": "★ shoot は名詞で「撮影」"
        },
        {
          "w": "prepare",
          "m": "~の準備を整える"
        },
        {
          "w": "scent",
          "m": "香り"
        },
        {
          "w": "sensitive skin",
          "m": "敏感肌"
        },
        {
          "w": "perfume",
          "m": "香料、香水"
        },
        {
          "w": "kit",
          "m": "道具一式、道具箱"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "Trivedi さんは誰だと考えられるか。",
          "correct": "【4】に「ファッション撮影の1週間に試供品を使ったら、私が準備をした人たちの肌は一度も乾燥して見えなかった」、【6】に「一緒に仕事をするモデル」、【7】に「仕事に持っていく道具箱」とある。撮影の前にモデルの肌を整え、化粧品を仕事道具として持ち歩く人なので、メイクアップアーティストだと考えられる。よって、(A)が正解。 the people I was preparing「私が準備をした人たち」",
          "choices": [
            {
              "label": "A",
              "jp": "メイクアップアーティスト"
            },
            {
              "label": "B",
              "jp": "写真家",
              "why": "【4】の fashion shoots から連想させる選択肢。Trivedi さんがしたのは撮影ではなく、撮影される人の肌の準備である。"
            },
            {
              "label": "C",
              "jp": "店員",
              "why": "【2】で「店舗で購入」に印はなく、試供品で受け取っている。店で働いているという手がかりはない。"
            },
            {
              "label": "D",
              "jp": "ファッションモデル",
              "why": "models は【6】で「一緒に仕事をする」相手。Trivedi さん自身はモデルの肌を整える側である。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "Trivedi さんは何なら買ってもよいと考えているか。",
          "correct": "【5】で香りが強すぎると言い、【6】で「香料の入っていない製品 (a version without perfume) が必要だ」と述べ、【7】で「それ (that one) の大きい瓶を道具箱に加えたい」と続けている。that one は【6】の a version without perfume を指す。without perfume を、選択肢では with no added fragrance と言い換えている。よって、(A)が正解。 fragrance「香り、香料」",
          "choices": [
            {
              "label": "A",
              "jp": "香料を加えていないクリーム"
            },
            {
              "label": "B",
              "jp": "店のギフトカード",
              "why": "gift card は【1】で、回答すると抽選で当たる景品。買うものではない。"
            },
            {
              "label": "C",
              "jp": "ひどく乾燥した肌用のクリーム",
              "why": "【4】の dry は「肌が乾燥して見えなかった」という効果の話。乾燥肌用の別の製品を求めているのではない。"
            },
            {
              "label": "D",
              "jp": "もっと大きい無料の試供品",
              "why": "【7】の full jar は製品の大きな瓶で、自分で買って道具箱に入れるもの。無料の試供品ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "To: Luis Vega <lvega@topflightrepair.com>\nFrom: Hannah Tse <htse@topflightrepair.com>\nDate: Tuesday, July 15\nSubject: FW: Washer still leaking\n\nLuis,\n\n【1】Could you take this one? 【2】You were at her house on Friday, so you already know the machine. 【3】I've told her that there is no charge for a second visit within 30 days. 【4】Please bring a replacement hose this time in case that is the cause. 【5】Let me know if I need to move any of your other jobs that day.\n\nHannah\n\n---------- Forwarded message ----------\nFrom: Diane Vaughn <dvaughn@inbox.com>\nSent: Monday, July 14\nTo: service@topflightrepair.com\n\nHello,\n\n【6】Your technician repaired my washing machine last Friday, and it worked well over the weekend. 【7】This morning, however, I found water on the floor again. 【8】It seems to come from the back of the machine, near the new pump. 【9】Could someone come back to look at it? 【10】I work from home, but I have meetings until 3:00 P.M. on Thursday.\n\nDiane Vaughn",
      "bodyJp": "宛先: Luis Vega <lvega@topflightrepair.com>\n差出人: Hannah Tse <htse@topflightrepair.com>\n日付: 7月15日 火曜日\n件名: 転送: 洗濯機がまだ水漏れしている\n\nLuis さん\n\n【1】この件を受け持ってもらえますか。【2】金曜日にこのお客様の家に行っているので、機械のことはもうわかっていますよね。【3】30日以内の2回目の訪問は無料だと、お客様には伝えてあります。【4】それが原因かもしれないので、今回は交換用のホースを持っていってください。【5】その日のほかの仕事を動かす必要があれば知らせてください。\n\nHannah\n\n---------- 転送されたメッセージ ----------\n差出人: Diane Vaughn <dvaughn@inbox.com>\n送信日: 7月14日 月曜日\n宛先: service@topflightrepair.com\n\nこんにちは\n\n【6】先週の金曜日にそちらの技術者の方に洗濯機を修理していただき、週末のあいだはちゃんと動いていました。【7】ところが今朝、また床に水がたまっていました。【8】機械の背面の、新しいポンプの近くから出ているようです。【9】どなたかもう一度見に来ていただけますか。【10】私は在宅で仕事をしていますが、木曜日は午後3時まで会議があります。\n\nDiane Vaughn",
      "gloss": [
        {
          "w": "FW",
          "m": "転送 (forward の略)"
        },
        {
          "w": "leak",
          "m": "漏れる"
        },
        {
          "w": "take",
          "m": "(仕事など) を引き受ける"
        },
        {
          "w": "no charge",
          "m": "無料"
        },
        {
          "w": "replacement",
          "m": "交換用の (もの)"
        },
        {
          "w": "in case ~",
          "m": "~の場合に備えて"
        },
        {
          "w": "move",
          "m": "(予定) を動かす、ずらす"
        },
        {
          "w": "technician",
          "m": "技術者、修理担当者"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "Tse さんは誰だと考えられるか。",
          "correct": "Tse さんは客のメールを社内の Vega さんに転送し、【1】で「この件を受け持ってもらえますか」と頼み、【3】で客に料金の説明を済ませ、【5】で「その日のほかの仕事を動かす必要があれば知らせて」と書いている。技術者に修理の仕事を割り振り、予定を組み替える立場の人である。よって、(C)が正解。 take「~を引き受ける」",
          "choices": [
            {
              "label": "A",
              "jp": "交換部品の納入業者",
              "why": "【4】の replacement hose は、Tse さんが Vega さんに「持っていって」と頼む部品。Tse さんは同じ topflightrepair.com のアドレスを使う社内の人で、部品を売る業者ではない。"
            },
            {
              "label": "B",
              "jp": "機械が壊れた客",
              "why": "洗濯機が水漏れしている客は、転送されたメールを書いた Vaughn さん。"
            },
            {
              "label": "C",
              "jp": "修理の仕事を割り振る人"
            },
            {
              "label": "D",
              "jp": "ポンプを取り付けた技術者",
              "why": "【2】のとおり、金曜日に Vaughn さんの家へ行って修理したのは Vega さん。新しいポンプを付けたのも Vega さんだと考えられる。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "Vaughn さんは水について何と言っているか。",
          "correct": "【8】に「機械の背面の、新しいポンプの近くから出ているようだ」とある。【6】のとおり先週の金曜日に修理を受けており、the new pump はそのときに交換された部品である。It seems to come from ... near the new pump を、選択肢では It appears to come from a recently replaced part と言い換えている。よって、(A)が正解。 seem to ~ / appear to ~「~のようだ」",
          "choices": [
            {
              "label": "A",
              "jp": "最近交換された部品から出ているようだ。"
            },
            {
              "label": "B",
              "jp": "機械の正面から漏れている。",
              "why": "【8】では the back of the machine (背面)。front (正面) は逆である。"
            },
            {
              "label": "C",
              "jp": "修理のあと毎日漏れている。",
              "why": "【6】に it worked well over the weekend「週末はよく動いた」とあり、水が出たのは【7】の今朝。修理のあと毎日漏れていたわけではない。again「また」につられて選ぶと外れる。"
            },
            {
              "label": "D",
              "jp": "傷んだホースが原因だ。",
              "why": "hose が出てくるのは【4】の Tse さんのメールで、「原因かもしれないので」念のため持っていくもの。Vaughn さんはホースに触れておらず、原因も決まっていない。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "木曜日に何が起こると考えられるか。",
          "correct": "Vaughn さんは【9】でもう一度見に来てほしいと頼み、【10】で「在宅で仕事をしているが、木曜日は午後3時まで会議がある」と、木曜日の都合を伝えている。Tse さんはこれを受けて、【1】で Vega さんに担当を頼み、【5】で「その日 (that day) のほかの仕事を動かす必要があれば」と書いている。木曜日に技術者が Vaughn さんの家にもう一度行くと考えられる。come back を、選択肢では return と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "新しいポンプが業者に注文される。",
              "why": "持っていくよう頼まれているのは【4】の交換用のホース。ポンプを注文する話はない。"
            },
            {
              "label": "B",
              "jp": "技術者が客の家を再び訪れる。"
            },
            {
              "label": "C",
              "jp": "Tse さんが Vaughn さんの会議の予定を変える。",
              "why": "【5】で動かすかもしれないと言っているのは、Vega さんのほかの仕事。客の会議ではない。"
            },
            {
              "label": "D",
              "jp": "Vaughn さんが2回目の訪問の代金を払う。",
              "why": "【3】のとおり、30日以内の2回目の訪問は no charge (無料)。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "Thornton Public Library\nYour Business Starts Here\n\n【1】Are you planning to open a shop or work for yourself? 【2】The new Small Business Center on the library's second floor offers free resources to help you get started. — [1] — 【3】Card holders can reserve one of four private meeting rooms for up to three hours a day, print in color at half the usual price, and borrow laptops for use in the building.\n\n【4】Every Wednesday evening, a local expert leads a free workshop. 【5】This month's topics are writing a business plan, keeping simple accounts, and promoting a shop online. — [2] — 【6】Space is limited to twenty participants, so please sign up at the information desk at least two days in advance.\n\n【7】Our librarians can also help you search market research databases that would normally cost hundreds of dollars a year. — [3] —\n\n【8】To reserve a meeting room, visit www.thorntonlibrary.org/business. — [4] —",
      "bodyJp": "Thornton Public Library\nあなたのビジネスはここから\n\n【1】お店を開いたり、独立して働いたりすることを考えていますか。【2】図書館2階の新しい Small Business Center では、事業を始めるのに役立つ資料や設備を無料で提供しています。— [1] — 【3】図書館カードをお持ちの方は、4つある個室の会議室のうち1つを1日3時間まで予約でき、カラー印刷を通常の半額で利用でき、館内で使うノートパソコンを借りることもできます。\n\n【4】毎週水曜日の夜には、地元の専門家が無料のワークショップを開きます。【5】今月のテーマは、事業計画の書き方、簡単な帳簿のつけ方、お店のオンラインでの宣伝です。— [2] — 【6】定員は20名ですので、2日前までに案内カウンターでお申し込みください。\n\n【7】また司書が、ふつうなら年に数百ドルかかる市場調査のデータベースを検索するお手伝いもします。— [3] —\n\n【8】会議室の予約は www.thorntonlibrary.org/business から。— [4] —",
      "gloss": [
        {
          "w": "work for oneself",
          "m": "独立して働く、自営する"
        },
        {
          "w": "resources",
          "m": "(役立つ) 資料、設備、手段"
        },
        {
          "w": "card holder",
          "m": "(図書館の) カードを持っている人"
        },
        {
          "w": "half the usual price",
          "m": "通常の半額"
        },
        {
          "w": "keep accounts",
          "m": "帳簿をつける"
        },
        {
          "w": "promote",
          "m": "~を宣伝する"
        },
        {
          "w": "sign up",
          "m": "申し込む"
        },
        {
          "w": "in advance",
          "m": "前もって"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "広告によると、割引価格で利用できるものは何か。",
          "correct": "【3】に print in color at half the usual price (通常の半額でカラー印刷ができる) とある。half the usual price を、設問では at a reduced price と言い換えている。よって、(B)が正解。 reduced「割り引かれた」",
          "choices": [
            {
              "label": "A",
              "jp": "調査用のデータベース",
              "why": "【7】の hundreds of dollars a year は、ふつうに契約すればかかる金額。図書館で司書と一緒に検索できるという話で、値引きの話ではない。"
            },
            {
              "label": "B",
              "jp": "カラー印刷"
            },
            {
              "label": "C",
              "jp": "ノートパソコンの貸し出し",
              "why": "【3】のノートパソコンは館内で使うために borrow (借りる) できるもの。料金や割引の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "会議室",
              "why": "【3】の会議室は1日3時間まで予約できるという話で、料金には触れていない。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "ワークショップのテーマとして述べられていないものは何か。",
          "correct": "【5】の今月のテーマは、writing a business plan (事業計画の書き方)、keeping simple accounts (簡単な帳簿のつけ方)、promoting a shop online (お店のオンラインでの宣伝) の3つ。それぞれ (B)、(C)、(A) に当たる。従業員の採用はどこにも出てこない。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "インターネットでの販売促進",
              "why": "【5】の promoting a shop online の言い換え。テーマに入っている。"
            },
            {
              "label": "B",
              "jp": "事業の計画",
              "why": "【5】の writing a business plan の言い換え。テーマに入っている。"
            },
            {
              "label": "C",
              "jp": "帳簿づけ",
              "why": "【5】の keeping simple accounts の言い換え。bookkeeping は「帳簿をつけること」で、テーマに入っている。"
            },
            {
              "label": "D",
              "jp": "従業員の採用"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "[1]、[2]、[3]、[4] と記された箇所のうち、次の文が入るのに最もふさわしいのはどこか。\n「各回は約90分で、質問の時間もあります。」",
          "correct": "入る文の Each one は、何回も開かれるものの1回1回を指す。【4】で毎週水曜日の夜に無料のワークショップがあると紹介し、【5】で今月のテーマを挙げている。その直後の [2] に置くと、Each one がワークショップの各回を指し、所要時間と質疑の時間の説明になる。続く【6】の定員と申し込みの話にも自然につながる。よって、(B)が正解。 last「(時間が) 続く」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前は【2】のセンターの紹介、後は【3】の設備の説明。まだワークショップが出てきていないので、Each one が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3] の前は【7】のデータベースの検索の手伝い。Each one をデータベースと取ると「各データベースは90分で質問の時間がある」となり、意味が通らない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] は【8】の会議室の予約の案内の後。会議室は【3】のとおり1日3時間まで使うもので、各回90分の説明とは合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "www.tandemconferences.com/retail-summit Home | Program | Registration | Contact\n\nMidwest Retail Summit\n【1】Pier 9 Event Hall, Chicago: October 21-23\n\n| Registration type | By September 15 | After September 15 |\n| 【2】Full conference (3 days) | $480 | $560 |\n| 【3】One day (October 22 or 23) | $210 | $240 |\n| 【4】Workshops only (October 21) | $150 | $175 |\n\n【5】All registrations include lunch and printed materials. 【6】The evening reception on October 22 requires a separate $40 ticket. 【7】Groups of five or more from the same company receive 10 percent off the full-conference rate. 【8】We have reserved a block of rooms at the Bayside Inn, a short walk from the venue, at a reduced nightly rate until September 30. 【9】Cancellations made at least 14 days before the summit will be refunded, minus a $50 processing fee.",
      "bodyJp": "www.tandemconferences.com/retail-summit ホーム | プログラム | 参加登録 | お問い合わせ\n\nMidwest Retail Summit\n【1】Pier 9 Event Hall (シカゴ): 10月21日-23日\n\n| 登録の種類 | 9月15日まで | 9月15日より後 |\n| 【2】全日程 (3日間) | 480ドル | 560ドル |\n| 【3】1日のみ (10月22日または23日) | 210ドル | 240ドル |\n| 【4】ワークショップのみ (10月21日) | 150ドル | 175ドル |\n\n【5】どの登録にも、昼食と印刷資料が含まれます。【6】10月22日の夜のレセプションには、別に40ドルのチケットが必要です。【7】同じ会社から5人以上で参加するグループは、全日程の料金が10パーセント引きになります。【8】会場から歩いてすぐの Bayside Inn に、9月30日まで割引の宿泊料金で部屋をまとめて押さえてあります。【9】サミットの14日以上前のキャンセルは、手数料50ドルを差し引いて返金します。",
      "gloss": [
        {
          "w": "summit",
          "m": "(大規模な) 会議、サミット"
        },
        {
          "w": "registration",
          "m": "参加登録"
        },
        {
          "w": "printed materials",
          "m": "印刷資料"
        },
        {
          "w": "reception",
          "m": "歓迎会、レセプション"
        },
        {
          "w": "a block of rooms",
          "m": "(団体用に) まとめて押さえた部屋"
        },
        {
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "refund",
          "m": "~を払い戻す"
        },
        {
          "w": "processing fee",
          "m": "事務手数料"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "サミットについて何が示されているか。",
          "correct": "【1】で、会期は10月21日から23日の3日間。表の【4】に Workshops only (October 21) とあり、【3】の1日参加は October 22 or 23 に限られている。初日の21日はワークショップの日なので、サミットはワークショップの1日から始まる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "昼食は別に支払わなければならない。",
              "why": "【5】に All registrations include lunch とあり、どの登録にも昼食が含まれている。"
            },
            {
              "label": "B",
              "jp": "レセプションはどの登録にも含まれている。",
              "why": "【6】のとおり、レセプションには別に40ドルのチケットが要る。"
            },
            {
              "label": "C",
              "jp": "ワークショップの1日で始まる。"
            },
            {
              "label": "D",
              "jp": "ホテルで開かれる。",
              "why": "会場は【1】の Pier 9 Event Hall。Bayside Inn は【8】の宿泊先で、会場から歩いてすぐの所にある別の建物である。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "9月20日に登録する1人が、全日程とレセプションに参加するといくら払うか。",
          "correct": "9月20日は9月15日より後なので、【2】の After September 15 の欄を見る。全日程は560ドル。これに【6】のレセプションのチケット40ドルを足して、560 + 40 = 600ドル。【7】の10パーセント引きは同じ会社から5人以上で参加する場合で、1人の登録には使えない。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "520ドル",
              "why": "9月15日までの料金480ドルに40ドルを足した額。9月20日はその締め切りを過ぎている。"
            },
            {
              "label": "B",
              "jp": "560ドル",
              "why": "全日程の料金だけで、【6】の別料金のレセプション代40ドルを足していない。"
            },
            {
              "label": "C",
              "jp": "600ドル"
            },
            {
              "label": "D",
              "jp": "610ドル",
              "why": "560ドルに【9】のキャンセルの手数料50ドルを足した額。キャンセルはしていない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "Bayside Inn について何が示唆されているか。",
          "correct": "【8】に、Bayside Inn の部屋を9月30日まで (until September 30) 割引の宿泊料金で押さえてある、とある。期限が書かれているので、特別料金は限られた期間しか使えない。until September 30 を、選択肢では for a limited time と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "5人以上のグループに割引をする。",
              "why": "【7】の5人以上の割引は、サミットの全日程の料金についてのもの。ホテルの割引ではない。"
            },
            {
              "label": "B",
              "jp": "特別料金は期間限定である。"
            },
            {
              "label": "C",
              "jp": "夜のレセプションの会場である。",
              "why": "【6】ではレセプションの場所は書かれていない。Bayside Inn は宿泊先として出てくるだけ。"
            },
            {
              "label": "D",
              "jp": "サミットの会場である。",
              "why": "会場は【1】の Pier 9 Event Hall。Bayside Inn はそこから a short walk (歩いてすぐ) の別の場所。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Tamura Language Services\nInterpreter Assignments: Week of March 9\n\n| Date | Time | Client | Language | Interpreter |\n| 【1】Mon., March 9 | 9:00-11:00 A.M. | Tasman Shipping | Japanese | Ken Takeda |\n| 【2】Tue., March 10 | 1:00-4:00 P.M. | Vine Street Clinic | Spanish | Lucas Varela* |\n| 【3】Wed., March 11 | 10:00 A.M.-12:00 P.M. | Topaz Hotel | Arabic | Amira Tahir |\n| 【4】Thu., March 12 | 2:00-5:00 P.M. | Tasman Shipping | Japanese | Ken Takeda* |\n| 【5】Fri., March 13 | 9:00 A.M.-1:00 P.M. | Velo Bikes (Tacoma plant) | Portuguese | Sofia Ventura |\n\n【6】* This assignment will be carried out by video call.\n\n【7】All assignments take place in Seattle unless another location is noted. 【8】Interpreters should arrive at least 20 minutes before every in-person assignment. 【9】Travel to sites outside the city is reimbursed at $0.60 per mile. 【10】Clients who cancel less than 48 hours in advance are billed at the full rate. 【11】If you are unable to accept an assignment, please inform Rosa Valente by Friday at noon so that she has time to find someone else.",
      "bodyJp": "Tamura Language Services\n通訳の割り当て: 3月9日の週\n\n| 日付 | 時間 | 依頼主 | 言語 | 通訳者 |\n| 【1】3月9日(月) | 午前9時-11時 | Tasman Shipping | 日本語 | Ken Takeda |\n| 【2】3月10日(火) | 午後1時-4時 | Vine Street Clinic | スペイン語 | Lucas Varela* |\n| 【3】3月11日(水) | 午前10時-午後12時 | Topaz Hotel | アラビア語 | Amira Tahir |\n| 【4】3月12日(木) | 午後2時-5時 | Tasman Shipping | 日本語 | Ken Takeda* |\n| 【5】3月13日(金) | 午前9時-午後1時 | Velo Bikes (Tacoma 工場) | ポルトガル語 | Sofia Ventura |\n\n【6】* この仕事はビデオ通話で行います。\n\n【7】ほかの場所が書かれていない限り、仕事はすべて Seattle で行います。【8】対面の仕事には、必ず少なくとも20分前に到着してください。【9】市外の現場への移動費は、1マイルあたり0.60ドルで払い戻します。【10】48時間を切ってからキャンセルした依頼主には、全額を請求します。【11】仕事を引き受けられない場合は、代わりの人を探す時間が取れるよう、金曜日の正午までに Rosa Valente に知らせてください。",
      "gloss": [
        {
          "w": "interpreter",
          "m": "通訳者"
        },
        {
          "w": "assignment",
          "m": "割り当てられた仕事"
        },
        {
          "w": "carry out",
          "m": "~を行う、実行する"
        },
        {
          "w": "in-person",
          "m": "対面の"
        },
        {
          "w": "reimburse",
          "m": "(経費) を払い戻す"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "bill",
          "m": "~に請求する"
        },
        {
          "w": "inform",
          "m": "~に知らせる"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "Varela さんの仕事について何が示されているか。",
          "correct": "【2】で Varela さんの名前に * が付いている。【6】の注によると、* の付いた仕事はビデオ通話で行う。依頼主の Vine Street Clinic まで出向く必要はない。by video call を、選択肢では He will not need to visit the client と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午前中に行われる。",
              "why": "【2】の時間は 1:00-4:00 P.M.。午後である。"
            },
            {
              "label": "B",
              "jp": "依頼主を訪ねる必要がない。"
            },
            {
              "label": "C",
              "jp": "海運会社のための仕事である。",
              "why": "海運会社の Tasman Shipping は【1】【4】の Takeda さんの依頼主。Varela さんの依頼主は Vine Street Clinic (診療所) である。"
            },
            {
              "label": "D",
              "jp": "その週でいちばん長い仕事である。",
              "why": "Varela さんの仕事は3時間。【5】の Ventura さんの仕事は午前9時から午後1時までの4時間で、こちらのほうが長い。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "移動費を支払われるのは誰だと考えられるか。",
          "correct": "【9】によると、払い戻されるのは市外の現場への移動費。【7】で、ほかの場所が書かれていない仕事はすべて Seattle とある。表で場所が書かれているのは【5】の Velo Bikes (Tacoma plant) だけで、担当は Ventura さん。Seattle の外の Tacoma の工場まで出向くので、移動費が払われると考えられる。よって、(B)が正解。 reimburse「(経費) を払い戻す」",
          "choices": [
            {
              "label": "A",
              "jp": "Varela さん",
              "why": "【2】【6】のとおり、ビデオ通話の仕事でどこにも出向かない。"
            },
            {
              "label": "B",
              "jp": "Ventura さん"
            },
            {
              "label": "C",
              "jp": "Takeda さん",
              "why": "月曜日【1】は場所の注記がないので Seattle 市内。木曜日【4】はビデオ通話。市外への移動はない。"
            },
            {
              "label": "D",
              "jp": "Tahir さん",
              "why": "【3】の Topaz Hotel には場所の注記がないので、【7】により Seattle 市内。移動費の対象ではない。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "通訳者は何をするよう求められているか。",
          "correct": "【8】に「対面の仕事には、必ず少なくとも20分前に到着すること」とある。arrive at least 20 minutes before を、選択肢では Arrive early と言い換えている。よって、(A)が正解。 in-person「対面の」",
          "choices": [
            {
              "label": "A",
              "jp": "対面の仕事には早めに到着する"
            },
            {
              "label": "B",
              "jp": "ビデオ通話を48時間前に試しておく",
              "why": "48 hours は【10】の、依頼主のキャンセルの規定に出てくる数字。ビデオ通話を試す話はない。"
            },
            {
              "label": "C",
              "jp": "直前のキャンセルについて依頼主に請求する",
              "why": "【10】の請求は会社が依頼主に対して行うもの。通訳者がする作業として書かれてはいない。"
            },
            {
              "label": "D",
              "jp": "毎日の運転距離を記録する",
              "why": "【9】に1マイルあたりの金額はあるが、距離を記録するよう求める文はない。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "Valente さんは誰だと考えられるか。",
          "correct": "【11】に「仕事を引き受けられない場合は、代わりの人を探す時間が取れるよう、金曜日の正午までに Rosa Valente に知らせること」とある。断られた仕事に代わりの通訳者を見つけるのが Valente さんの役目なので、仕事の割り当てを担当する社員だと考えられる。よって、(D)が正解。 so that ~「~するように」",
          "choices": [
            {
              "label": "A",
              "jp": "通訳会社の依頼主",
              "why": "依頼主は表の Client の欄の会社。Valente さんは通訳者から連絡を受ける社内の人である。"
            },
            {
              "label": "B",
              "jp": "ポルトガル語の通訳者",
              "why": "ポルトガル語の通訳者は【5】の Sofia Ventura。Valente さんの名前は表にない。"
            },
            {
              "label": "C",
              "jp": "ホテルの従業員",
              "why": "hotel は【3】の依頼主 Topaz Hotel として出てくるだけ。Valente さんとは関係がない。"
            },
            {
              "label": "D",
              "jp": "仕事の割り当てを手配する社員"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Victory Auto Service\n1200 Grand Avenue, Des Moines, IA 50309\nTel. 515-555-0172\n\nSPRING SERVICE COUPON\n\n- 【1】Save 20% on any brake inspection or brake repair\n- 【2】Free tire rotation with every oil change ($35 value)\n- 【3】$15 off a battery test and replacement\n\n【4】Valid March 1-April 15 at our Grand Avenue location only; not valid at our Ankeny branch. 【5】One coupon per vehicle per visit. 【6】This coupon cannot be combined with other offers, including our fleet discount for business accounts. 【7】Please present it when you drop off your vehicle. 【8】Coupons shown after work has begun cannot be accepted.\n\n【9】Appointments are recommended but not required. 【10】Most oil changes are completed within 45 minutes, and customers are welcome to wait in our lounge, which offers free Wi-Fi and coffee. 【11】Need a ride? Our shuttle will take you anywhere within five miles of the shop between 8:00 A.M. and 4:00 P.M.",
      "bodyJp": "Victory Auto Service\n1200 Grand Avenue, Des Moines, IA 50309\n電話 515-555-0172\n\n春のサービスクーポン\n\n- 【1】ブレーキの点検またはブレーキの修理が20%引き\n- 【2】オイル交換をすると、タイヤのローテーションが無料 (35ドル相当)\n- 【3】バッテリーの検査と交換が15ドル引き\n\n【4】3月1日から4月15日まで、Grand Avenue の店舗でのみ有効です。Ankeny 支店ではお使いいただけません。【5】クーポンは1回の来店につき車1台に1枚までです。【6】このクーポンは、法人のお客様向けの社用車割引を含め、ほかの特典と併用できません。【7】車をお預けになるときに提示してください。【8】作業が始まった後に提示されたクーポンはお受けできません。\n\n【9】ご予約をお勧めしますが、必須ではありません。【10】オイル交換はたいてい45分以内に終わります。お待ちのあいだは、無料の Wi-Fi とコーヒーのあるラウンジをご利用ください。【11】送迎が必要ですか。午前8時から午後4時まで、当店から5マイル以内ならどこへでもシャトルでお送りします。",
      "gloss": [
        {
          "w": "inspection",
          "m": "点検"
        },
        {
          "w": "tire rotation",
          "m": "タイヤのローテーション (前後の付け替え)"
        },
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "branch",
          "m": "支店"
        },
        {
          "w": "be combined with ~",
          "m": "~と併用される"
        },
        {
          "w": "fleet",
          "m": "(会社が持つ) 車両全体",
          "star": "★ fleet discount は社用車をまとめて持つ会社向けの割引"
        },
        {
          "w": "drop off",
          "m": "(車など) を預ける"
        },
        {
          "w": "shuttle",
          "m": "送迎車"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "オイル交換をすると無料になるものは何か。",
          "correct": "【2】に Free tire rotation with every oil change とあり、オイル交換をするとタイヤのローテーション (前後の付け替え) が無料になる。tire rotation を、選択肢では A tire service と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ブレーキの点検",
              "why": "ブレーキの点検は【1】のとおり20%引き。無料ではない。"
            },
            {
              "label": "B",
              "jp": "バッテリーの検査",
              "why": "バッテリーは【3】の検査と交換の15ドル引き。オイル交換とは関係がない。"
            },
            {
              "label": "C",
              "jp": "タイヤのサービス"
            },
            {
              "label": "D",
              "jp": "洗車",
              "why": "洗車はどこにも出てこない。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "Victory Auto Service について何が示唆されているか。",
          "correct": "【4】に「Grand Avenue の店舗でのみ有効。Ankeny 支店 (our Ankeny branch) では使えない」とある。支店があるので、店は2つ以上ある。よって、(B)が正解。 branch「支店」",
          "choices": [
            {
              "label": "A",
              "jp": "客に事前の予約を求めている。",
              "why": "【9】に Appointments are recommended but not required とあり、予約は勧めているが必須ではない。"
            },
            {
              "label": "B",
              "jp": "2つ以上の店舗がある。"
            },
            {
              "label": "C",
              "jp": "午後4時に閉まる。",
              "why": "4:00 P.M. は【11】のシャトルが動く時間の終わり。店の閉店時刻は書かれていない。"
            },
            {
              "label": "D",
              "jp": "業務用の車だけを修理する。",
              "why": "【6】の fleet discount for business accounts は、法人客向けの割引もあるということ。このクーポン自体が一般の客向けで、業務用の車だけを扱うわけではない。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "ブレーキの修理は通常300ドルかかる。クーポンを使うと客はいくら払うか。",
          "correct": "【1】のとおり、ブレーキの点検・修理は20%引き。300ドルの20%は60ドルなので、300 - 60 = 240ドル。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "240ドル"
            },
            {
              "label": "B",
              "jp": "265ドル",
              "why": "300ドルから、【2】のタイヤのローテーションの値打ち35ドルを引いた額。ブレーキの修理の割引とは関係がない。"
            },
            {
              "label": "C",
              "jp": "280ドル",
              "why": "300ドルから20ドルを引いた額。20%を20ドルと取り違えている。"
            },
            {
              "label": "D",
              "jp": "285ドル",
              "why": "300ドルから【3】のバッテリーの15ドル引きを引いた額。ブレーキの修理には使えない割引である。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "クーポンを使えないと考えられるのは誰か。",
          "correct": "【7】に「車を預けるときに提示すること」、【8】に「作業が始まった後に提示されたクーポンは受け付けない」とある。車を引き取る (pickup) ときに見せても、作業はもう終わっているので使えない。よって、(A)が正解。 drop off「(車) を預ける」 pickup「引き取り」",
          "choices": [
            {
              "label": "A",
              "jp": "車の引き取りのときにクーポンを見せる客"
            },
            {
              "label": "B",
              "jp": "ラウンジで待つ客",
              "why": "【10】のとおり、ラウンジで待つことは歓迎されている。クーポンが使えるかどうかとは関係がない。"
            },
            {
              "label": "C",
              "jp": "予約をしていない客",
              "why": "【9】のとおり、予約は必須ではない。"
            },
            {
              "label": "D",
              "jp": "4月10日に来店する客",
              "why": "【4】の有効期間は3月1日から4月15日。4月10日はその期間内である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Tumble Toys: Now Hiring\n\n【1】For more than thirty years, Tumble Toys has designed wooden and plastic toys for young children in Grand Rapids. 【2】Our products are now sold in over 400 stores across North America, and we continue to grow. — [1] —\n\nPRODUCT SAFETY SPECIALIST\n【3】The specialist tests every new toy against national safety standards before it goes into production. 【4】Duties include checking small parts, paint, and labels, and keeping detailed records of each test. — [2] — 【5】Applicants should have at least three years of experience in quality control, preferably in a factory.\n\nCUSTOMER CARE REPRESENTATIVE\n【6】The representative answers questions from parents and store buyers by phone and e-mail and arranges replacements for damaged items. — [3] — 【7】Fluency in English and French is required, as a growing share of our orders now comes from Quebec.\n\n【8】Employees receive a generous discount on all of our products. 【9】Both positions are full-time and based at our factory on Leonard Street. — [4] — 【10】To apply, visit www.tumbletoys.com/careers by June 20.",
      "bodyJp": "Tumble Toys: 求人中\n\n【1】Tumble Toys は Grand Rapids で30年以上にわたり、幼い子ども向けの木製とプラスチック製のおもちゃを設計してきました。【2】当社の製品は今では北米の400を超える店舗で販売され、成長を続けています。— [1] —\n\n製品安全担当者\n【3】担当者は、すべての新しいおもちゃについて、生産に入る前に国の安全基準に照らした検査を行います。【4】仕事には、小さな部品、塗料、表示ラベルの確認と、検査ごとの詳しい記録の作成が含まれます。— [2] — 【5】応募者は品質管理の経験が3年以上あること。工場での経験があれば、なお望ましいです。\n\n顧客対応担当者\n【6】担当者は、保護者や店舗の仕入れ担当者からの質問に電話とメールで答え、破損した品物の交換を手配します。— [3] — 【7】当社の注文のうち Quebec からのものが増えているため、英語とフランス語に堪能であることが必須です。\n\n【8】従業員は、当社の全製品を大幅な割引価格で購入できます。【9】どちらの職もフルタイムで、勤務地は Leonard Street の当社工場です。— [4] — 【10】応募は6月20日までに www.tumbletoys.com/careers から。",
      "gloss": [
        {
          "w": "safety standards",
          "m": "安全基準"
        },
        {
          "w": "go into production",
          "m": "生産に入る"
        },
        {
          "w": "quality control",
          "m": "品質管理"
        },
        {
          "w": "preferably",
          "m": "できれば、なるべく"
        },
        {
          "w": "store buyer",
          "m": "店の仕入れ担当者"
        },
        {
          "w": "fluency",
          "m": "(言語の) 流暢さ"
        },
        {
          "w": "share",
          "m": "割合、取り分"
        },
        {
          "w": "generous",
          "m": "気前のよい、たっぷりの"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "Tumble Toys について何が示唆されているか。",
          "correct": "【2】に「製品は北米の400を超える店舗で売られている」とあり、【7】には「注文のうち Quebec からのものが増えている」とある。Quebec はカナダの州なので、製品はカナダでも売られている。フランス語が必須なのも、Quebec でフランス語が話されているからである。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "大人向けのおもちゃを作っている。",
              "why": "【1】のとおり、作っているのは young children (幼い子ども) 向けのおもちゃ。"
            },
            {
              "label": "B",
              "jp": "カナダで製品を売っている。"
            },
            {
              "label": "C",
              "jp": "最近創業した。",
              "why": "【1】に For more than thirty years とあり、30年以上続いている。"
            },
            {
              "label": "D",
              "jp": "いくつもの都市に工場がある。",
              "why": "【9】の勤務地は Leonard Street の工場で、ほかの工場は書かれていない。たくさんあるのは【2】の製品を売る店である。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "顧客対応担当者の説明にある \"share\" に最も意味が近いのは",
          "correct": "【7】の a growing share of our orders は「当社の注文のうち、増えつつある割合」。この share は「全体のうちの一部、割合」の意味で、portion (部分、割合) が最も近い。よって、(C)が正解。 share「割合、取り分」",
          "choices": [
            {
              "label": "A",
              "jp": "努力",
              "why": "effort は「努力」。名詞の share にこの意味はない。"
            },
            {
              "label": "B",
              "jp": "伝言",
              "why": "SNS の「シェア」から連想させる選択肢。ここは投稿を共有する話ではなく、注文の割合の話である。"
            },
            {
              "label": "C",
              "jp": "部分、割合"
            },
            {
              "label": "D",
              "jp": "意見",
              "why": "share an opinion (意見を共有する) の連想をねらった選択肢。名詞の share に「意見」の意味はない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "顧客対応担当者の職に必要なものは何か。",
          "correct": "【7】に Fluency in English and French is required (英語とフランス語に堪能であることが必須) とある。英語とフランス語の2つの言語を話せる能力のことで、選択肢では The ability to speak two languages と言い換えている。よって、(D)が正解。 fluency「流暢さ」",
          "choices": [
            {
              "label": "A",
              "jp": "3年間の品質管理の仕事",
              "why": "【5】の3年以上の品質管理の経験は、もう1つの職の製品安全担当者の条件。"
            },
            {
              "label": "B",
              "jp": "安全基準の知識",
              "why": "【3】の national safety standards も、製品安全担当者の仕事の説明に出てくる。"
            },
            {
              "label": "C",
              "jp": "おもちゃ店で働いた経験",
              "why": "stores は【2】の販売店、【6】の store buyers (店の仕入れ担当者) として出てくるだけ。店での経験は求められていない。"
            },
            {
              "label": "D",
              "jp": "2つの言語を話す能力"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "[1]、[2]、[3]、[4] と記された箇所のうち、次の文が入るのに最もふさわしいのはどこか。\n「ほとんどの場合、破損は輸送中に起こります。」",
          "correct": "入る文の the damage の the は、すでに話に出てきた破損を指す。【6】で、顧客対応担当者は damaged items (破損した品物) の交換を手配するとある。その直後の [3] に置くと、the damage が【6】の品物の破損を指し、多くは輸送中に傷むという補足になる。よって、(C)が正解。 damage「破損、損傷」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前は【2】の会社の成長の話。破損はまだ出てきておらず、the damage が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2] の前は【4】の検査の仕事と記録の話。製品安全の検査は生産の前に行うもので、輸送中の破損とはつながらない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] の前は【9】の勤務形態と勤務地の話。破損の話とはつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nPortrait Studio Adds New Service\n\nALBANY (May 6)—【1】For eleven years, Takahashi Photo Studio on Lark Street has been known mainly for wedding portraits. 【2】This summer, owner Nina Takahashi is adding a service aimed at a different kind of customer: professionals who need photographs for company Web sites and online job profiles.\n\n【3】Sessions will be offered on Tuesday and Thursday mornings, when the studio is usually quiet. 【4】A basic session costs $95 and includes three edited images. 【5】A premium session, at $160, adds a change of clothing and eight images. 【6】Groups of four or more from the same company may book sessions at their own workplace for $70 per person.\n\n【7】\"Many people are nervous in front of a camera,\" said Ms. Takahashi, who once worked as a news photographer. \"We take our time, and we show clients every picture before they leave.\" 【8】The new service begins on June 3.\n\n[DOCUMENT 2]\nVireo Software\n220 State Street, Albany, NY 12207\n\nJune 20\n\nMs. Nina Takahashi\nTakahashi Photo Studio\n48 Lark Street\nAlbany, NY 12210\n\nDear Ms. Takahashi,\n\n【9】Thank you for coming to our office last Thursday. 【10】Our staff were delighted with the results, and the photographs are already on our Web site. 【11】However, the invoice you sent lists six people, while only five of us were photographed. 【12】Mr. Ethan Tyler was out sick that day. 【13】Could you please send a corrected invoice?\n\n【14】Mr. Tyler would still like a photograph, so he plans to visit your studio on his own for a basic session next week. 【15】I have also recommended your service to a friend at another firm.\n\nSincerely,\n\nOlivia Townsend\nOffice Manager",
      "bodyJp": "[文書1]\n写真館が新しいサービスを追加\n\nALBANY (5月6日) — 【1】Lark Street の Takahashi Photo Studio は、11年にわたり、主に結婚式の記念写真で知られてきた。【2】この夏、経営者の Nina Takahashi は、これまでとは違う種類の客に向けたサービスを加える。会社のウェブサイトやオンラインの職務経歴に載せる写真が必要な、仕事を持つ人たちである。\n\n【3】撮影は、写真館がふだん空いている火曜日と木曜日の午前に行う。【4】基本の撮影は95ドルで、編集した写真が3枚付く。【5】上級の撮影は160ドルで、着替えが1回できて写真が8枚になる。【6】同じ会社から4人以上のグループは、1人70ドルで職場に出向いての撮影を予約できる。\n\n【7】「カメラの前で緊張する人は多いのです」と、かつて報道写真家だった Takahashi さんは言う。「時間をかけますし、お帰りになる前に写真を全部お見せします」。【8】新しいサービスは6月3日に始まる。\n\n[文書2]\nVireo Software\n220 State Street, Albany, NY 12207\n\n6月20日\n\nNina Takahashi 様\nTakahashi Photo Studio\n48 Lark Street\nAlbany, NY 12210\n\nTakahashi 様\n\n【9】先週の木曜日は、当社の事務所までお越しいただき、ありがとうございました。【10】スタッフ一同、出来上がりにたいへん喜んでおり、写真はもう当社のウェブサイトに載せています。【11】ただ、お送りいただいた請求書には6人と書かれていますが、撮影したのは5人だけでした。【12】Ethan Tyler はその日、病気で休んでいました。【13】訂正した請求書をお送りいただけますか。\n\n【14】Tyler はそれでも写真を撮ってほしいそうで、来週、一人で写真館に伺って基本の撮影を受けるつもりです。【15】別の会社の友人にも、そちらのサービスを薦めておきました。\n\n敬具\n\nOlivia Townsend\n事務所長",
      "gloss": [
        {
          "w": "portrait",
          "m": "肖像写真、記念写真"
        },
        {
          "w": "be aimed at ~",
          "m": "~を対象にしている、~向けである"
        },
        {
          "w": "profile",
          "m": "経歴、プロフィール"
        },
        {
          "w": "session",
          "m": "(撮影などの) 1回"
        },
        {
          "w": "edited",
          "m": "編集された"
        },
        {
          "w": "workplace",
          "m": "職場"
        },
        {
          "w": "be out sick",
          "m": "病気で休んでいる"
        },
        {
          "w": "corrected",
          "m": "訂正された"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "記事の目的は何か。",
          "correct": "記事の【2】で「この夏、経営者の Nina Takahashi が、これまでとは違う種類の客に向けたサービスを加える」とあり、【3】から【6】でその曜日と料金を、【8】で開始日を伝えている。記事全体が、写真館の新しいサービスの紹介である。見出しの Adds New Service も同じことを言っている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "写真コンテストについて報じること",
              "why": "コンテストの話はどこにもない。"
            },
            {
              "label": "B",
              "jp": "結婚式の写真を批評すること",
              "why": "【1】の wedding portraits は、写真館がこれまで何で知られてきたかの説明。写真の出来を論じる記事ではない。"
            },
            {
              "label": "C",
              "jp": "写真館の移転を知らせること",
              "why": "写真館は【1】のとおり Lark Street にあり、6月20日付の手紙の宛先も 48 Lark Street のまま。移転の話はない。"
            },
            {
              "label": "D",
              "jp": "事業の新しいサービスを説明すること"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "記事の第1段落・3行目にある \"aimed\" に最も意味が近いのは",
          "correct": "【2】の a service aimed at a different kind of customer は「これまでとは違う種類の客に向けたサービス」。be aimed at ~ は「~を対象にしている、~向けである」の意味で、intended (意図された、~向けの) が最も近い。a service intended for ~ と言い換えられる。よって、(C)が正解。 be aimed at ~「~を対象にしている」",
          "choices": [
            {
              "label": "A",
              "jp": "投げられた",
              "why": "aim の「(ボールなどを) ねらう」から連想させる選択肢。サービスを客に投げるわけではない。"
            },
            {
              "label": "B",
              "jp": "向けられた",
              "why": "point は指やカメラなどを物理的に何かへ向けること。aim の「銃口を向ける」の意味なら近いが、ここはサービスの対象の話で、a service pointed at customers とは言わない。"
            },
            {
              "label": "C",
              "jp": "意図された、~向けの"
            },
            {
              "label": "D",
              "jp": "望まれた",
              "why": "aim には「目指す」の意味もあるので引っかかる。しかし hope は at を取らず、「客を望まれたサービス」では意味が通らない。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "訂正された請求書には、いくらと書かれると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。手紙の【9】のとおり、Takahashi さんは Vireo Software の事務所まで来て撮影している。記事の【6】によると、同じ会社の4人以上のグループが職場で撮影する場合は1人70ドル。手紙の【11】で、請求書は6人分だが撮影したのは5人だけだと指摘している。正しい金額は 70 × 5 = 350ドル。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "350ドル"
            },
            {
              "label": "B",
              "jp": "420ドル",
              "why": "70ドル × 6人。【11】で間違っていると指摘された、今の請求書の金額。"
            },
            {
              "label": "C",
              "jp": "475ドル",
              "why": "【4】の基本の撮影95ドル × 5人。職場に出向くグループの撮影には【6】の1人70ドルが使われる。"
            },
            {
              "label": "D",
              "jp": "570ドル",
              "why": "95ドル × 6人。料金の種類も人数も違う。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Tyler さんは何を受け取ると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。手紙の【14】に、Tyler さんは来週一人で写真館に行き、basic session (基本の撮影) を受けるとある。記事の【4】によると、基本の撮影は95ドルで、編集した写真が3枚付く。edited images を、選択肢では edited pictures と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "着替え",
              "why": "着替えができるのは【5】の上級の撮影。Tyler さんが受けるのは基本の撮影である。"
            },
            {
              "label": "B",
              "jp": "編集された写真3枚"
            },
            {
              "label": "C",
              "jp": "グループ割引",
              "why": "【6】のグループ料金は、4人以上で職場に出向いてもらう場合のもの。Tyler さんは一人で写真館に行く。"
            },
            {
              "label": "D",
              "jp": "編集された写真8枚",
              "why": "8枚付くのは【5】の上級の撮影。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Townsend さんは何をしたと言っているか。",
          "correct": "手紙の【15】に「別の会社の友人にも、そちらのサービスを薦めておいた」とある。recommended your service to a friend を、選択肢では Suggested the studio to someone と言い換えている。よって、(B)が正解。 recommend「~を薦める」",
          "choices": [
            {
              "label": "A",
              "jp": "請求書の全額を払った",
              "why": "【13】で訂正した請求書を送ってほしいと頼んでいる段階で、支払ったとは書いていない。"
            },
            {
              "label": "B",
              "jp": "写真館を人に薦めた"
            },
            {
              "label": "C",
              "jp": "Lark Street の写真館を訪れた",
              "why": "【9】のとおり、Takahashi さんのほうが Vireo Software の事務所に来た。写真館に行くのは【14】の Tyler さんで、しかもこれからのこと。"
            },
            {
              "label": "D",
              "jp": "求職サイトに写真を載せた",
              "why": "【10】で写真を載せたのは our Web site (自社のウェブサイト)。job profiles は記事の【2】にある、写真の使い道の例である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nTempo Staffing: Current Openings in Columbus\n\n【1】All positions below are temporary unless otherwise noted. 【2】Before an interview can be scheduled, every candidate must complete a short skills test at www.tempostaffing.com/test.\n\n【3】Warehouse Associate (Job code W-14)\nMonday-Friday, 7:00 A.M.-3:30 P.M. Eight weeks, starting July 7. $19.50 per hour. Must be able to lift 50 pounds.\n\n【4】Front Desk Receptionist (Job code R-22)\nBusy medical office. Monday-Thursday, 9:00 A.M.-3:00 P.M. Four weeks, starting July 14, covering a staff member on leave. $18.00 per hour. Experience with scheduling software required.\n\n【5】Event Staff (Job code E-05)\nSummer concert series. Saturdays and Sundays only, June 28-August 31. $17.25 per hour. No experience needed.\n\n【6】Bookkeeping Assistant (Job code B-31)\nTemporary-to-permanent. Monday-Friday, 9:00 A.M.-5:30 P.M., starting July 21. $23.00 per hour. At least one year of accounting experience.\n\n[DOCUMENT 2]\nTo: jobs@tempostaffing.com\nFrom: Jason Toure <jtoure@quickmail.com>\nDate: June 18\nSubject: Application\n\nDear Hiring Team,\n\n【7】I am writing to apply for one of the openings listed on your Web site. 【8】I am a university student, and I will be available from early July until classes begin again on August 24. 【9】However, I cannot work on Saturdays or Sundays, because I help at my family's restaurant on weekends.\n\n【10】Last summer I worked at a dental office, where I managed appointments with a scheduling program, and I would like to use that experience again. 【11】I have already completed your online test, and I could come in for an interview any afternoon this week.\n\nSincerely,\n\nJason Toure",
      "bodyJp": "[文書1]\nTempo Staffing: Columbus の現在の求人\n\n【1】以下の職は、特に記載がない限りすべて臨時の仕事です。【2】面接の予定を組む前に、すべての応募者は www.tempostaffing.com/test で短い技能テストを受けてください。\n\n【3】倉庫作業員 (職種番号 W-14)\n月曜-金曜、午前7時-午後3時30分。7月7日から8週間。時給19.50ドル。50ポンドの物を持ち上げられること。\n\n【4】受付係 (職種番号 R-22)\n忙しい診療所。月曜-木曜、午前9時-午後3時。7月14日から4週間、休暇中のスタッフの代わり。時給18.00ドル。予約管理ソフトの使用経験が必須。\n\n【5】イベントスタッフ (職種番号 E-05)\n夏のコンサートシリーズ。土曜と日曜のみ、6月28日-8月31日。時給17.25ドル。経験不要。\n\n【6】経理補助 (職種番号 B-31)\n臨時から正社員へ。月曜-金曜、午前9時-午後5時30分、7月21日から。時給23.00ドル。会計の経験が1年以上あること。\n\n[文書2]\n宛先: jobs@tempostaffing.com\n差出人: Jason Toure <jtoure@quickmail.com>\n日付: 6月18日\n件名: 応募\n\n採用ご担当の皆様\n\n【7】御社のウェブサイトに載っている求人の1つに応募したく、ご連絡いたします。【8】私は大学生で、7月の初めから、授業が再び始まる8月24日まで働くことができます。【9】ただ、週末は家族のレストランを手伝っているため、土曜日と日曜日は働けません。\n\n【10】去年の夏は歯科医院で働き、予約管理のプログラムを使って予約を管理していました。その経験をまた生かしたいと考えています。【11】御社のオンラインのテストはすでに受けました。今週ならどの日の午後でも面接に伺えます。\n\nよろしくお願いいたします。\n\nJason Toure",
      "gloss": [
        {
          "w": "opening",
          "m": "(職の) 空き、求人"
        },
        {
          "w": "unless otherwise noted",
          "m": "特に記載がない限り"
        },
        {
          "w": "candidate",
          "m": "候補者、応募者"
        },
        {
          "w": "associate",
          "m": "(小売・倉庫などの) 従業員"
        },
        {
          "w": "on leave",
          "m": "休暇中で"
        },
        {
          "w": "temporary-to-permanent",
          "m": "臨時から正社員へ (の雇用)"
        },
        {
          "w": "scheduling software",
          "m": "予約・日程管理のソフト"
        },
        {
          "w": "manage appointments",
          "m": "予約を管理する"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "求人について何が示されているか。",
          "correct": "【1】に「以下の職は、特に記載がない限りすべて臨時の仕事」とある。特別な記載があるのは【6】の経理補助の Temporary-to-permanent (臨時から正社員へ) だけで、ほかの3つは【3】8週間、【4】4週間、【5】6月28日から8月31日と期間が決まっている。4つのうち3つが期間限定なので、Most of them are for a limited period と言える。よって、(D)が正解。 unless otherwise noted「特に記載がない限り」",
          "choices": [
            {
              "label": "A",
              "jp": "すべて診療所での仕事である。",
              "why": "medical office (診療所) は【4】の受付係だけ。倉庫、コンサート、経理の仕事もある。"
            },
            {
              "label": "B",
              "jp": "すべて何らかの経験が必要である。",
              "why": "【5】のイベントスタッフは No experience needed (経験不要)。"
            },
            {
              "label": "C",
              "jp": "すべて同じ日に始まる。",
              "why": "開始日は【3】7月7日、【4】7月14日、【5】6月28日、【6】7月21日とばらばらである。"
            },
            {
              "label": "D",
              "jp": "ほとんどが期間限定の仕事である。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "応募者は面接の前に何をしなければならないか。",
          "correct": "【2】に「面接の予定を組む前に、すべての応募者は www.tempostaffing.com/test で短い技能テストを受けること」とある。ウェブサイトでテストを受けることを、選択肢では Take a test online と言い換えている。メールの【11】でも Toure さんが「オンラインのテストは受けた」と書いている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "オンラインでテストを受ける"
            },
            {
              "label": "B",
              "jp": "推薦状を送る",
              "why": "推薦状はどこにも出てこない。"
            },
            {
              "label": "C",
              "jp": "重い物を持ち上げる",
              "why": "【3】の「50ポンドの物を持ち上げられること」は倉庫作業員の条件で、面接の前にすることではない。"
            },
            {
              "label": "D",
              "jp": "Columbus の事務所を訪ねる",
              "why": "Columbus は見出しにある求人の地域。面接の前に事務所へ行くよう求める文はない。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Toure さんはなぜ週末に働けないのか。",
          "correct": "メールの【9】に「週末は家族のレストランを手伝っているため、土曜日と日曜日は働けない」とある。my family's restaurant を、選択肢では a family business と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "家族の店で働いているから。"
            },
            {
              "label": "B",
              "jp": "大学の授業に出るから。",
              "why": "【8】で大学生だと書いているが、授業は8月24日まで休み。週末に働けない理由ではない。"
            },
            {
              "label": "C",
              "jp": "歯科医院で働いているから。",
              "why": "【10】の歯科医院での仕事は last summer (去年の夏) のこと。"
            },
            {
              "label": "D",
              "jp": "夏のコンサートに行くから。",
              "why": "summer concert series は【5】のイベントスタッフの仕事の説明に出てくる語。Toure さんの予定ではない。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Toure さんはどの仕事に応募していると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。メールから条件を拾うと、【8】7月初めから8月24日まで働ける、【9】土日は働けない、【10】予約管理のプログラムを使った経験をまた生かしたい、の3つ。求人の【4】の R-22 は、月曜から木曜、7月14日から4週間 (8月上旬まで) で、Experience with scheduling software required (予約管理ソフトの使用経験が必須)。3つの条件すべてに合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "W-14",
              "why": "【3】の倉庫作業員は7月7日から8週間で、8月末まで続く。8月24日に授業が始まる Toure さんは最後まで働けず、予約管理の経験も生かせない。"
            },
            {
              "label": "B",
              "jp": "R-22"
            },
            {
              "label": "C",
              "jp": "E-05",
              "why": "【5】のイベントスタッフは土日だけの仕事。【9】のとおり Toure さんは土日に働けない。"
            },
            {
              "label": "D",
              "jp": "B-31",
              "why": "【6】の経理補助は正社員になる前提の仕事で、会計の経験が1年以上必要。授業が始まれば辞める学生には合わず、会計の経験も書かれていない。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Toure さんが採用されたら、1週間におよそいくら稼ぐと考えられるか。",
          "correct": "前の問題のとおり、Toure さんが応募するのは【4】の R-22。勤務は月曜から木曜の4日で、午前9時から午後3時までの6時間、時給は18ドル。1週間の勤務時間は 6 × 4 = 24時間なので、18 × 24 = 432ドル。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "432ドル"
            },
            {
              "label": "B",
              "jp": "468ドル",
              "why": "時給19.50ドル × 24時間。19.50ドルは【3】の倉庫作業員の時給である。"
            },
            {
              "label": "C",
              "jp": "540ドル",
              "why": "18ドル × 30時間。月曜から金曜の5日で計算しているが、R-22 は月曜から木曜の4日勤務。"
            },
            {
              "label": "D",
              "jp": "585ドル",
              "why": "19.50ドル × 30時間。倉庫作業員の時給と週5日で計算している。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nTo: Gift Shop Staff\nFrom: Megan Thomas\nDate: November 28\nSubject: December schedule\n\nHi everyone,\n\nThe schedule for the first two weeks of December is below. 【1】Because the museum's exhibit of Japanese woodblock prints opens on Saturday, December 6, we expect the shop to be much busier than usual. 【2】For that reason, every Saturday and Sunday shift will have three people instead of two. 【3】Weekday shifts will stay the same.\n\n【4】If you need to change a shift, please find someone to trade with first, and then send me a text so that I can update the schedule. 【5】Remember that only staff who have completed register training may work the morning shift on weekdays, since that person runs the shop alone until 2:00 P.M. 【6】Training sessions are held every Tuesday afternoon in the education office.\n\nThanks,\n\nMegan\n\n[DOCUMENT 2]\nMuseum Gift Shop: December 6-14\n\n| Date | Hours | Staff |\n| 【7】Sat., Dec. 6 | 10:00 A.M.-6:00 P.M. | Leo Varga, Chloe Vincent, Sara Velez |\n| 【8】Sun., Dec. 7 | 10:00 A.M.-6:00 P.M. | Mia Toth, Sara Velez, Leo Varga |\n| 【9】Mon., Dec. 8 | 10:00 A.M.-2:00 P.M. | Chloe Vincent |\n| 【10】Mon., Dec. 8 | 2:00-6:00 P.M. | Mia Toth, Leo Varga |\n| 【11】Tue., Dec. 9 | 10:00 A.M.-2:00 P.M. | Sara Velez |\n| 【12】Tue., Dec. 9 | 2:00-6:00 P.M. | Chloe Vincent, Mia Toth |\n| 【13】Sat., Dec. 13 | 10:00 A.M.-6:00 P.M. | Chloe Vincent, Mia Toth, Sara Velez |\n| 【14】Sun., Dec. 14 | 10:00 A.M.-6:00 P.M. | Leo Varga, Sara Velez |\n\n[DOCUMENT 3]\nMia Toth (4:12 P.M.)\nHi Megan. 【15】Chloe and I have traded shifts for Monday the 8th. 【16】She'll take my afternoon one, and I'll cover her morning. 【17】I know mornings are only for people who've done register training, but I finished it on Tuesday. 【18】Also, could I leave 30 minutes early on the 7th? My train home leaves at 6:10.",
      "bodyJp": "[文書1]\n宛先: ギフトショップのスタッフ\n差出人: Megan Thomas\n日付: 11月28日\n件名: 12月のシフト表\n\n皆さん\n\n12月前半の2週間のシフト表は下のとおりです。【1】美術館の日本の木版画の展示が12月6日 (土) に始まるので、店はいつもよりずっと忙しくなると見込んでいます。【2】そのため、土曜と日曜のシフトはすべて、2人ではなく3人にします。【3】平日のシフトは今までどおりです。\n\n【4】シフトを変える必要があるときは、まず交代してくれる人を見つけてから、シフト表を直せるように私にメッセージを送ってください。【5】平日の朝のシフトは、その担当者が午後2時まで一人で店を回すので、レジの研修を終えたスタッフしか入れないことを忘れないでください。【6】研修は毎週火曜日の午後、教育室で開いています。\n\nよろしくお願いします。\n\nMegan\n\n[文書2]\n美術館ギフトショップ: 12月6日-14日\n| 日付 | 時間 | スタッフ |\n| 【7】12月6日(土) | 午前10時-午後6時 | Leo Varga, Chloe Vincent, Sara Velez |\n| 【8】12月7日(日) | 午前10時-午後6時 | Mia Toth, Sara Velez, Leo Varga |\n| 【9】12月8日(月) | 午前10時-午後2時 | Chloe Vincent |\n| 【10】12月8日(月) | 午後2時-6時 | Mia Toth, Leo Varga |\n| 【11】12月9日(火) | 午前10時-午後2時 | Sara Velez |\n| 【12】12月9日(火) | 午後2時-6時 | Chloe Vincent, Mia Toth |\n| 【13】12月13日(土) | 午前10時-午後6時 | Chloe Vincent, Mia Toth, Sara Velez |\n| 【14】12月14日(日) | 午前10時-午後6時 | Leo Varga, Sara Velez |\n\n[文書3]\nMia Toth (午後4時12分)\nMegan さん、こんにちは。【15】Chloe さんと私で、8日の月曜日のシフトを交代しました。【16】Chloe さんが私の午後のシフトに入り、私が彼女の朝のシフトを受け持ちます。【17】朝はレジの研修を終えた人だけなのはわかっていますが、私は火曜日に研修を終えました。【18】それから、7日は30分早く上がってもいいですか。帰りの電車が6時10分に出るんです。",
      "gloss": [
        {
          "w": "exhibit",
          "m": "展示"
        },
        {
          "w": "woodblock print",
          "m": "木版画"
        },
        {
          "w": "shift",
          "m": "勤務時間帯、シフト"
        },
        {
          "w": "trade with ~",
          "m": "~と交代する、取り替える"
        },
        {
          "w": "register",
          "m": "レジ"
        },
        {
          "w": "run the shop",
          "m": "店を切り盛りする"
        },
        {
          "w": "cover",
          "m": "(人の代わりに) ~を受け持つ"
        },
        {
          "w": "staff",
          "m": "(動詞) ~に人員を配置する",
          "star": "★ 設問の staffed はこの動詞の過去分詞"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "Thomas さんはなぜ店が忙しくなると見込んでいるのか。",
          "correct": "メールの【1】に「美術館の日本の木版画の展示が12月6日に始まるので、店はいつもよりずっと忙しくなると見込んでいる」とある。the museum's exhibit ... opens を、選択肢では A new exhibit is opening と言い換えている。よって、(A)が正解。 exhibit「展示」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい展示が始まるから。"
            },
            {
              "label": "B",
              "jp": "休日のセールが始まるから。",
              "why": "セールの話はどこにもない。12月という時期から連想させる選択肢。"
            },
            {
              "label": "C",
              "jp": "美術館の開館時間が延びるから。",
              "why": "開館時間を延ばす話はない。表の店の営業時間も、いつも午後6時までである。"
            },
            {
              "label": "D",
              "jp": "研修が開かれるから。",
              "why": "【6】の研修は毎週火曜日の午後に開いている、いつもの研修。忙しくなる理由ではない。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Thomas さんの計画どおりの人数がそろっていないシフトはどの日か。",
          "correct": "2つの文書を組み合わせる問題。メールの【2】で、土曜と日曜のシフトはすべて2人ではなく3人にすると書いている。表で土日を確かめると、【7】12月6日、【8】7日、【13】13日はどれも3人だが、【14】の12月14日 (日) は Leo Varga と Sara Velez の2人しかいない。よって、(D)が正解。 staff「~に人員を配置する」",
          "choices": [
            {
              "label": "A",
              "jp": "12月6日",
              "why": "【7】に3人の名前がある。計画どおり。"
            },
            {
              "label": "B",
              "jp": "12月7日",
              "why": "【8】に3人の名前がある。Toth さんが【18】で30分早く上がりたいと頼んでいるが、シフト表の上では3人そろっている。"
            },
            {
              "label": "C",
              "jp": "12月13日",
              "why": "【13】に3人の名前がある。計画どおり。"
            },
            {
              "label": "D",
              "jp": "12月14日"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "12月8日に一人で働くのは誰だと考えられるか。",
          "correct": "3つの文書を組み合わせる問題。メールの【5】によると、平日の朝のシフトの担当者は午後2時まで一人で店を回す。表の【9】では12月8日の朝は Chloe Vincent の担当だが、Toth さんのメッセージの【15】【16】で、Chloe さんが午後に移り、Toth さんが朝を受け持つことになった。8日の朝に一人で店に立つのは Toth さんである。よって、(C)が正解。 cover「(人の代わりに) ~を受け持つ」",
          "choices": [
            {
              "label": "A",
              "jp": "Vincent さん",
              "why": "表の【9】では8日の朝の担当だが、【16】で午後のシフトに移った。午後は【10】の Varga さんと2人で働く。"
            },
            {
              "label": "B",
              "jp": "Velez さん",
              "why": "Velez さんが一人で入るのは【11】の12月9日 (火) の朝。8日ではない。"
            },
            {
              "label": "C",
              "jp": "Toth さん"
            },
            {
              "label": "D",
              "jp": "Varga さん",
              "why": "【10】のとおり8日の午後の担当で、もう1人 (交代後は Vincent さん) と一緒に働く。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Toth さんは12月7日、何時に仕事を上がりたいと思っているか。",
          "correct": "2つの文書を組み合わせる問題。メッセージの【18】で「7日は30分早く上がってもいいか」と頼んでいる。表の【8】によると、12月7日の勤務は午前10時から午後6時まで。終わりの6時の30分前なので、午後5時30分。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午後4時12分",
              "why": "4:12 P.M. はメッセージを送った時刻。"
            },
            {
              "label": "B",
              "jp": "午後5時30分"
            },
            {
              "label": "C",
              "jp": "午後5時40分",
              "why": "電車の時刻6時10分から30分を引いた時刻。30分を引くのは、シフトの終わりの6時からである。"
            },
            {
              "label": "D",
              "jp": "午後6時10分",
              "why": "【18】の、帰りの電車が出る時刻。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Toth さんは火曜日に何をしたと言っているか。",
          "correct": "メッセージの【17】に「朝はレジの研修を終えた人だけなのはわかっているが、私は火曜日にそれ (= 研修) を終えた」とある。finished it を、選択肢では Completed some training と言い換えている。メールの【6】にも、研修は毎週火曜日の午後に開かれるとある。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "同僚とシフトを交代した",
              "why": "シフトの交代は【15】の話だが、火曜日にしたとは書いていない。on Tuesday が付いているのは研修のほうである。"
            },
            {
              "label": "B",
              "jp": "電車の切符を買った",
              "why": "train は【18】で、7日の帰りの電車として出てくるだけ。"
            },
            {
              "label": "C",
              "jp": "一人で店を回した",
              "why": "一人で店を回すのは【5】の平日の朝の担当者。Toth さんが朝に入るのはこれからの12月8日である。"
            },
            {
              "label": "D",
              "jp": "研修を終えた"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nwww.vistaair.com/baggage Home | Book | Baggage | Help\n\nChecked Baggage Fees\n\n| Bag | Paid online | Paid at the airport |\n| 【1】First bag | $30 | $40 |\n| 【2】Second bag | $45 | $55 |\n| 【3】Sports equipment (skis, golf clubs) | $35 | $45 |\n\n【4】Online payment must be made at least 24 hours before departure. 【5】Members of Vista Miles at Silver level or above may check their first bag free.\n\nDelayed Bags\n【6】If your bag reaches you 4 to 8 hours after your flight lands, you will receive a $50 travel credit. 【7】If it takes more than 8 hours, you will receive a $100 credit, and the fee you paid for that bag will be refunded. 【8】Claims must be submitted within 7 days of your flight.\n\n[DOCUMENT 2]\nVista Air\nDelayed Baggage Claim\n\nPassenger name: Rachel Taylor\nFlight: VA 318, Spokane to Boise\nDate of flight: February 10\n【9】Vista Miles level: Blue\n【10】Bags checked: 1 suitcase, 1 ski bag\n【11】Delayed bag: Ski bag\n【12】Flight landed: 11:40 A.M.\n【13】Bag delivered to me: 9:05 P.M.\n\n【14】FOR OFFICE USE ONLY\nReceived: February 13\nChecked by: D. Thorne, Baggage Services\n\n[DOCUMENT 3]\nTo: claims@vistaair.com\nFrom: Rachel Taylor <rtaylor@fastmail.com>\nDate: February 13\nSubject: Claim for flight VA 318\n\nHello,\n\n【15】I have submitted a claim form for my ski bag, which reached my hotel in Boise long after I did. 【16】Because I booked my ticket only the night before the trip, I had to pay both bag fees at the check-in counter.\n\n【17】Please add the credit to my account, since I fly with you every month for work. 【18】Could you also tell me how soon the refund will appear on my credit card?\n\nThank you,\n\nRachel Taylor",
      "bodyJp": "[文書1]\nwww.vistaair.com/baggage ホーム | 予約 | 手荷物 | ヘルプ\n\n預け入れ手荷物の料金\n\n| 荷物 | オンラインで支払い | 空港で支払い |\n| 【1】1つ目の荷物 | 30ドル | 40ドル |\n| 【2】2つ目の荷物 | 45ドル | 55ドル |\n| 【3】スポーツ用品 (スキー、ゴルフクラブ) | 35ドル | 45ドル |\n\n【4】オンラインでの支払いは、出発の24時間前までに済ませる必要があります。【5】Vista Miles のシルバー以上の会員は、1つ目の荷物を無料で預けられます。\n\n手荷物の遅れ\n【6】飛行機の着陸から4時間から8時間後に荷物が届いた場合は、50ドルの旅行クレジットを差し上げます。【7】8時間を超えた場合は100ドルのクレジットを差し上げ、さらにその荷物にお支払いいただいた料金を返金します。【8】請求はフライトから7日以内に提出してください。\n\n[文書2]\nVista Air\n手荷物の遅延に関する請求書\n\n搭乗者名: Rachel Taylor\n便名: VA 318、Spokane 発 Boise 行き\n搭乗日: 2月10日\n【9】Vista Miles の会員区分: ブルー\n【10】預けた荷物: スーツケース1つ、スキーバッグ1つ\n【11】遅れた荷物: スキーバッグ\n【12】着陸時刻: 午前11時40分\n【13】荷物が私に届いた時刻: 午後9時05分\n\n【14】事務処理用\n受付日: 2月13日\n確認者: D. Thorne、手荷物サービス部\n\n[文書3]\n宛先: claims@vistaair.com\n差出人: Rachel Taylor <rtaylor@fastmail.com>\n日付: 2月13日\n件名: VA 318便の請求\n\nこんにちは\n\n【15】スキーバッグについて請求書を提出しました。スキーバッグは、私が Boise のホテルに着いてからずっと後に届きました。【16】旅行の前の晩に航空券を予約したので、荷物2つの料金はどちらもチェックインカウンターで払わなければなりませんでした。\n\n【17】仕事で毎月そちらの便を使っているので、クレジットは私のアカウントに入れてください。【18】それから、返金がクレジットカードにどのくらいで反映されるかも教えていただけますか。\n\nよろしくお願いします。\n\nRachel Taylor",
      "gloss": [
        {
          "w": "checked baggage",
          "m": "預け入れ手荷物"
        },
        {
          "w": "departure",
          "m": "出発"
        },
        {
          "w": "travel credit",
          "m": "(次の運賃に使える) 旅行クレジット"
        },
        {
          "w": "refund",
          "m": "~を返金する; 返金"
        },
        {
          "w": "claim",
          "m": "(補償の) 請求",
          "star": "★ 日本語の「クレーム (苦情)」ではない。当然の権利としての請求"
        },
        {
          "w": "submit",
          "m": "~を提出する"
        },
        {
          "w": "for office use only",
          "m": "事務処理用 (記入しないでください)"
        },
        {
          "w": "waive",
          "m": "(料金など) を免除する"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "Vista Air の手荷物料金について何が示されているか。",
          "correct": "ウェブページの表【1】から【3】では、どの荷物も Paid online (オンラインで支払い) の欄のほうが Paid at the airport (空港で支払い) の欄より10ドル安い (30ドルと40ドル、45ドルと55ドル、35ドルと45ドル)。オンラインで払えば料金が安くなる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "会員は全員免除される。",
              "why": "【5】で無料になるのは、シルバー以上の会員の1つ目の荷物だけ。会員全員ではない。"
            },
            {
              "label": "B",
              "jp": "出発の1時間前に支払うことができる。",
              "why": "【4】のとおり、オンラインの支払いは出発の24時間前まで。"
            },
            {
              "label": "C",
              "jp": "どの荷物も同じ料金である。",
              "why": "表のとおり、1つ目、2つ目、スポーツ用品で料金が違う。"
            },
            {
              "label": "D",
              "jp": "オンラインで支払うと安くなる。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Taylor さんは、オンラインで払った場合より荷物にいくら多く払ったか。",
          "correct": "3つの文書を組み合わせる問題。メールの【16】で、旅行の前の晩に予約したので荷物2つの料金をどちらもカウンターで払ったとある (【4】のとおり、オンラインの支払いは24時間前までなので間に合わない)。預けた荷物は書類の【10】のとおりスーツケース1つとスキーバッグ1つ。表では、1つ目の荷物は空港で40ドル・オンラインで30ドル【1】、スポーツ用品は空港で45ドル・オンラインで35ドル【3】。差はそれぞれ10ドルで、合わせて20ドル多く払った。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "10ドル",
              "why": "荷物1つぶんの差。【16】のとおり2つとも空港で払っている。"
            },
            {
              "label": "B",
              "jp": "20ドル"
            },
            {
              "label": "C",
              "jp": "30ドル",
              "why": "1つ目の荷物のオンラインの料金【1】の額。差額ではない。"
            },
            {
              "label": "D",
              "jp": "40ドル",
              "why": "1つ目の荷物の空港での料金【1】の額。差額ではない。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "D. Thorne は誰だと考えられるか。",
          "correct": "書類の【14】は FOR OFFICE USE ONLY (事務処理用) の欄で、受付日と、確認者として D. Thorne, Baggage Services (手荷物サービス部) とある。航空会社の手荷物サービス部で請求書を確認した人なので、航空会社の社員だと考えられる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "航空会社の社員"
            },
            {
              "label": "B",
              "jp": "Boise のホテルの従業員",
              "why": "hotel は【15】で、スキーバッグが届いた先として出てくるだけ。"
            },
            {
              "label": "C",
              "jp": "VA 318便の乗客",
              "why": "VA 318便の乗客は請求をした Taylor さん。Thorne さんは事務処理の欄に名前がある、確認する側である。"
            },
            {
              "label": "D",
              "jp": "Vista Miles の会員",
              "why": "【9】の Vista Miles のブルーは Taylor さんの会員区分。Thorne さんについては書かれていない。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Taylor さんが Vista Air から受け取る金額は合計でいくらだと考えられるか。",
          "correct": "3つの文書を組み合わせる問題。書類の【12】【13】によると、着陸は午前11時40分、スキーバッグが届いたのは午後9時05分で、9時間25分かかっている。ウェブページの【7】により、8時間を超えた場合は100ドルのクレジットに加えて、その荷物の料金が返金される。スキーバッグの料金は、メールの【16】のとおり空港で払ったので、【3】の45ドル。100 + 45 = 145ドル。請求は【14】のとおり2月13日に受け付けられており、【8】の7日以内の条件も満たしている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "95ドル",
              "why": "【6】の4-8時間の50ドルに45ドルを足した額。実際は8時間を超えているので、クレジットは100ドル。"
            },
            {
              "label": "B",
              "jp": "100ドル",
              "why": "クレジットだけで、【7】の荷物の料金の返金を足していない。"
            },
            {
              "label": "C",
              "jp": "135ドル",
              "why": "100ドルに、スポーツ用品のオンラインの料金35ドルを足した額。Taylor さんは【16】のとおり空港で45ドル払っている。"
            },
            {
              "label": "D",
              "jp": "145ドル"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Taylor さんは自分について何を示しているか。",
          "correct": "メールの【17】に「仕事で毎月そちらの便を使っているので、クレジットは私のアカウントに入れてほしい」とある。fly with you every month for work を、選択肢では She travels regularly on business と言い換えている。よって、(B)が正解。 on business「仕事で」",
          "choices": [
            {
              "label": "A",
              "jp": "航空券を1か月前に予約した。",
              "why": "【16】のとおり、予約したのは旅行の前の晩。every month の month につられると選んでしまう。"
            },
            {
              "label": "B",
              "jp": "仕事で定期的に飛行機で移動する。"
            },
            {
              "label": "C",
              "jp": "航空会社で働いている。",
              "why": "【17】の for work は「仕事のために」飛行機に乗るということ。航空会社の社員ではなく、利用客である。"
            },
            {
              "label": "D",
              "jp": "Boise では友人の家に泊まった。",
              "why": "【15】のとおり、スキーバッグはホテルに届いた。泊まったのはホテルである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nBakery to Open Second Shop and Offer Classes\n\n【1】BURLINGTON (April 8)—Tall Oak Bakery, known for bread made with flour from nearby farms, will open a second shop on Pine Street on May 1. 【2】Owner Ana Tremblay said that the new location's larger kitchen will allow the bakery to offer classes for the first time.\n\n【3】Classes will be held in the evening, from 6:00 to 9:00 P.M. 【4】A sourdough class will meet on Mondays, a rye bread class on Wednesdays, and a pastry class on Thursdays. 【5】Each class costs $65. 【6】The pastry class requires an additional $15 for butter and other ingredients.\n\n【7】The original shop on Church Street will keep its current hours, but its café tables will be removed to make room for ovens. 【8】\"Our orders from local restaurants have doubled in two years,\" Ms. Tremblay said.\n\n[DOCUMENT 2]\nTo: orders@talloakbakery.com\nFrom: Peter Volkov <pvolkov@twobridgesgrill.com>\nDate: May 12\nSubject: Direct orders\n\nHello,\n\n【9】My restaurant, Two Bridges Grill, has served your bread for a year, but we have always bought it through a distributor. 【10】I would now prefer to order directly from you. 【11】We would need 30 sourdough loaves every Friday and Saturday. 【12】Could someone deliver them before 10:00 A.M. on those days?\n\n【13】In addition, two of my cooks would like to learn to make the rye bread that we serve with our soup. 【14】Please reserve two places for them in the next available class and send me the total.\n\nBest regards,\n\nPeter Volkov\n\n[DOCUMENT 3]\nTall Oak Bakery (Pine Street)\nReviewed by Linda Tsai: 5 stars\n\n【15】My coworker and I took the class on a Thursday last month. 【16】The kitchen was spotless, and the head baker explained every step clearly. 【17】We made croissants and fruit tarts. 【18】My only suggestion is to end on time, since we finished at 9:30. 【19】Next, I would like to teach these recipes to the breakfast team at the hotel where I cook.",
      "bodyJp": "[文書1]\nパン屋が2店目を開き、教室も開催へ\n\n【1】BURLINGTON (4月8日) — 近くの農場の小麦粉で作るパンで知られる Tall Oak Bakery が、5月1日に Pine Street に2店目を開く。【2】経営者の Ana Tremblay さんによると、新しい店舗は厨房が広いので、初めて教室を開けるようになるという。\n\n【3】教室は夜の6時から9時まで開かれる。【4】サワードウの教室は月曜日、ライ麦パンの教室は水曜日、菓子の教室は木曜日。【5】受講料はどの教室も65ドル。【6】菓子の教室は、バターなどの材料費として別に15ドルかかる。\n\n【7】Church Street の元の店は今の営業時間を続けるが、オーブンを置く場所をつくるため、カフェの席はなくす。【8】「地元のレストランからの注文が、2年で倍になりました」と Tremblay さんは話した。\n\n[文書2]\n宛先: orders@talloakbakery.com\n差出人: Peter Volkov <pvolkov@twobridgesgrill.com>\n日付: 5月12日\n件名: 直接の注文\n\nこんにちは\n\n【9】私のレストラン Two Bridges Grill では1年前からそちらのパンを出していますが、ずっと卸売業者を通して買ってきました。【10】これからは、そちらから直接注文したいと考えています。【11】毎週金曜日と土曜日に、サワードウのパンが30個ずつ必要です。【12】その日は、午前10時前に届けていただけますか。\n\n【13】それから、うちの料理人2人が、スープに添えて出しているライ麦パンの作り方を習いたがっています。【14】いちばん早く空いている教室に2人分の席を取って、合計金額を知らせてください。\n\nよろしくお願いします。\n\nPeter Volkov\n\n[文書3]\nTall Oak Bakery (Pine Street 店)\nレビュー投稿者: Linda Tsai 星5つ\n\n【15】先月、同僚と木曜日の教室に参加しました。【16】厨房はとても清潔で、主任のパン職人がどの手順もわかりやすく説明してくれました。【17】クロワッサンとフルーツタルトを作りました。【18】1つだけ言うなら、時間どおりに終わってほしいです。終わったのは9時30分でした。【19】次は、私が料理をしているホテルの朝食チームに、このレシピを教えたいと思います。",
      "gloss": [
        {
          "w": "flour",
          "m": "小麦粉"
        },
        {
          "w": "location",
          "m": "店舗、所在地"
        },
        {
          "w": "sourdough",
          "m": "サワードウ (天然酵母のパン)"
        },
        {
          "w": "rye",
          "m": "ライ麦"
        },
        {
          "w": "pastry",
          "m": "菓子、ペストリー"
        },
        {
          "w": "ingredient",
          "m": "材料"
        },
        {
          "w": "distributor",
          "m": "卸売業者"
        },
        {
          "w": "spotless",
          "m": "しみ一つない、とても清潔な"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "Tall Oak Bakery について何が示されているか。",
          "correct": "記事の【1】で、5月1日に Pine Street に2店目を開くとあり、【2】で新店舗の広い厨房で初めて教室を開くと述べている。【8】では地元のレストランからの注文が2年で倍になったとある。店を増やし、事業を広げている。よって、(A)が正解。 expand「~を拡大する」",
          "choices": [
            {
              "label": "A",
              "jp": "事業を拡大している。"
            },
            {
              "label": "B",
              "jp": "何年も前から教室を開いている。",
              "why": "【2】に for the first time とあり、教室を開くのは今回が初めて。"
            },
            {
              "label": "C",
              "jp": "自分で小麦を育てている。",
              "why": "【1】のとおり、使っているのは nearby farms (近くの農場) の小麦粉。自分で育てているのではない。"
            },
            {
              "label": "D",
              "jp": "Church Street の店を閉める。",
              "why": "【7】のとおり、Church Street の元の店は今の営業時間を続ける。なくすのはカフェの席だけ。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Volkov さんの料理人たちは何曜日の教室に出ると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。メールの【13】で、料理人2人がライ麦パンの作り方を習いたがっているとある。記事の【4】によると、ライ麦パンの教室は水曜日。よって、(C)が正解。 rye「ライ麦」",
          "choices": [
            {
              "label": "A",
              "jp": "月曜日",
              "why": "月曜日は【4】のサワードウの教室。Volkov さんが【11】で注文したいパンはサワードウだが、料理人が習いたいのはライ麦パンである。"
            },
            {
              "label": "B",
              "jp": "火曜日",
              "why": "【4】によると、火曜日の教室はない。"
            },
            {
              "label": "C",
              "jp": "水曜日"
            },
            {
              "label": "D",
              "jp": "木曜日",
              "why": "木曜日は【4】の菓子の教室。【15】で Tsai さんが出た日である。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "Volkov さんはパン屋に何を頼んでいるか。",
          "correct": "メールの【12】で「その日 (金曜日と土曜日) は午前10時前に届けてもらえるか」と頼んでいる。before 10:00 A.M. を、選択肢では early in the day と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "店にスープを提供する",
              "why": "soup は【13】で、ライ麦パンを添えて出す Volkov さんの店の料理として出てくるだけ。"
            },
            {
              "label": "B",
              "jp": "朝早くにパンを届ける"
            },
            {
              "label": "C",
              "jp": "新しい種類のライ麦パンを焼く",
              "why": "【13】のライ麦パンは、すでに店で出しているもの。料理人がその作り方を習いたいのであって、新しいパンを頼んではいない。"
            },
            {
              "label": "D",
              "jp": "卸売業者を使い続ける",
              "why": "【9】【10】のとおり、これまでは卸売業者を通していたが、これからは直接注文したいと言っている。逆である。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Volkov さんは教室の料金としていくら請求されると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。メールの【14】で2人分の席を頼んでいる。記事の【5】によると受講料はどの教室も65ドルで、別に15ドルかかるのは【6】の菓子の教室だけ。料理人が出るのはライ麦パンの教室なので追加料金はなく、65 × 2 = 130ドル。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "65ドル",
              "why": "1人分の受講料。【14】のとおり2人分の予約である。"
            },
            {
              "label": "B",
              "jp": "130ドル"
            },
            {
              "label": "C",
              "jp": "145ドル",
              "why": "130ドルに15ドルを足した額。15ドルの材料費は【6】の菓子の教室だけにかかる。"
            },
            {
              "label": "D",
              "jp": "160ドル",
              "why": "(65 + 15) × 2。菓子の教室の料金で2人分を計算している。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Tsai さんは誰だと考えられるか。",
          "correct": "レビューの【19】に「次は、私が料理をしているホテル (the hotel where I cook) の朝食チームに、このレシピを教えたい」とある。ホテルで料理をする人なので、ホテルの料理人である。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "菓子の教室の主催者",
              "why": "Tsai さんは【15】で木曜日の教室、つまり【4】の菓子の教室に客として参加した。主催する側ではない。"
            },
            {
              "label": "B",
              "jp": "朝食の給仕係",
              "why": "breakfast team は【19】で、Tsai さんがレシピを教えたい相手。Tsai さん自身は cook (料理する) と言っており、給仕ではない。"
            },
            {
              "label": "C",
              "jp": "ホテルの料理人"
            },
            {
              "label": "D",
              "jp": "主任のパン職人",
              "why": "head baker は【16】で手順を説明してくれた教室の先生。Tsai さんは習う側である。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_22;
