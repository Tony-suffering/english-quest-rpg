/**
 * TOEIC(R) L&R 形式 模試 16 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 16
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_16: ToeicExplain = {
  "id": "toeic-test-16",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "floor plan",
          "m": "間取り図、平面図"
        },
        {
          "w": "before doing",
          "m": "~する前に"
        },
        {
          "w": "client",
          "m": "顧客"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "その建築家は、顧客に送る前に間取り図を注意深く確認した。",
          "correct": "選択肢は care の派生語。主語は The architect、述語動詞は checked、目的語は the floor plans で、文の骨組みはもうそろっている。空所は目的語の後ろにあり、動詞 checked を修飾する語が入る。動詞を修飾するのは副詞なので、carefully「注意深く」を入れると「間取り図を注意深く確認した」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "注意深さ(名詞)",
              "why": "名詞。目的語 the floor plans の後ろに名詞をもう1つ置いても、文の中で役割が無い。"
            },
            {
              "label": "B",
              "jp": "注意深く(副詞)"
            },
            {
              "label": "C",
              "jp": "注意深い(形容詞)",
              "why": "意味は近いが形容詞。名詞の前か be 動詞の後ろに置く語で、動詞 checked を後ろから修飾できない。"
            },
            {
              "label": "D",
              "jp": "気にかける(動詞の3人称単数現在形)",
              "why": "動詞。述語動詞 checked が既にあり、動詞をもう1つ並べると文が壊れる。"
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
          "w": "leave ~ at ...",
          "m": "~を…に置き忘れる"
        },
        {
          "w": "prescription",
          "m": "処方箋"
        },
        {
          "w": "pharmacy",
          "m": "薬局"
        },
        {
          "w": "return for ~",
          "m": "~を取りに戻る"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "イマイさんは薬局のカウンターに処方箋を置き忘れ、取りに戻らなければならなかった。",
          "correct": "選択肢は she の格が違う形。空所の後ろに名詞 prescription「処方箋」があるので、名詞の前に置いて「~の」を表す所有格が入る。her を入れると「自分の処方箋をカウンターに置き忘れた」となる。後半の return for it の it も、この処方箋を指している。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼女のもの(所有代名詞)",
              "why": "「彼女のもの」とそれだけで名詞の働きをする語。後ろに prescription を続けることはできない。"
            },
            {
              "label": "B",
              "jp": "彼女自身(再帰代名詞)",
              "why": "主語と同じ人を目的語にするときの形。left herself では「自分を置いていった」となり、prescription も宙に浮く。"
            },
            {
              "label": "C",
              "jp": "彼女は(主格)",
              "why": "主語になる形。動詞 left の後ろ、名詞の前には置けない。"
            },
            {
              "label": "D",
              "jp": "彼女の(所有格)"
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
          "w": "law office",
          "m": "法律事務所"
        },
        {
          "w": "check in",
          "m": "到着を伝える、受付をする"
        },
        {
          "w": "front desk",
          "m": "受付"
        },
        {
          "w": "upstairs",
          "m": "上の階へ"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "その法律事務所を訪れる人は、上の階へ行く前に受付で到着を伝えてください。",
          "correct": "選択肢は全て前置詞。空所の後ろは the front desk「受付」で、到着を伝える場所を表している。check in at ~ で「~で到着を伝える、受付をする」。建物の中の1つの地点を表す at を入れると「上の階へ行く前に、受付で到着を伝える」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の",
              "why": "check in of という形は無い。of は名詞どうしをつなぐ語で、手続きをする場所を表さない。"
            },
            {
              "label": "B",
              "jp": "(3つ以上の)間で",
              "why": "人や物の集まりの中を表す語。受付は1つなので among the front desk とは言わない。"
            },
            {
              "label": "C",
              "jp": "~で(地点)"
            },
            {
              "label": "D",
              "jp": "~の上へ",
              "why": "動きの行き先を表す語。「受付の上へ」となり、受付で手続きをする意味にならない。"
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
          "w": "be pleased with ~",
          "m": "~に満足している"
        },
        {
          "w": "delivery service",
          "m": "配送サービス"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "顧客は、その店の速くなった配送サービスにおおむね満足している。",
          "correct": "選択肢は general の派生語。have been ------- pleased は現在完了形で、pleased「満足した」は形容詞。空所は be 動詞と pleased の間にあり、形容詞を修飾する副詞が入る。generally「おおむね、全体的に」を入れると「顧客はおおむね満足している」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "おおむね、全体的に(副詞)"
            },
            {
              "label": "B",
              "jp": "一般化する(動詞)",
              "why": "動詞の原形。have been の後ろに原形は置けず、pleased とのつながりも作れない。"
            },
            {
              "label": "C",
              "jp": "一般論、一般性(名詞)",
              "why": "名詞。have been generality pleased という形は成り立たない。"
            },
            {
              "label": "D",
              "jp": "一般的な(形容詞)",
              "why": "pleased の前に置くと形容詞が2つ並ぶだけになる。形容詞を修飾するのは副詞。"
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
          "w": "pharmacy hours",
          "m": "薬局の営業時間"
        },
        {
          "w": "post",
          "m": "~を掲載する、掲示する"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "薬局の新しい営業時間は、先週の月曜日に店のウェブサイトに掲載された。",
          "correct": "選択肢は動詞 post のさまざまな形。主語は The new pharmacy hours で、文に述語動詞が無いので空所に入る。営業時間はウェブサイトに「掲載される」側なので受動態になり、last Monday で過去と分かる。were posted を入れると「新しい営業時間は先週の月曜日に掲載された」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "掲載された(過去の受動態)"
            },
            {
              "label": "B",
              "jp": "掲載している(現在分詞、動名詞)",
              "why": "-ing 形だけでは述語動詞になれず、文に動詞が無くなる。"
            },
            {
              "label": "C",
              "jp": "~を掲載した(過去形、能動)",
              "why": "last Monday に合わせて過去形を選ぶ人を誘う。能動では営業時間が何かを掲載したことになり、後ろに目的語も無い。"
            },
            {
              "label": "D",
              "jp": "~を掲載するだろう(未来、能動)",
              "why": "能動の形であるうえ、last Monday と時が合わない。"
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
          "w": "appointment",
          "m": "予約"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "attend",
          "m": "出席する、(予約の場に)来る"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "来られない場合は、顧客は1日前までに予約を取り消してください。",
          "correct": "選択肢は全て動詞の原形で、どれも their appointments を目的語にとれる。形では決まらないので if 節を見る。if they cannot attend「来られない場合は」とあるので、その人がするのは予約を取り消すこと。cancel を入れると「来られないなら、1日前までに予約を取り消す」と意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を予約する",
              "why": "appointments と結びつきやすい語だが、来られない人が予約を入れる理由が無い。"
            },
            {
              "label": "B",
              "jp": "~を取り消す"
            },
            {
              "label": "C",
              "jp": "~を確認する",
              "why": "「前日に予約を確認する」はよくある言い方で誘うが、来られない場合にすることとして合わない。"
            },
            {
              "label": "D",
              "jp": "~に出席する",
              "why": "文末の attend と同じ語。来られない人に出席を求めることになり、if 節と矛盾する。"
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
          "w": "architecture firm",
          "m": "建築事務所"
        },
        {
          "w": "be known for ~",
          "m": "~で知られている"
        },
        {
          "w": "use of ~",
          "m": "~の使い方"
        },
        {
          "w": "natural light",
          "m": "自然光"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "その建築事務所は、自然光の独創的な使い方で知られている。",
          "correct": "選択肢は create の派生語。空所は所有格 its と名詞 use の間にあり、名詞を修飾する形容詞が入る。creative「独創的な」を入れると its creative use of natural light「自然光の独創的な使い方」となる。ここの use は「使用、使い方」という名詞。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を創造する(動詞)",
              "why": "動詞の原形。所有格 its の後ろに動詞は置けない。"
            },
            {
              "label": "B",
              "jp": "創造、作品(名詞)",
              "why": "名詞。its creation use と名詞を2つ並べても意味をなさない。"
            },
            {
              "label": "C",
              "jp": "独創的な(形容詞)"
            },
            {
              "label": "D",
              "jp": "独創的に(副詞)",
              "why": "use を動詞と読んだ人を誘う形。its の後ろの use は名詞なので、修飾するのは形容詞。"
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
          "w": "cash machine",
          "m": "ATM、現金自動預け払い機"
        },
        {
          "w": "remain available",
          "m": "使える状態のままである"
        },
        {
          "w": "all weekend",
          "m": "週末の間ずっと"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "銀行は金曜日は早く閉まるが、ATM は週末の間ずっと使える。",
          "correct": "選択肢は全て接続詞。前半は「銀行が金曜日は早く閉まる」、後半は「ATM は週末の間ずっと使える」。閉まるのに使える、という逆向きの内容がつながっている。Although「~だけれども」を入れると「銀行は早く閉まるが、ATM は使える」と意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~なので",
              "why": "理由を表す語。銀行が早く閉まることは、ATM が使える理由にならない。"
            },
            {
              "label": "B",
              "jp": "~でない限り",
              "why": "「早く閉まらない限り使える」となり、条件の関係が成り立たない。"
            },
            {
              "label": "C",
              "jp": "~だけれども"
            },
            {
              "label": "D",
              "jp": "~なので、~以来",
              "why": "Because と同じく理由を表す。「~以来」の意味でとっても、前半は時の起点を表していない。"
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
          "w": "lead",
          "m": "~を率いる"
        },
        {
          "w": "absence",
          "m": "不在"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "ディレクターの不在中は、ヒメネスさんがデザインチームを率いる。",
          "correct": "空所の後ろは the director's absence「ディレクターの不在」という名詞のかたまりで、主語と動詞が無い。名詞の前に置くのは前置詞なので、during「~の間」を入れると「ディレクターがいない間、チームを率いる」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の間(前置詞)"
            },
            {
              "label": "B",
              "jp": "(3つ以上の)間で(前置詞)",
              "why": "前置詞だが、人や物の集まりの中を表す語。absence「不在」は集まりではない。"
            },
            {
              "label": "C",
              "jp": "~でない限り(接続詞)",
              "why": "接続詞なので、後ろに主語と動詞のある文が要る。"
            },
            {
              "label": "D",
              "jp": "~する間(接続詞)",
              "why": "意味が during と同じで迷わせる。しかし while は接続詞で、後ろに the director is absent のような文が要る。"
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
          "w": "accept",
          "m": "~を受け付ける"
        },
        {
          "w": "insurance card",
          "m": "保険証"
        },
        {
          "w": "update",
          "m": "~を更新する"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "新しい保険証を受け付ける薬局の一覧は、毎月更新されている。",
          "correct": "選択肢は be 動詞のさまざまな形。主語は The list で単数。of pharmacies that accept the new insurance card は list を説明する長い修飾語で、主語には数えない。空所の後ろは updated で「一覧が更新される」という受動態、every month は毎月くり返すことなので現在形。単数の主語に合う is を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "be(原形)",
              "why": "主語の後ろにそのまま原形は置けない。should be のように助動詞が要る。"
            },
            {
              "label": "B",
              "jp": "are(複数の主語に使う形)",
              "why": "修飾語の中の pharmacies を主語と見た人を誘う。主語は単数の The list。"
            },
            {
              "label": "C",
              "jp": "being(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。"
            },
            {
              "label": "D",
              "jp": "is(単数の主語に使う形)"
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
          "w": "be planned for ~",
          "m": "~に予定されている"
        },
        {
          "w": "move ~ to ...",
          "m": "~を…に移す"
        },
        {
          "w": "shipping delay",
          "m": "出荷の遅れ"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "家具のセールは3月に予定されていたが、出荷の遅れのため4月に移された。",
          "correct": "選択肢は全て等位接続詞。前半は「3月に予定されていた」、後半は「4月に移された」で、予定と実際が食い違っている。逆の内容をつなぐ but を入れると「3月の予定だったが、4月に移された」と意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "しかし"
            },
            {
              "label": "B",
              "jp": "だから",
              "why": "「3月に予定されていたので4月に移された」では理由になっていない。移した理由は because of shipping delays。"
            },
            {
              "label": "C",
              "jp": "~もまた…ない",
              "why": "否定の文の後ろで使う語。前半に否定が無く、後ろの語順も合わない。"
            },
            {
              "label": "D",
              "jp": "または",
              "why": "2つのうちどちらかを表す語。セールが移されたという事実を述べる文には合わない。"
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
          "w": "branch manager",
          "m": "支店長"
        },
        {
          "w": "request",
          "m": "~を求める"
        },
        {
          "w": "neither of ~",
          "m": "(2つのうち)どちらも~ない"
        },
        {
          "w": "yet",
          "m": "(否定文で)まだ"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "2人の支店長はどちらも新しいノートパソコンを求めたが、まだどちらも受け取っていない。",
          "correct": "選択肢は数や範囲を表す語。空所の後ろは of them で、them は The two branch managers「2人の支店長」を指す。述語動詞は単数の has received で、文末に yet「まだ」がある。but でつながるので、「求めたが、受け取っていない」という流れになる。Neither「どちらも~ない」を入れると「2人ともまだ受け取っていない」となり、単数の動詞とも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "全ての",
              "why": "every は後ろに名詞を直接とる語で、every of them という形は無い。"
            },
            {
              "label": "B",
              "jp": "それぞれ",
              "why": "each of them は形も単数の動詞とも合う。しかし「それぞれもう受け取った」では but「しかし」と yet「まだ」に合わない。"
            },
            {
              "label": "C",
              "jp": "両方",
              "why": "two を見て選びたくなるが、both は複数扱いで has と合わない。「両方受け取った」では but ともつながらない。"
            },
            {
              "label": "D",
              "jp": "どちらも~ない"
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
          "w": "hire",
          "m": "~を雇う"
        },
        {
          "w": "handle",
          "m": "~に対応する、~を処理する"
        },
        {
          "w": "the growing number of ~",
          "m": "増え続ける~の数"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "その法律事務所は、増え続ける顧客からの電話に対応するため、さらに2人のアシスタントを雇った。",
          "correct": "選択肢は全て動詞の原形で、to の後ろに入る。空所の後ろは the growing number of client calls「増え続ける顧客からの電話」。アシスタントを増やした目的なので、増えた電話をさばくという内容が入る。handle「~に対応する」を入れると「増え続ける電話に対応するために2人雇った」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に対応する"
            },
            {
              "label": "B",
              "jp": "~を遅らせる",
              "why": "電話を遅らせるために人を雇うのは、目的として不自然。"
            },
            {
              "label": "C",
              "jp": "~を予測する",
              "why": "電話の数を予測するのに、アシスタントを2人増やす必要はない。"
            },
            {
              "label": "D",
              "jp": "~を防ぐ",
              "why": "顧客からの電話は事務所の仕事で、防ぐものではない。人を増やす目的にならない。"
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
          "w": "prescription",
          "m": "処方薬、処方箋"
        },
        {
          "w": "pick up ~",
          "m": "~を受け取る"
        },
        {
          "w": "or",
          "m": "さもないと"
        },
        {
          "w": "shelf",
          "m": "棚(複数形 shelves)"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "処方薬は全て7日以内に受け取らなければならず、さもないと棚に戻される。",
          "correct": "選択肢は全て前置詞。空所の後ろは seven days「7日」という期間。後半に or they will be returned「さもないと戻される」とあるので、受け取りの期限を表す語が入る。within「~以内に」を入れると「7日以内に受け取らなければ、棚に戻される」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~以来",
              "why": "過去の起点を表す語で、後ろには since Monday のような時点が来る。seven days という期間とも、must be picked up という未来の話とも合わない。"
            },
            {
              "label": "B",
              "jp": "~を過ぎて",
              "why": "「7日を過ぎてから受け取らなければならない」となり、期限の意味と逆になる。"
            },
            {
              "label": "C",
              "jp": "~以内に"
            },
            {
              "label": "D",
              "jp": "~に沿って",
              "why": "道などに沿うことを表す語で、期間には使わない。"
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
          "w": "design",
          "m": "設計(案)"
        },
        {
          "w": "win a competition",
          "m": "競技で選ばれる、コンペで勝つ"
        },
        {
          "w": "conference",
          "m": "会議"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "図書館の設計競技で設計案が選ばれたその建築家が、会議で講演する。",
          "correct": "選択肢は関係代名詞。空所から competition までが The architect を説明する部分で、文の述語動詞は will speak。空所の後ろは design won the library competition で、名詞 design が主語、won が動詞とそろっている。「その建築家の設計案が競技で勝った」という関係なので、所有を表す whose を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "which(物を受ける)",
              "why": "物を受ける関係代名詞。先行詞 The architect は人で、後ろに design という名詞を続けることもできない。"
            },
            {
              "label": "B",
              "jp": "whose(所有を表す)"
            },
            {
              "label": "C",
              "jp": "whom(人を目的語として受ける)",
              "why": "人を目的語として受ける形。後ろは design が主語、won が動詞、the library competition が目的語で、抜けている場所が無い。"
            },
            {
              "label": "D",
              "jp": "who(人を主語として受ける)",
              "why": "先行詞が人なので選びたくなるが、who の後ろにはすぐ動詞が来る。who design won では語順が崩れる。"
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
          "w": "hours",
          "m": "営業時間"
        },
        {
          "w": "allow 人 to do",
          "m": "人が~できるようにする"
        },
        {
          "w": "as late as ~",
          "m": "~という遅い時間まで"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "その薬局は週末の営業時間が延長されているので、客は深夜0時まで薬を受け取れる。",
          "correct": "選択肢は全て hours を修飾できる語。後半に allow customers to pick up medicine as late as midnight「深夜0時という遅い時間まで受け取れる」とある。遅くまで開いている理由になるのは、営業時間が延びていること。extended「延長された」を入れると意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "短縮された",
              "why": "hours と一緒に使われやすい語だが、短くした営業時間では深夜まで開いていない。"
            },
            {
              "label": "B",
              "jp": "延長された"
            },
            {
              "label": "C",
              "jp": "通常の",
              "why": "「週末の通常の営業時間」は言えるが、as late as midnight という特別な遅さの理由にならない。"
            },
            {
              "label": "D",
              "jp": "限られた",
              "why": "reduced と同じく時間を狭める語で、深夜まで受け取れることと逆になる。"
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
          "w": "written",
          "m": "書面による"
        },
        {
          "w": "authorization",
          "m": "承認、許可"
        },
        {
          "w": "close an account",
          "m": "口座を解約する"
        },
        {
          "w": "joint account",
          "m": "共同名義の口座"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "その銀行は、共同名義の口座を解約する前に、名義人2人の書面による承認を求めている。",
          "correct": "選択肢は authorize の派生語。空所は requires の目的語にあたり、前の written「書面による」は名詞を修飾する形容詞。だから空所には名詞が入る。authorization「承認」を入れると「名義人2人の書面による承認を求める」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "承認している(現在分詞、動名詞)",
              "why": "動名詞なら名詞の働きはできるが、authorize には承認する対象の目的語が要り、written で修飾する形にもならない。"
            },
            {
              "label": "B",
              "jp": "承認された(過去分詞)",
              "why": "written authorized と形容詞の働きをする語が並ぶだけで、requires の目的語になる名詞が無い。"
            },
            {
              "label": "C",
              "jp": "承認(名詞)"
            },
            {
              "label": "D",
              "jp": "~を承認する(動詞)",
              "why": "動詞の原形。written の後ろに置いても requires の目的語にならない。"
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
          "w": "hearing",
          "m": "審理、聴聞会"
        },
        {
          "w": "inform 人 of ~",
          "m": "人に~を知らせる"
        },
        {
          "w": "meeting location",
          "m": "会合の場所"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "審理の前に、ジュンさんは顧客に会合場所の変更を知らせた。",
          "correct": "選択肢は全て「伝える」に関わる動詞の過去形。空所の後ろは her clients of the change で、「人 + of + 伝える内容」の形になっている。この形をとれるのは inform 人 of ~「人に~を知らせる」だけ。informed を入れると「顧客に場所の変更を知らせた」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に知らせた"
            },
            {
              "label": "B",
              "jp": "~に言及した",
              "why": "mention は伝える内容を目的語にとる語で、mention the change to her clients の形になる。人を目的語にして of を続けることはできない。"
            },
            {
              "label": "C",
              "jp": "~を説明した",
              "why": "explain も内容を目的語にとり、explain the change to her clients となる。explain 人 of という形は無い。"
            },
            {
              "label": "D",
              "jp": "~を発表した",
              "why": "announce も内容を目的語にとる。人に向けて言うなら announce ~ to 人 の形になる。"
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
          "w": "downtown branch",
          "m": "中心街の支店"
        },
        {
          "w": "be located in ~",
          "m": "~にある"
        },
        {
          "w": "while ~",
          "m": "~の間"
        },
        {
          "w": "main building",
          "m": "本館"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "その銀行の中心街の支店は、本館が修理されている間、一時的にショッピングモールの中にある。",
          "correct": "選択肢は全て located の前に置ける副詞。後半に while its main building is being repaired「本館が修理されている間」とある。修理が終わるまでの間だけモールにある、という内容なので、temporarily「一時的に」を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "中心部に",
              "why": "centrally located「中心部にある」はよく使う組み合わせで誘う。しかし「修理の間」という while 節につながらない。"
            },
            {
              "label": "B",
              "jp": "便利な場所に",
              "why": "conveniently located も定番の言い方だが、修理の間という時の条件と結びつかない。"
            },
            {
              "label": "C",
              "jp": "一時的に"
            },
            {
              "label": "D",
              "jp": "恒久的に",
              "why": "修理が終わるまでの間だけの話なので、「ずっと」と逆になる。"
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
          "w": "demand",
          "m": "需要"
        },
        {
          "w": "limit 人 to ~",
          "m": "人を~までに制限する"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "新しいデスクチェアの需要が高いため、その店は客1人につき2脚までに制限している。",
          "correct": "選択肢は全て2語以上で前置詞の働きをする句。後半は「店は客1人につき2脚までに制限した」。前半の the high demand「需要の高さ」は、数を制限した理由になる。Due to「~のため」を入れると「需要が高いため制限した」と意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の代わりに",
              "why": "「需要の高さの代わりに制限した」となり、意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~を除いて",
              "why": "例外を表す句。需要が高いことは、制限の例外にあたらない。"
            },
            {
              "label": "C",
              "jp": "~のため"
            },
            {
              "label": "D",
              "jp": "~にもかかわらず",
              "why": "需要が高いことと数を制限することは、逆の関係でなく原因と結果。"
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
          "w": "proposal",
          "m": "提案"
        },
        {
          "w": "city council",
          "m": "市議会"
        },
        {
          "w": "construction",
          "m": "工事、建設"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "その会社の提案は市議会に承認されたので、春に工事を始めることができる。",
          "correct": "選択肢は全て動詞の過去分詞で、was ------- by the city council と受動態になる。後半は so construction can begin「だから工事を始められる」。工事に入れる理由になるのは、提案が認められたこと。approved「承認された」を入れると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "承認された"
            },
            {
              "label": "B",
              "jp": "提出された",
              "why": "提案は会社が市議会に提出するもので、by the city council「市議会によって提出された」では向きが逆。提出しただけでは工事も始められない。"
            },
            {
              "label": "C",
              "jp": "修正された",
              "why": "修正されただけでは認められたかどうか分からず、工事を始める理由にならない。"
            },
            {
              "label": "D",
              "jp": "審査された",
              "why": "市議会が提案を審査するのは自然だが、審査を受けただけでは結果が出ておらず、so の後ろにつながらない。"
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
          "w": "presentation",
          "m": "発表"
        },
        {
          "w": "mortgage rate",
          "m": "住宅ローン金利"
        },
        {
          "w": "informative",
          "m": "有益な、情報の多い"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "新しい銀行員に向けたイワタさんの住宅ローン金利についての発表は、意外なほど有益だった。",
          "correct": "選択肢は surprise の派生語。主語は Mr. Iwata's presentation、述語動詞は was、補語は informative「有益な」という形容詞。空所は was と informative の間にあり、形容詞を修飾する副詞が入る。surprisingly「意外なほど」を入れると「意外なほど有益だった」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "驚くべき(形容詞)",
              "why": "「発表は驚くべきものだった」と意味で選びたくなるが、was surprising informative と形容詞を2つ並べることはできない。"
            },
            {
              "label": "B",
              "jp": "意外なほど(副詞)"
            },
            {
              "label": "C",
              "jp": "驚いた(過去分詞)",
              "why": "人が驚いた気持ちを表す形。発表が驚くことはなく、informative の前にも置けない。"
            },
            {
              "label": "D",
              "jp": "驚き(名詞)、~を驚かせる(動詞)",
              "why": "was の後ろ、形容詞の前に名詞や動詞の原形は置けない。"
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
          "w": "shared",
          "m": "共有の"
        },
        {
          "w": "collect",
          "m": "~を取りに行く、回収する"
        },
        {
          "w": "immediately",
          "m": "すぐに"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "共有のプリンターを使う従業員は、印刷したらすぐに自分の書類を取りに行かなければならない。",
          "correct": "選択肢は they の格が違う形。空所の後ろに名詞 documents があり、名詞の前に置いて「~の」を表す所有格が入る。their を入れると「従業員は自分たちの書類を取りに行かなければならない」となり、their は主語の Employees を指す。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それらを、彼らを(目的格)",
              "why": "collect の目的語になる形だが、後ろの documents とつながらない。collect them documents という形は無い。"
            },
            {
              "label": "B",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "C",
              "jp": "彼ら自身(再帰代名詞)",
              "why": "主語と同じ人を目的語にする形。後ろに documents を続けることはできない。"
            },
            {
              "label": "D",
              "jp": "彼らのもの(所有代名詞)",
              "why": "それだけで名詞の働きをする語。後ろに名詞を続けることはできない。"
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
          "w": "pharmacist",
          "m": "薬剤師"
        },
        {
          "w": "complete",
          "m": "~を修了する"
        },
        {
          "w": "mandatory",
          "m": "義務の、必須の"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "Ideal Pharmacy の薬剤師は、新薬についての義務の研修を毎年修了しなければならない。",
          "correct": "選択肢は全て training を修飾できる形容詞。文の動詞は must complete「修了しなければならない」で、文末に every year「毎年」がある。必ず受けなければならない研修なので、mandatory「義務の、必須の」を入れると must と意味がそろう。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "任意の",
              "why": "must「しなければならない」と、optional「受けなくてもよい」が矛盾する。"
            },
            {
              "label": "B",
              "jp": "以前の",
              "why": "新しい薬について毎年受ける研修なので、「以前の研修」を毎年修了するのは不自然。"
            },
            {
              "label": "C",
              "jp": "仮の",
              "why": "「仮の研修」では、毎年必ず受ける研修の説明として意味をなさない。"
            },
            {
              "label": "D",
              "jp": "義務の、必須の"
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
          "w": "release funds",
          "m": "資金を払い出す"
        },
        {
          "w": "final documents",
          "m": "最終書類"
        },
        {
          "w": "once ~",
          "m": "いったん~したら、~するとすぐ"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "最終書類への署名が済んだら、銀行は資金を払い出す。",
          "correct": "選択肢は全て接続詞。前半は「銀行は資金を払い出す」、後半は「最終書類に署名がなされた」。署名が済んでから払い出す、という順番の関係なので、once「いったん~したら」を入れる。have been signed の現在完了形も「済んだら」という完了を表している。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~である一方",
              "why": "2つのことを対比する語。払い出しと署名は対比の関係ではない。"
            },
            {
              "label": "B",
              "jp": "~でない限り",
              "why": "「署名がなされない限り払い出す」となり、署名が済んだら払うという手続きの順番と逆になる。"
            },
            {
              "label": "C",
              "jp": "~だけれども",
              "why": "「署名がなされたけれど払い出す」となり、逆接の関係が成り立たない。"
            },
            {
              "label": "D",
              "jp": "いったん~したら"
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
          "w": "delivery policy",
          "m": "配送の方針"
        },
        {
          "w": "be prepared to do",
          "m": "~する用意がある"
        },
        {
          "w": "replace",
          "m": "~を交換する"
        },
        {
          "w": "arrive damaged",
          "m": "破損した状態で届く"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "新しい配送方針のもと、その家具店は、破損して届いた商品はどれでも交換する用意がある。",
          "correct": "選択肢は全て be 動詞の後ろに置ける形容詞。空所の後ろに to replace と to 不定詞が続いている。be prepared to do で「~する用意がある」。prepared を入れると「破損した商品はどれでも交換する用意がある」となり、新しい方針の内容として通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "用意ができている"
            },
            {
              "label": "B",
              "jp": "~できる",
              "why": "意味は近いが、capable は be capable of doing の形をとり、to 不定詞を続けない。"
            },
            {
              "label": "C",
              "jp": "気づいている",
              "why": "be aware は of ~ か that 節をとる語。to replace は続かない。"
            },
            {
              "label": "D",
              "jp": "責任がある",
              "why": "「交換する責任がある」と意味で選びたくなるが、be responsible は for ~ の形をとり、for replacing となる。"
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
          "w": "consultant",
          "m": "コンサルタント"
        },
        {
          "w": "improve",
          "m": "~を改善する"
        },
        {
          "w": "accuracy",
          "m": "正確さ"
        },
        {
          "w": "project schedule",
          "m": "工程表"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "その建築事務所は、工程表の正確さを高めるためにコンサルタントを雇った。",
          "correct": "選択肢は accurate の派生語。空所は the と of の間にあり、improve の目的語にあたるので名詞が入る。選択肢の中で名詞は accuracy「正確さ」だけで、the accuracy of its project schedules「工程表の正確さ」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "正確に(副詞)",
              "why": "副詞。the の後ろに置けず、improve の目的語にならない。"
            },
            {
              "label": "B",
              "jp": "より正確な(形容詞の比較級)",
              "why": "形容詞の比較級。improve「高める」と合わせて「より正確に」と意味で選びたくなるが、the ------- of の空所は名詞の位置で、形容詞は入らない。比較級なら than も要る。"
            },
            {
              "label": "C",
              "jp": "正確さ(名詞)"
            },
            {
              "label": "D",
              "jp": "正確な(形容詞)",
              "why": "the accurate of ~ では、修飾する名詞が無い。"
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
          "w": "application",
          "m": "応募(書類)"
        },
        {
          "w": "internship",
          "m": "インターンシップ、就業体験"
        },
        {
          "w": "by the end of the month",
          "m": "月末までに"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "その法律事務所の夏のインターンシップへの応募書類は、月末までに届かなければならない。",
          "correct": "選択肢は動詞 receive のさまざまな形。主語は Applications「応募書類」で、文に述語動詞が無い。応募書類は事務所に「受け取られる」側なので受動態になる。must be received を入れると「応募書類は月末までに受け取られなければならない」、つまり月末までに届いている必要があるとなる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "受け取ること、受け取るために(to 不定詞)",
              "why": "to 不定詞だけでは述語動詞になれない。"
            },
            {
              "label": "B",
              "jp": "受け取られなければならない(受動態)"
            },
            {
              "label": "C",
              "jp": "受け取っている(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。"
            },
            {
              "label": "D",
              "jp": "~を受け取らなければならない(能動)",
              "why": "述語動詞にはなるが能動で、応募書類が何かを受け取ることになる。後ろに目的語も無い。"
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
          "w": "remain open",
          "m": "営業を続ける"
        },
        {
          "w": "holiday period",
          "m": "休暇期間"
        },
        {
          "w": "though with ~",
          "m": "~ではあるが"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "その薬局は、営業時間は短くなるものの、休暇期間中ずっと営業を続ける。",
          "correct": "選択肢は全て前置詞。空所の後ろは the holiday period「休暇期間」という期間。remain open「開いたままでいる」と合わせて、その期間の初めから終わりまでを表す throughout「~の間ずっと」を入れると「休暇期間中ずっと営業する」となる。though with shorter hours「時間は短くなるが」も、休暇中に開いていることを前提にしている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を除いて",
              "why": "「休暇期間を除いて営業する」と読みたくなるが、それでは後ろの though with shorter hours「時間は短くなるが」が何の話か分からない。短い時間で開くのは休暇中のこと。"
            },
            {
              "label": "B",
              "jp": "(2つの)間で",
              "why": "between は between A and B のように2つのものの間を表す。期間1つだけでは使えない。"
            },
            {
              "label": "C",
              "jp": "~を越えて",
              "why": "「休暇期間を越えて」では休暇の後の話になり、短い営業時間の話ともつながらない。"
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
      "key": "p5-130",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "scheduling conflict",
          "m": "予定の重なり"
        },
        {
          "w": "postpone",
          "m": "~を延期する"
        },
        {
          "w": "until further notice",
          "m": "追って知らせるまで"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "予定が重なったため、顧客との会議は追って知らせるまで無期限に延期された。",
          "correct": "選択肢は全て -ly の副詞で、postponed「延期された」を修飾する。文末に until further notice「追って知らせるまで」があり、いつ開くか決まっていない延期だと分かる。indefinitely「無期限に」を入れると意味がそろう。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "毎年",
              "why": "会議が毎年延期されるという話ではなく、1回の延期を述べている。"
            },
            {
              "label": "B",
              "jp": "以前に",
              "why": "「以前に延期された」では until further notice「追って知らせるまで」とつながらない。延期が今も続いていることを言う文。"
            },
            {
              "label": "C",
              "jp": "無期限に"
            },
            {
              "label": "D",
              "jp": "時間どおりに",
              "why": "「時間どおりに延期された」では意味をなさない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "JACKSONVILLE (May 2)—【1】Iron Peak Fitness will open its third location on Canal Road next month. 【2】The new center will be the §131§ of the company's three gyms, with two swimming pools and an indoor running track. §132§ 【3】The early opening is meant to attract commuters who prefer to exercise before work. 【4】Membership will cost $45 a month. §133§, members who sign up before June 1 will receive a free session with a personal trainer. 【5】\"Many of our members §134§ for a location closer to the train station,\" said owner Daniel Ishikawa. \"We listened to them.\" More information is available at www.ironpeakfitness.com.",
      "bodyJp": "ジャクソンビル(5月2日)――【1】Iron Peak Fitness は来月、Canal Road に3つ目の店舗を開く。【2】新しいセンターは、プール2つと屋内ランニングトラックを備え、同社の3つのジムの中で§131§ものになる。§132§ 【3】早い時間の開店は、仕事の前に運動したい通勤者を呼び込むのがねらいだ。【4】会費は月45ドルになる。§133§、6月1日より前に入会した会員は、パーソナルトレーナーとのセッションを1回無料で受けられる。【5】「会員の多くが、駅にもっと近い店舗を§134§」とオーナーの Daniel Ishikawa 氏は語った。「私たちはその声に応えたのです」。詳しい情報は www.ironpeakfitness.com で見られる。",
      "gloss": [
        {
          "w": "location",
          "m": "店舗、拠点"
        },
        {
          "w": "indoor running track",
          "m": "屋内ランニングトラック"
        },
        {
          "w": "be meant to do",
          "m": "~することがねらいである"
        },
        {
          "w": "commuter",
          "m": "通勤者"
        },
        {
          "w": "membership",
          "m": "会員資格、会費"
        },
        {
          "w": "sign up",
          "m": "入会する、申し込む"
        },
        {
          "w": "personal trainer",
          "m": "パーソナルトレーナー(個人指導の講師)"
        },
        {
          "w": "ask for ~",
          "m": "~を求める"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は large の派生語。空所は the と of の間にあり、後ろに of the company's three gyms「同社の3つのジムの中で」と範囲がある。3つの中で一番を言うのは最上級なので、largest「最も大きい」を入れる。【2】の with two swimming pools and an indoor running track「プール2つと屋内トラックを備えた」も大きさを裏づけている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "より大きい(比較級)",
              "why": "比較級は2つを比べる形で、ふつう後ろに than が来る。3つのジムの中での一番には使えない。"
            },
            {
              "label": "B",
              "jp": "最も大きい(最上級)"
            },
            {
              "label": "C",
              "jp": "主に(副詞)",
              "why": "副詞。the の後ろで、名詞の代わりに補語になることはできない。"
            },
            {
              "label": "D",
              "jp": "大きい(形容詞の原級)",
              "why": "the large of ~ という形は無い。範囲の中での一番を言うときは最上級にする。"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の後ろの【3】は The early opening「その早い時間の開店」で始まる。the が付いているので、早い開店の話はすぐ前の文で既に出ていなければならない。(C)「平日は午前5時に開店する」を入れると、【3】の The early opening がその午前5時を受け、仕事の前に運動したい通勤者を呼び込むという流れができる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ほかの2店舗の料金も上がる。",
              "why": "【4】の会費の話に引っぱられるが、新店舗の紹介の途中にほかの店の値上げが出てくる理由が無い。【3】の The early opening が指すものも無い。"
            },
            {
              "label": "B",
              "jp": "プールは清掃のため日曜日は閉まる。",
              "why": "直前の【2】の swimming pools を受けるのでつながって見える。しかし閉まる日の話で、【3】の「早い開店」が指すものが無い。"
            },
            {
              "label": "C",
              "jp": "平日は午前5時に開店する。"
            },
            {
              "label": "D",
              "jp": "同社の最初のジムは9年前に開店した。",
              "why": "opened が【3】の opening と似ていて誘う。しかし過去の話で、早い時間に開くという内容が無い。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は全て文と文をつなぐ語句。空所の前の【4】は「会費は月45ドル」、後ろは「6月1日より前に入会すれば、トレーナーとのセッションが1回無料」。どちらも入会の案内で、後ろの文は特典を付け足している。In addition「さらに」を入れると、会費の話に特典を足す流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "例えば",
              "why": "無料のセッションは、月45ドルという会費の例ではない。"
            },
            {
              "label": "B",
              "jp": "さもなければ",
              "why": "「会費は45ドル。そうでなければ無料セッション」となり、前後の関係が成り立たない。"
            },
            {
              "label": "C",
              "jp": "対照的に",
              "why": "会費と特典は対立する内容ではなく、どちらも入会の案内。"
            },
            {
              "label": "D",
              "jp": "さらに"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は動詞 ask のさまざまな形。主語は Many of our members「会員の多く」で複数。空所の後ろは for a location ... で、ask for ~「~を求める」の形になる。【5】の後の We listened to them.「その声に応えた」から、会員が以前から求め続けてきたことが分かる。複数の主語に合う現在完了形 have asked を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "頼まれた(受動態、単数の主語)",
              "why": "主語が複数なので was が合わない。受動態では会員が頼まれる側になり、for a location ともつながらない。"
            },
            {
              "label": "B",
              "jp": "求めてきた(現在完了形、複数の主語)"
            },
            {
              "label": "C",
              "jp": "求めている(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。"
            },
            {
              "label": "D",
              "jp": "求めてきた(現在完了形、単数の主語)",
              "why": "時の形は正解と同じだが、has は単数の主語に使う形。Many of our members は複数扱い。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "To: All Festival Volunteers\nFrom: Laura Jenkins, Volunteer Coordinator\nDate: June 18\nSubject: Parking at Fairview Park\n\n【1】This year's Summer Music Festival is expected to draw §135§ larger crowds than in past years. 【2】As a result, volunteers will no longer be able to park in the lot behind the main stage. 【3】That area has been §136§ for performers and their equipment trucks. §137§ 【4】Free shuttle buses will run between there and the festival gate every fifteen minutes. 【5】Please show your volunteer badge to the driver when you board. §138§, remember to wear your badge at all times while on duty.\n\nThank you for your understanding.\n\nLaura Jenkins",
      "bodyJp": "宛先: フェスティバルのボランティアの皆さん\n差出人: Laura Jenkins(ボランティア・コーディネーター)\n日付: 6月18日\n件名: Fairview Park の駐車について\n\n【1】今年のサマー・ミュージック・フェスティバルは、例年より§135§多くの人出が見込まれています。【2】そのため、ボランティアの皆さんは、メインステージ裏の駐車場をもう使えなくなります。【3】その場所は、出演者と機材トラックのために§136§います。§137§ 【4】そこからフェスティバルの入口までは、無料のシャトルバスが15分おきに運行します。【5】乗車の際は、運転手にボランティアのバッジを見せてください。§138§、勤務中はいつもバッジを着けておくことを忘れないでください。\n\nご理解をよろしくお願いします。\n\nLaura Jenkins",
      "gloss": [
        {
          "w": "draw crowds",
          "m": "人出を集める"
        },
        {
          "w": "as a result",
          "m": "その結果、そのため"
        },
        {
          "w": "no longer ~",
          "m": "もはや~ない"
        },
        {
          "w": "lot",
          "m": "駐車場(parking lot)"
        },
        {
          "w": "reserve ~ for ...",
          "m": "~を…のために取っておく"
        },
        {
          "w": "equipment",
          "m": "機材"
        },
        {
          "w": "board",
          "m": "乗車する"
        },
        {
          "w": "on duty",
          "m": "勤務中で"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は signify の派生語。空所の後ろは larger crowds「より多くの人出」で、larger は形容詞の比較級。空所は比較級を修飾する語なので副詞が入る。significantly「かなり、大幅に」を入れると「例年よりかなり多くの人出」となり、【2】でボランティアが駐車場を使えなくなるという結果にもつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を意味する(動詞)",
              "why": "動詞の原形。to draw の目的語の前に置けない。"
            },
            {
              "label": "B",
              "jp": "かなり、大幅に(副詞)"
            },
            {
              "label": "C",
              "jp": "重要性(名詞)",
              "why": "名詞。significance larger crowds という形は無い。"
            },
            {
              "label": "D",
              "jp": "かなりの、重大な(形容詞)",
              "why": "crowds を修飾する形容詞と考えると選びたくなるが、すぐ後ろは比較級 larger。比較級を強めるのは副詞。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は全て過去分詞で、has been ------- と受動態になる。主語の That area は【2】のステージ裏の駐車場。後ろに for performers and their equipment trucks「出演者と機材トラックのために」とある。ボランティアが停められなくなった理由として、出演者のために取っておかれたという内容が合う。reserved「確保された」を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "測られた",
              "why": "場所の広さを測ることはあるが、for performers とつながらず、ボランティアが停められない理由にもならない。"
            },
            {
              "label": "B",
              "jp": "延期された",
              "why": "延期するのは行事や予定で、駐車場という場所には使わない。"
            },
            {
              "label": "C",
              "jp": "確保された、取っておかれた"
            },
            {
              "label": "D",
              "jp": "取り替えられた",
              "why": "「出演者用の場所に取り替えられた」と読みたくなるが、それには replace A with B の形が要り、for だけでは意味がつながらない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "空所の後ろの【4】は「そこ(there)とフェスティバルの入口の間を、無料のシャトルバスが運行する」。there が指す場所が、すぐ前の文に出ていなければならない。(B)「代わりに Lincoln High School の駐車場を使ってください」を入れると、there がその駐車場を受け、ステージ裏が使えないので別の駐車場から入口までバスで来る、という流れになる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "フェスティバルには40を超えるバンドが出演します。",
              "why": "【1】の人出が多いという話にはつながって見えるが、駐車の案内の途中に置くと【4】の there が指す場所が無い。"
            },
            {
              "label": "B",
              "jp": "代わりに Lincoln High School の駐車場を使ってください。"
            },
            {
              "label": "C",
              "jp": "出演者は自分の出番の2時間前に到着してください。",
              "why": "【3】の performers という語に引っぱられる。このメールの宛先はボランティアで、出演者への指示を出す場面ではない。there が指す場所も無い。"
            },
            {
              "label": "D",
              "jp": "ボランティアのバッジは来週郵送されます。",
              "why": "【5】の badge という語で誘う。しかし there が指す場所が無く、バスの話の前に入れるとつながらない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "選択肢は全て文と文をつなぐ副詞。空所の前の【5】は「乗車の際に運転手にバッジを見せる」、後ろは「勤務中はいつもバッジを着けておく」。どちらもバッジについての注意で、後ろはそれに付け足したもの。Also「また」を入れると、注意を付け加える流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それでも",
              "why": "前の内容に反することを続ける語。2つの注意は反していない。"
            },
            {
              "label": "B",
              "jp": "さもなければ",
              "why": "「バッジを見せてください。そうでなければ、着けておいてください」となり、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "代わりに",
              "why": "バッジを着けておくことは、運転手に見せることの代わりではない。両方ともすること。"
            },
            {
              "label": "D",
              "jp": "また"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "The Jefferson Daily News\n120 Tremont Street, Albany, NY 12207\n\nJuly 3\n\nMr. Samuel Irving\n45 Pine Road\nAlbany, NY 12208\n\nDear Mr. Irving,\n\n【1】Thank you for subscribing to The Jefferson Daily News for more than ten years. 【2】Beginning on August 1, our print edition will be §139§ to homes only on Fridays, Saturdays, and Sundays. 【3】On the other days, the full newspaper will be available on our Web site and app. 【4】Your subscription already includes §140§ access to both at no extra charge. 【5】Because you will receive fewer printed copies, your monthly rate will §141§ from $24 to $18. §142§\n\nSincerely,\n\nRachel Joyce\nCustomer Relations",
      "bodyJp": "The Jefferson Daily News\n120 Tremont Street, Albany, NY 12207\n\n7月3日\n\nSamuel Irving 様\n45 Pine Road\nAlbany, NY 12208\n\nIrving 様\n\n【1】10年以上にわたり The Jefferson Daily News をご購読いただき、ありがとうございます。【2】8月1日より、当紙の印刷版は、金曜日、土曜日、日曜日にだけご家庭に§139§ことになります。【3】それ以外の日は、新聞の全紙面を当社のウェブサイトとアプリでお読みいただけます。【4】お客様のご購読には、両方への§140§アクセスがすでに追加料金なしで含まれています。【5】お届けする印刷版が少なくなるため、月々の料金は24ドルから18ドルに§141§。§142§\n\n敬具\n\nRachel Joyce\nお客様窓口",
      "gloss": [
        {
          "w": "subscribe to ~",
          "m": "~を定期購読する"
        },
        {
          "w": "print edition",
          "m": "印刷版"
        },
        {
          "w": "available",
          "m": "利用できる、読める"
        },
        {
          "w": "subscription",
          "m": "定期購読"
        },
        {
          "w": "at no extra charge",
          "m": "追加料金なしで"
        },
        {
          "w": "monthly rate",
          "m": "月々の料金"
        },
        {
          "w": "customer relations",
          "m": "お客様窓口"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は動詞 deliver のさまざまな形。空所の前は will be で、主語は our print edition「当紙の印刷版」。新聞は家に「届けられる」側なので、be 動詞の後ろに過去分詞を置いて受動態にする。delivered を入れると「印刷版は金・土・日にだけ家に届けられる」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "届けている(-ing 形)",
              "why": "will be delivering と進行形にすると、新聞が何かを届ける側になり、後ろに目的語も無い。"
            },
            {
              "label": "B",
              "jp": "届ける(原形)",
              "why": "will be の後ろに動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "届ける(3人称単数現在形)",
              "why": "will be の後ろに現在形は置けない。"
            },
            {
              "label": "D",
              "jp": "届けられる(過去分詞)"
            }
          ]
        },
        {
          "no": 140,
          "correct": "選択肢は complete の派生語。空所の後ろは access「アクセス」という名詞で、空所はその名詞を修飾する語。名詞を修飾するのは形容詞なので、complete「完全な」を入れると complete access to both「両方への完全なアクセス」となる。【3】で the full newspaper「全紙面」が読めるとあることとも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "完成、完了(名詞)",
              "why": "名詞。completion access と名詞を2つ並べても意味をなさない。"
            },
            {
              "label": "B",
              "jp": "完全に(副詞)",
              "why": "「完全に含まれている」と includes を修飾する意味で選びたくなるが、空所の位置では副詞が名詞 access を修飾することになり、形が合わない。"
            },
            {
              "label": "C",
              "jp": "完全な(形容詞)"
            },
            {
              "label": "D",
              "jp": "~を完成させている(-ing 形)",
              "why": "「アクセスを完成させること」という動名詞になり、includes の目的語として意味をなさない。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は全て動詞の原形。空所を含む【5】は「受け取る印刷版が少なくなるので、月々の料金は24ドルから18ドルに~」。from $24 to $18 と金額が下がっているので、decrease「下がる」を入れる。届く部数が減るという理由とも合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "下がる"
            },
            {
              "label": "B",
              "jp": "上がる",
              "why": "料金の変更の話で出てきやすい語だが、24ドルから18ドルへの変更は値下げ。"
            },
            {
              "label": "C",
              "jp": "変動する",
              "why": "「24ドルから18ドルへ」と1つの方向に決まった変更で、上下する vary は合わない。"
            },
            {
              "label": "D",
              "jp": "そのままである",
              "why": "from ~ to ... と金額が変わっていることと矛盾する。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "空所は手紙の本文の最後。【3】で印刷版の無い日はウェブサイトとアプリで読めると伝え、【4】でそのアクセスは購読料に含まれていると述べている。(A)「オンラインのアカウントを作るのに手助けが必要でしたら、お電話ください」を入れると、これからウェブやアプリで読むことになる購読者への案内として手紙を締めくくれる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "オンラインのアカウントを作るのに手助けが必要でしたら、お電話ください。"
            },
            {
              "label": "B",
              "jp": "この新しい料金は昨年の8月に初めて導入されました。",
              "why": "August という語が【2】と同じで誘う。しかし新しい料金は今年の8月1日から始まる話で、昨年導入されたことと矛盾する。"
            },
            {
              "label": "C",
              "jp": "新聞はこれから毎日午前6時前に届きます。",
              "why": "【2】で印刷版が届くのは金・土・日だけになると述べており、every day と矛盾する。"
            },
            {
              "label": "D",
              "jp": "当社の記者は今年、全国的な賞を3つ受賞しました。",
              "why": "新聞社の話としてはありうるが、配達の変更と料金を知らせる手紙の締めくくりとは関係が無い。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "FOR IMMEDIATE RELEASE\nContact: Kevin Joseph, kjoseph@insightsoftware.com\n\nAUSTIN (September 9)—【1】Insight Software announced today that its accounting program, Ledger Plus, will soon be available in six more languages. §143§ the update, users in Brazil, Japan, and Korea will be able to work in their own languages. 【2】The company describes the change as a §144§ response to requests from international customers. §145§ 【3】More than half of its new customers now come from outside the United States. 【4】\"We want everyone to feel comfortable with our product,\" said Mei Jiang, the company's president. 【5】The update will be released on October 1. 【6】Current users will receive it automatically, and §146§ settings will not change.",
      "bodyJp": "報道向け資料(即時発表)\n問い合わせ先: Kevin Joseph, kjoseph@insightsoftware.com\n\nオースティン(9月9日)――【1】Insight Software は本日、同社の会計ソフト Ledger Plus が、まもなくさらに6つの言語で使えるようになると発表した。§143§更新により、ブラジル、日本、韓国の利用者は自分の言語で作業できるようになる。【2】同社はこの変更を、海外の顧客からの要望への§144§対応だと説明している。§145§ 【3】現在、同社の新規顧客の半数以上は米国外の顧客だ。【4】「誰もが当社の製品を快適に使えるようにしたい」と、同社社長の Mei Jiang 氏は語った。【5】更新は10月1日に公開される。【6】現在の利用者には自動的に配信され、§146§設定は変わらない。",
      "gloss": [
        {
          "w": "for immediate release",
          "m": "即時発表(報道向け資料の決まり文句)"
        },
        {
          "w": "accounting program",
          "m": "会計ソフト"
        },
        {
          "w": "describe A as B",
          "m": "A を B だと説明する"
        },
        {
          "w": "request",
          "m": "要望"
        },
        {
          "w": "international customer",
          "m": "海外の顧客"
        },
        {
          "w": "release",
          "m": "~を公開する、発売する"
        },
        {
          "w": "automatically",
          "m": "自動的に"
        },
        {
          "w": "settings",
          "m": "設定"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は全て前置詞。空所の後ろは the update「その更新」、続きは「ブラジル、日本、韓国の利用者は自分の言語で作業できるようになる」。【1】で6つの言語を追加すると述べた更新が、自分の言語で作業できるようになる手段にあたる。With「~によって、~があれば」を入れると「この更新によって、自分の言語で作業できる」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~のそばに",
              "why": "場所を表す前置詞で、「更新のそばに」では意味が通らない。形の似た besides「~に加えて」と見間違えた人を誘う。"
            },
            {
              "label": "B",
              "jp": "~と違って",
              "why": "何と何を比べているのか分からない。更新と利用者は比べられない。"
            },
            {
              "label": "C",
              "jp": "~によって、~があれば"
            },
            {
              "label": "D",
              "jp": "~にもかかわらず",
              "why": "更新したのに自分の言語で作業できる、という逆の関係ではない。更新こそが作業できる理由。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は direct の派生語。空所は冠詞 a と名詞 response の間にあり、名詞を修飾する形容詞が入る。direct「直接の」を入れると a direct response to requests「要望への直接の対応」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "直接の(形容詞)"
            },
            {
              "label": "B",
              "jp": "直接に(副詞)",
              "why": "「直接に応える」と意味で選びたくなるが、副詞は名詞 response を修飾できない。"
            },
            {
              "label": "C",
              "jp": "方向、指示(名詞)",
              "why": "名詞。a direction response と名詞を2つ並べても意味をなさない。"
            },
            {
              "label": "D",
              "jp": "向けられた、指示された(過去分詞)",
              "why": "過去分詞も名詞を修飾できるが、a directed response「向けられた対応」では何に向けたのか分からない。要望にまっすぐ応えるという意味は direct が表す。"
            }
          ]
        },
        {
          "no": 145,
          "correct": "空所の後ろの【3】は「現在、同社の新規顧客の半数以上は米国外の顧客だ」。海外の顧客が増えているという話が、空所の前から続いている必要がある。(C)「同社の海外での売り上げは、ここ数年で急速に伸びている」を入れると、【2】の「海外の顧客からの要望」→ 海外での売り上げの伸び → 新規顧客の半数以上が米国外、と話がつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ソフトの価格は来月上がる。",
              "why": "製品の発表にありそうな内容だが、言語の追加とも【3】の海外の顧客の話とも関係が無い。"
            },
            {
              "label": "B",
              "jp": "Ledger Plus は最初、携帯電話のアプリとして発売された。",
              "why": "製品の歴史の話で、海外の顧客の話題とつながらない。"
            },
            {
              "label": "C",
              "jp": "同社の海外での売り上げは、ここ数年で急速に伸びている。"
            },
            {
              "label": "D",
              "jp": "現在、ブラジルの多くの学校で日本語が教えられている。",
              "why": "Brazil と Japan が前の文に出てくるので誘う。しかしソフトの更新とも、同社の顧客とも関係が無い。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は所有格の代名詞など。空所の後ろに settings「設定」という名詞があり、空所には「~の」を表す語が入る。【6】の前半で Current users will receive it「現在の利用者は更新を受け取る」と述べており、変わらないのはその利用者の設定。複数の Current users を受ける their を入れると「利用者の設定は変わらない」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "私たちの",
              "why": "会社の発表なので our が浮かぶが、この資料は会社を the company や its と三人称で書いている。変わらないのも会社の設定ではなく、更新を受け取る利用者の設定。"
            },
            {
              "label": "B",
              "jp": "彼らの"
            },
            {
              "label": "C",
              "jp": "彼の",
              "why": "1人の男性を受ける語。Current users は複数。"
            },
            {
              "label": "D",
              "jp": "その…が~する(関係代名詞の所有格)",
              "why": "関係代名詞で、前に先行詞の名詞が要る。and の直後には先行詞が無く、文がつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Rush Orders\n\nhttps://www.ivyprinting.com/rush\nHome | Services | Rush Orders | Contact\n\n【1】Need business cards, flyers, or posters in a hurry? Ivy Printing can complete most orders within one business day. 【2】Simply upload your file before 11:00 A.M., and your order will be ready for pickup at our Grove Street shop by 5:00 P.M. the following day.\n\n【3】A rush fee of 30 percent is added to the regular price. 【4】Large-format posters and orders of more than 2,000 items are not eligible for rush service. 【5】If you are unsure whether your file is ready for printing, our design staff will check it for free before we begin.",
      "bodyJp": "特急注文\n\nhttps://www.ivyprinting.com/rush\nホーム | サービス | 特急注文 | お問い合わせ\n\n【1】名刺、チラシ、ポスターがお急ぎで必要ですか。Ivy Printing では、ほとんどのご注文を1営業日で仕上げることができます。【2】午前11時までにデータをアップロードしていただくだけで、翌日の午後5時までに Grove Street の店舗でお受け取りいただけるようになります。\n\n【3】通常料金に30パーセントの特急料金が加算されます。【4】大判ポスターと、2,000点を超えるご注文は、特急サービスの対象外です。【5】データが印刷できる状態かどうか分からない場合は、作業を始める前に当社のデザインスタッフが無料で確認いたします。",
      "gloss": [
        {
          "w": "rush order",
          "m": "特急の注文、急ぎの注文"
        },
        {
          "w": "in a hurry",
          "m": "急いで"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "upload",
          "m": "(データを)アップロードする、送る"
        },
        {
          "w": "fee",
          "m": "料金、手数料"
        },
        {
          "w": "large-format",
          "m": "大判の"
        },
        {
          "w": "be eligible for ~",
          "m": "~の対象となる、~を受ける資格がある",
          "star": "★ not eligible for ~ で「~の対象外」"
        },
        {
          "w": "for free",
          "m": "無料で",
          "star": "★ at no charge / free of charge も同じ意味"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "特急の注文について何が示されているか。",
          "correct": "【3】に A rush fee of 30 percent is added to the regular price「通常料金に30パーセントの特急料金が加算される」とある。特急で頼むと通常の注文より料金が高くなるということなので、選択肢ではこれを They cost more than regular orders と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "事務所に配達してもらえる。",
              "why": "【2】に ready for pickup at our Grove Street shop とあり、店で受け取る仕組み。配達するとはどこにも書かれていない。急ぎの注文なら届けてくれそうだ、という思い込みで選ぶ人がいる。"
            },
            {
              "label": "B",
              "jp": "通常の注文よりも費用がかかる。"
            },
            {
              "label": "C",
              "jp": "午後5時までにアップロードしなければならない。",
              "why": "【2】の午後5時は、翌日に受け取れるようになる時刻。データを送る締め切りは午前11時である。本文に出てくる2つの時刻を取り違えると選んでしまう。"
            },
            {
              "label": "D",
              "jp": "すべてのポスターに利用できる。",
              "why": "【4】に大判ポスターは特急サービスの対象外とある。【1】で posters が並んでいるのを見て、全部対象だと早合点すると引っかかる。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "Ivy Printing は何を無料ですると申し出ているか。",
          "correct": "最後の【5】に our design staff will check it for free「当社のデザインスタッフが無料でそれを確認する」とある。it は直前の your file「お客様のデータ」を指す。印刷できる状態かどうか客のデータを見てくれるということなので、選択肢では check it を Review a customer's file と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "注文品を1日長く預かること",
              "why": "受け取りの期限を延ばす話は本文にない。"
            },
            {
              "label": "B",
              "jp": "大判ポスターを印刷すること",
              "why": "大判ポスターは【4】で特急の対象外として出てくるだけ。無料で刷るという話ではない。"
            },
            {
              "label": "C",
              "jp": "客のデータを確認すること"
            },
            {
              "label": "D",
              "jp": "新しい名刺をデザインすること",
              "why": "【5】の design staff の design という語に引かれると選んでしまう。スタッフがするのはデータの確認で、デザインを作ることではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Jet Line Freight\nWeekly Departures from the Chicago Terminal\nEffective March 3\n\n【1】| Destination | Departure days | Arrival | Drop-off deadline |\n| Detroit | Monday, Thursday | Next day | 2:00 P.M. on the day of departure |\n【2】| Toronto | Tuesday | Thursday | 12:00 P.M. on the day before departure |\n| Memphis | Wednesday, Friday | Next day | 2:00 P.M. on the day of departure |\n| Kansas City | Friday | Monday | 2:00 P.M. on the day of departure |\n\n【3】Shipments to Canada must be dropped off one day earlier than others because customs forms have to be prepared. 【4】Shipments that miss a deadline are automatically moved to the next available departure. 【5】Questions about your shipment? Call the terminal office at 312-555-0147.",
      "bodyJp": "Jet Line Freight\nシカゴ・ターミナル発 週間運行表\n3月3日より有効\n\n| 【1】行き先 | 出発日 | 到着 | 持ち込みの締め切り |\n| デトロイト | 月曜日、木曜日 | 翌日 | 出発当日の午後2時 |\n| 【2】トロント | 火曜日 | 木曜日 | 出発前日の正午 |\n| メンフィス | 水曜日、金曜日 | 翌日 | 出発当日の午後2時 |\n| カンザスシティ | 金曜日 | 月曜日 | 出発当日の午後2時 |\n\n【3】カナダ行きの荷物は、税関の書類を用意する必要があるため、ほかの荷物より1日早く持ち込んでください。【4】締め切りに間に合わなかった荷物は、自動的に次の便に回されます。【5】お荷物についてのご質問は、ターミナル事務所 312-555-0147 までお電話ください。",
      "gloss": [
        {
          "w": "freight",
          "m": "貨物、貨物輸送"
        },
        {
          "w": "terminal",
          "m": "(貨物の)集配所、ターミナル"
        },
        {
          "w": "effective ~",
          "m": "~から有効の、~から実施の"
        },
        {
          "w": "drop-off",
          "m": "(荷物の)持ち込み、預け入れ",
          "star": "★ drop off ~ で「~を置いていく、預ける」"
        },
        {
          "w": "deadline",
          "m": "締め切り"
        },
        {
          "w": "shipment",
          "m": "発送する荷物、積み荷"
        },
        {
          "w": "customs form",
          "m": "税関の書類"
        },
        {
          "w": "the next available ~",
          "m": "次に空いている~、次に利用できる~"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "この運行表は誰に向けたものだと考えられるか。",
          "correct": "【1】の表には、荷物の行き先・出発日に並んで「持ち込みの締め切り」が書かれている。【4】では締め切りに遅れた荷物の扱いを説明し、【5】では荷物について質問がある人に事務所への電話を勧めている。どれも、荷物を持ち込んで送る側に向けた情報である。選択肢ではこれを Businesses that send goods「品物を送る企業」と表している。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ターミナル事務所の職員",
              "why": "【5】で事務所は「電話をかける先」として出てくる。読み手は事務所に問い合わせる側であって、事務所の職員ではない。"
            },
            {
              "label": "B",
              "jp": "ターミナルのトラック運転手",
              "why": "表は荷物を持ち込む締め切りの案内で、運転手に向けた勤務の指示ではない。freight や departures から運送会社の内部向けだと思い込むと選んでしまう。"
            },
            {
              "label": "C",
              "jp": "カナダの税関職員",
              "why": "【3】の customs forms は、カナダ行きの荷物が早く締め切られる理由として出てくるだけ。税関職員に向けた文書ではない。"
            },
            {
              "label": "D",
              "jp": "品物を送る企業"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "トロント行きの荷物は何時までに持ち込まなければならないか。",
          "correct": "【2】のトロントの行を見ると、出発日は Tuesday で、持ち込みの締め切りは 12:00 P.M. on the day before departure「出発前日の正午」である。火曜日の前日は月曜日なので、月曜日の正午が締め切りになる。【3】の「カナダ行きはほかより1日早く持ち込む」も、これと合っている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "月曜日の正午までに"
            },
            {
              "label": "B",
              "jp": "月曜日の午後2時までに",
              "why": "前日という部分だけを当てはめ、時刻はほかの行き先の「午後2時」をそのまま使った誤り。トロントの締め切りは正午である。"
            },
            {
              "label": "C",
              "jp": "火曜日の正午までに",
              "why": "時刻は合っているが、the day before departure の「前日」を読み落としている。火曜は出発日そのもの。"
            },
            {
              "label": "D",
              "jp": "火曜日の午後2時までに",
              "why": "ほかの3つの行き先の締め切り「出発当日の午後2時」を、トロントにも当てはめてしまった誤り。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "JADE APPAREL\nSpring Savings Coupon\n\n【1】$20 OFF any purchase of $100 or more\n【2】Valid April 1 to April 30 at all Jade Apparel stores and at www.jadeapparel.com\n\n【3】To use this offer online, enter the code SPRING20 at checkout. 【4】In our stores, please hand this coupon to the cashier before you pay.\n\n【5】This coupon cannot be combined with any other offer. 【6】It does not apply to gift cards or to clearance items. Limit one coupon per customer.\n\n【7】Style Club members will also receive a free tote bag with any purchase during the same period.",
      "bodyJp": "JADE APPAREL\n春のお買い得クーポン\n\n【1】100ドル以上のお買い物で20ドル引き\n【2】4月1日から4月30日まで、Jade Apparel の全店舗と www.jadeapparel.com でご利用いただけます\n\n【3】オンラインでこの特典をご利用になるには、ご精算の際にコード SPRING20 を入力してください。【4】店舗では、お支払いの前にこのクーポンをレジ係にお渡しください。\n\n【5】このクーポンは、ほかの特典と併用できません。【6】ギフトカードと処分品には適用されません。お一人様1枚限りです。\n\n【7】Style Club の会員の方には、同じ期間中のお買い物でトートバッグも無料で差し上げます。",
      "gloss": [
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "offer",
          "m": "(値引きなどの)特典、サービス"
        },
        {
          "w": "at checkout",
          "m": "(ネットの)精算時に、レジで"
        },
        {
          "w": "cashier",
          "m": "レジ係"
        },
        {
          "w": "be combined with ~",
          "m": "~と併用される"
        },
        {
          "w": "apply to ~",
          "m": "~に適用される、当てはまる"
        },
        {
          "w": "clearance item",
          "m": "在庫処分品、見切り品"
        },
        {
          "w": "limit one ~ per customer",
          "m": "お一人様~1つ限り"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "クーポンについて何が示されているか。",
          "correct": "【2】に「全店舗と www.jadeapparel.com で利用できる」とあり、【3】に To use this offer online, enter the code SPRING20 at checkout「オンラインで使うには精算時にコードを入力する」と使い方まで書かれている。ネットでの注文にも使えるということなので、選択肢では online orders と表している。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "2か月間有効である。",
              "why": "【2】の有効期間は4月1日から4月30日までの1か月だけ。"
            },
            {
              "label": "B",
              "jp": "ギフトカードを買うのに使える。",
              "why": "【6】に It does not apply to gift cards とあり、ギフトカードには使えない。本文とちょうど逆。"
            },
            {
              "label": "C",
              "jp": "オンラインの注文に使える。"
            },
            {
              "label": "D",
              "jp": "Style Club の会員専用である。",
              "why": "【7】で会員が受け取るのはトートバッグのほうで、クーポンの割引は会員でなくても使える。最後の段落の Style Club members を、クーポン全体の条件だと読み違えると選んでしまう。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "割引の対象にならない買い物はどれか。",
          "correct": "NOT 問題なので、条件に1つずつ当てる。条件は【1】の「100ドル以上」、【2】の「4月1日から30日まで、店舗とネットで」、【6】の「ギフトカードと処分品は対象外」。(B)は150ドルで金額の条件は満たすが、【6】に It does not apply to gift cards とあるので、ギフトカードは割引されない。ほかの3つはどれも条件を満たしている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "店舗で買った120ドルの上着",
              "why": "100ドル以上で、【2】で店舗でも使えるとある。割引の対象になる。"
            },
            {
              "label": "B",
              "jp": "4月に買った150ドルのギフトカード"
            },
            {
              "label": "C",
              "jp": "4月30日に買った110ドルの靴",
              "why": "4月30日は有効期間の最終日で、まだ使える。期限ぎりぎりの日付を見て対象外だと思うと選んでしまう。"
            },
            {
              "label": "D",
              "jp": "オンラインで買った合計105ドルのシャツ2枚",
              "why": "1点ずつは安くても、合計が100ドル以上なので条件を満たす。【3】のとおりオンラインでも使える。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Jasper Lawn Care Is Hiring\n【1】Seasonal Crew Members (April to October)\n\nJasper Lawn Care is looking for crew members to help maintain lawns and gardens for homes and businesses across the Columbus area. 【2】Duties include cutting grass, planting flowers, and removing fallen leaves and branches.\n\n【3】No experience is necessary, as all new hires receive two days of paid training. 【4】Applicants must be able to lift 50 pounds and hold a valid driver's license, since crews travel between job sites in company trucks. 【5】Positions are full-time, Monday through Friday, with some Saturday work in the spring.\n\n【6】To apply, complete the form at www.jasperlawncare.com/jobs by March 15.",
      "bodyJp": "Jasper Lawn Care 求人\n【1】季節作業員 (4月から10月)\n\nJasper Lawn Care では、Columbus 地域一帯の住宅や事業所の芝生と庭の手入れを手伝う作業員を募集しています。【2】仕事の内容は、芝刈り、花の植え付け、落ち葉や落ちた枝の片づけです。\n\n【3】新しく採用された人は全員、給与つきの研修を2日間受けるので、経験は必要ありません。【4】作業班は会社のトラックで現場の間を移動するため、応募者は50ポンドの物を持ち上げられ、有効な運転免許を持っていなければなりません。【5】勤務はフルタイムで月曜日から金曜日まで、春には土曜日の仕事も時々あります。\n\n【6】応募するには、3月15日までに www.jasperlawncare.com/jobs のフォームに記入してください。",
      "gloss": [
        {
          "w": "lawn care",
          "m": "芝生の手入れ"
        },
        {
          "w": "seasonal",
          "m": "季節限定の、ある時期だけの"
        },
        {
          "w": "crew member",
          "m": "作業班の一員、作業員"
        },
        {
          "w": "maintain",
          "m": "~を手入れする、維持する"
        },
        {
          "w": "duties",
          "m": "職務、仕事の内容"
        },
        {
          "w": "new hire",
          "m": "新しく採用された人"
        },
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "job site",
          "m": "作業現場"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "第2段落・2行目の \"hold\" に最も意味が近いのは",
          "correct": "【4】の hold a valid driver's license は「有効な運転免許を持っている」という意味。ここでの hold は、資格や免許を「保有している」ことを表す。同じ意味で置き換えられるのは have である。hold には「握る」「支える」「(会などを)開く」の意味もあるが、目的語が免許なので「持っている」しか当てはまらない。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(催しを)主催する",
              "why": "hold a meeting「会議を開く」の hold なら host に近いが、免許を「開く」ことはできない。"
            },
            {
              "label": "B",
              "jp": "持っている"
            },
            {
              "label": "C",
              "jp": "支える",
              "why": "すぐ前の lift 50 pounds「50ポンドを持ち上げる」に引かれて、体を使う意味で読むと選んでしまう。免許を支えるとは言わない。"
            },
            {
              "label": "D",
              "jp": "握る",
              "why": "hold の最も基本的な意味「手でつかむ」から選ぶ誤り。ここは物理的に握る話ではない。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "この仕事について何が示唆されているか。",
          "correct": "【4】に crews travel between job sites in company trucks「作業班は会社のトラックで現場の間を移動する」とある。【1】の後ろの文でも、Columbus 地域一帯の住宅や事業所で作業すると書かれている。現場から現場へ移って働く仕事なので、選択肢ではこれを traveling to various locations と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "庭仕事の経験が必要である。",
              "why": "【3】に No experience is necessary とあり、経験は要らない。研修がある。"
            },
            {
              "label": "B",
              "jp": "いろいろな場所へ移動することを伴う。"
            },
            {
              "label": "C",
              "jp": "毎週土曜日の仕事がある。",
              "why": "【5】の土曜日の仕事は「春に時々ある」だけ。every Saturday ではない。"
            },
            {
              "label": "D",
              "jp": "一年中ある。",
              "why": "【1】の見出しに Seasonal、期間は4月から10月までとある。本文の段落だけを読んで見出しを飛ばすと、ここで迷う。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Nina Ivanova (7:42 A.M.)\nPaul, are you still on Fifth Avenue?\n\nPaul Ingram (7:43 A.M.)\n【1】Yes. We're filling the last two potholes near the library.\n\nNina Ivanova (7:45 A.M.)\n【2】A resident just called about a fallen tree on Oak Street. It's blocking one lane.\n\nPaul Ingram (7:46 A.M.)\nIs anyone hurt?\n\nNina Ivanova (7:46 A.M.)\n【3】No, but school buses use that street at eight.\n\nPaul Ingram (7:48 A.M.)\n【4】We don't have a saw on this truck. Mark's crew does, though.\n\nNina Ivanova (7:49 A.M.)\n【5】They're at the water main repair downtown. I'll call them.\n\nPaul Ingram (7:50 A.M.)\n【6】Meanwhile, I can put out cones so cars use the other lane.\n\nNina Ivanova (7:51 A.M.)\nPlease do. I'll text you when Mark is on his way.",
      "bodyJp": "Nina Ivanova (午前7時42分)\nPaul、まだ5番街にいる?\n\nPaul Ingram (午前7時43分)\n【1】うん。図書館の近くの、最後の2つの穴を埋めているところ。\n\nNina Ivanova (午前7時45分)\n【2】たった今、住民から Oak Street の倒木について電話があったの。車線を1本ふさいでいるって。\n\nPaul Ingram (午前7時46分)\nけが人は?\n\nNina Ivanova (午前7時46分)\n【3】いないけど、8時にはスクールバスがその通りを使うの。\n\nPaul Ingram (午前7時48分)\n【4】このトラックにはのこぎりが無いんだ。でも、Mark の班にはある。\n\nNina Ivanova (午前7時49分)\n【5】あの班は町の中心で水道管を修理しているわ。私から電話する。\n\nPaul Ingram (午前7時50分)\n【6】それまでの間、こっちでコーンを置いて、車がもう1本の車線を使うようにするよ。\n\nNina Ivanova (午前7時51分)\nお願い。Mark が向かったら、メッセージを送るね。",
      "gloss": [
        {
          "w": "pothole",
          "m": "(道路の)穴、くぼみ"
        },
        {
          "w": "resident",
          "m": "住民"
        },
        {
          "w": "block",
          "m": "~をふさぐ"
        },
        {
          "w": "lane",
          "m": "車線"
        },
        {
          "w": "saw",
          "m": "のこぎり"
        },
        {
          "w": "crew",
          "m": "作業班"
        },
        {
          "w": "water main",
          "m": "水道の本管"
        },
        {
          "w": "meanwhile",
          "m": "それまでの間、その間に"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "書き手たちはどんな組織で働いていると考えられるか。",
          "correct": "【1】で Ingram さんの班は道路の穴 (potholes) を埋めており、【2】では住民からの通報を受けて倒木の対応を相談している。【5】では、別の Mark の班が水道管 (water main) を修理中である。道路の穴埋め、倒木の片づけ、水道管の修理と、町の道路を直したり保ったりする仕事をいくつも抱えているので、市の道路の部署だと考えられる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "スクールバス会社",
              "why": "【3】のスクールバスは、倒木のある通りを8時に通る車として出てくるだけ。急ぐ理由であって、書き手の勤め先ではない。"
            },
            {
              "label": "B",
              "jp": "公立図書館",
              "why": "【1】の library は、穴埋めをしている場所の目印。"
            },
            {
              "label": "C",
              "jp": "木の手入れをする会社",
              "why": "話題が倒木なので選びたくなるが、書き手たちはのこぎりも持っておらず、本来の仕事は道路の穴埋めである。"
            },
            {
              "label": "D",
              "jp": "道路を補修する市の部署"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "Ivanova さんはどんな問題を伝えているか。",
          "correct": "【2】で Ivanova さんは、住民から Oak Street の倒木について電話があったと伝え、It's blocking one lane.「車線を1本ふさいでいる」と言っている。道路の一部がふさがれているということなので、選択肢では A street is partly blocked と言い換えている。【6】で Ingram さんが「もう1本の車線」を使わせると言っているのも、通りが全部ではなく一部ふさがれていることと合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "水道管が壊れた。",
              "why": "【5】の水道管の修理は、Mark の班がすでにしている別の仕事。Ivanova さんが新しく伝えた問題ではない。"
            },
            {
              "label": "B",
              "jp": "スクールバスが故障した。",
              "why": "【3】のスクールバスは、8時にその通りを通るという話。故障したとは言っていない。"
            },
            {
              "label": "C",
              "jp": "トラックに道具が足りない。",
              "why": "【4】でのこぎりが無いと言ったのは Ingram さんのほう。Ivanova さんが報告した問題ではない。"
            },
            {
              "label": "D",
              "jp": "通りが一部ふさがれている。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "午前7時48分に Ingram さんが \"Mark's crew does, though\" と書いているのは、何を意図していると考えられるか。",
          "correct": "直前の【4】で Ingram さんは We don't have a saw on this truck.「このトラックにはのこぎりが無い」と言っている。続く Mark's crew does の does は、この文の have a saw の代わりに使われており、「Mark の班はのこぎりを持っている」という意味になる。though は「でも」。倒木を切る道具を別の班が持っているということなので、選択肢では a saw を the right equipment「必要な道具」と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "別の班のほうが Oak Street に近い。",
              "why": "【5】で Mark の班は町の中心にいると分かるが、近いかどうかはどこにも書かれていない。"
            },
            {
              "label": "B",
              "jp": "別の班が必要な道具を持っている。"
            },
            {
              "label": "C",
              "jp": "Mark の班は修理を終えた。",
              "why": "【5】の時点で Mark の班はまだ水道管を修理中である。does を「(作業を)し終えた」と読むと選んでしまう。"
            },
            {
              "label": "D",
              "jp": "Mark の班が穴を埋めるべきだ。",
              "why": "【1】の穴埋めは Ingram さん自身の班の仕事。does を「穴埋めをする」と結びつけると引っかかる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "【1】Island Avenue Community Center\n48 Island Avenue, Milwaukee, WI 53202\n\nFebruary 6\n\nMs. Lucia Juarez\nJasmine Street Bakery\n\nDear Ms. Juarez,\n\n【2】Thank you for the bread and pastries that your staff delivered for our volunteer dinner last Saturday. 【3】Many guests asked where they came from, and I was happy to tell them.\n\nI am also writing with a request. 【4】Each spring, we offer evening classes for adults, and our cooking class has been the most popular one for three years. 【5】Unfortunately, its instructor recently moved to another city. 【6】Several past participants have told us they would like to learn to bake bread. 【7】Would you be willing to teach six classes on Tuesday evenings, starting on April 7? 【8】We can pay $60 per class, and our kitchen has two large ovens.\n\n【9】I will call you next week to discuss the idea.\n\nSincerely,\n\nDaniel Igwe",
      "bodyJp": "【1】Island Avenue コミュニティセンター\n48 Island Avenue, Milwaukee, WI 53202\n\n2月6日\n\nLucia Juarez 様\nJasmine Street Bakery\n\nJuarez 様\n\n【2】先週の土曜日のボランティアの夕食会に、貴店のスタッフの方々がパンと焼き菓子を届けてくださり、ありがとうございました。【3】多くの来客がどこのパンかと尋ね、私は喜んでお答えしました。\n\n本日はお願いもあってお手紙を差し上げます。【4】当センターでは毎年春に大人向けの夜間講座を開いており、中でも料理講座はこの3年間、一番の人気講座です。【5】残念なことに、その講師が最近ほかの町へ引っ越してしまいました。【6】以前の受講者の何人かから、パンの焼き方を習いたいという声が寄せられています。【7】4月7日から火曜日の夜に、6回の講座を受け持っていただくことはできないでしょうか。【8】1回につき60ドルをお支払いでき、当センターの調理室には大型のオーブンが2台あります。\n\n【9】この件についてご相談したく、来週お電話いたします。\n\n敬具\n\nDaniel Igwe",
      "gloss": [
        {
          "w": "pastry",
          "m": "焼き菓子、ペストリー"
        },
        {
          "w": "volunteer",
          "m": "ボランティアの"
        },
        {
          "w": "instructor",
          "m": "講師"
        },
        {
          "w": "participant",
          "m": "参加者、受講者"
        },
        {
          "w": "be willing to do",
          "m": "~するのをいとわない、~してもかまわない",
          "star": "★ Would you be willing to ~? は丁寧な依頼"
        },
        {
          "w": "per class",
          "m": "1回の授業につき"
        },
        {
          "w": "discuss",
          "m": "~について話し合う"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "この手紙の目的の1つは何か。",
          "correct": "第2段落の初めに I am also writing with a request.「お願いもあって書いている」とあり、その中身が【7】の Would you be willing to teach six classes「6回の講座を受け持ってもらえないか」である。パン屋の Juarez さんに、パン作りの講座の講師を頼んでいる。選択肢では teach six classes を lead a course「講座を受け持つ」と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Juarez さんに講座の講師を依頼すること"
            },
            {
              "label": "B",
              "jp": "夕食会のパンを注文すること",
              "why": "【2】のパンは、先週の夕食会にすでに届けてもらったもの。お礼を言っているのであって、注文ではない。"
            },
            {
              "label": "C",
              "jp": "調理室の開設を知らせること",
              "why": "【8】の調理室は、講座に使える設備として紹介されているだけ。新しく開くという話はない。"
            },
            {
              "label": "D",
              "jp": "Juarez さんに夕食会への出席を頼むこと",
              "why": "夕食会は【2】で「先週の土曜日」に終わっている。これから招く話ではない。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "料理講座について何が示されているか。",
          "correct": "【4】で料理講座が一番の人気講座だと述べたあと、【5】で Unfortunately, its instructor recently moved to another city.「残念なことに、その講師が最近ほかの町へ引っ越した」と続けている。its は直前の文の our cooking class を指す。講師がいなくなったので、新しい講師が必要だということになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "火曜日の夜に開かれる。",
              "why": "【7】の火曜日の夜は、Juarez さんに頼んでいるパンの講座の日程。料理講座の曜日は書かれていない。"
            },
            {
              "label": "B",
              "jp": "1回60ドルかかる。",
              "why": "【8】の60ドルは、講師の Juarez さんに払う謝礼。受講料ではないし、料理講座の話でもない。"
            },
            {
              "label": "C",
              "jp": "Juarez さんが教えている。",
              "why": "Juarez さんはこれから講座を頼まれる人。料理講座を教えていたのは、町を離れた別の講師である。"
            },
            {
              "label": "D",
              "jp": "新しい講師が必要である。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "Igwe さんは誰だと考えられるか。",
          "correct": "手紙の頭の【1】のレターヘッドは Island Avenue コミュニティセンターなので、Igwe さんはここに属している。【4】で we offer evening classes for adults と、講座を開く側として we を使い、【8】では We can pay $60 per class と講師に払う側として話している。センターで講座を企画し、講師を手配する立場の人だと考えられる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "センターで講座を企画する人"
            },
            {
              "label": "B",
              "jp": "ボランティアの夕食会の客",
              "why": "【3】でパンの出どころを尋ねたのは夕食会の来客たち。Igwe さんは客に答えた側で、夕食会を開いた側である。"
            },
            {
              "label": "C",
              "jp": "パン屋の従業員",
              "why": "パン屋 Jasmine Street Bakery は手紙の受け取り手 Juarez さんの店。【2】でパンを届けたのもその店のスタッフ。"
            },
            {
              "label": "D",
              "jp": "以前の料理講師",
              "why": "【5】の以前の講師は、ほかの町へ引っ越した別の人。Igwe さんはその後任を探している。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Agency Finds Workers Where Others Don't Look\nBy Claire Jennings\n\nBOSTON (October 12)—【1】When Interlink Staffing opened eight years ago, it placed workers mainly in office jobs. 【2】Today, more than half of the people it places work in hospitals and clinics. — [1] —\n\n【3】\"Health-care employers kept telling us they could not find enough administrative staff,\" said founder Rohan Jain. \"【4】Those jobs require medical knowledge as well as office skills, so we started our own training program.\"\n\n【5】The four-week program covers medical terms, insurance forms, and scheduling software. — [2] — 【6】Participants pay nothing; instead, the hospitals that hire them pay the agency a fee. 【7】About 85 percent of graduates are offered a position within a month. — [3] —\n\n【8】The agency now plans to open a second office in Providence next spring. — [4] — 【9】Mr. Jain says that it will focus on dental and veterinary clinics, which face similar shortages.",
      "bodyJp": "ほかが見ない所で働き手を見つける人材会社\nClaire Jennings 記\n\nボストン (10月12日)――【1】Interlink Staffing が8年前に開業したとき、同社が紹介していたのは主に事務の仕事だった。【2】今日では、同社が紹介する人の半分以上が病院や診療所で働いている。― [1] ―\n\n【3】「医療機関の雇用主から、事務の人手が十分に見つからないと何度も言われました」と創業者の Rohan Jain 氏は話す。【4】「その仕事には事務の技能に加えて医療の知識も必要なので、自社で研修プログラムを始めたのです」\n\n【5】4週間のプログラムでは、医療用語、保険の書類、予約管理のソフトを学ぶ。― [2] ― 【6】参加者は何も払わない。その代わりに、参加者を採用する病院が同社に手数料を払う。【7】修了者の約85パーセントが、1か月以内に職を得ている。― [3] ―\n\n【8】同社は来年の春、2つめの事務所を Providence に開く予定だ。― [4] ― 【9】Jain 氏によると、そこでは同じような人手不足に直面している歯科医院と動物病院に力を入れるという。",
      "gloss": [
        {
          "w": "staffing agency",
          "m": "人材紹介会社、人材派遣会社"
        },
        {
          "w": "place",
          "m": "(人を職に)就かせる、紹介する"
        },
        {
          "w": "administrative",
          "m": "事務の、管理の"
        },
        {
          "w": "insurance form",
          "m": "保険の書類"
        },
        {
          "w": "graduate",
          "m": "(講座の)修了者"
        },
        {
          "w": "veterinary",
          "m": "獣医の、動物病院の"
        },
        {
          "w": "face",
          "m": "~に直面する"
        },
        {
          "w": "shortage",
          "m": "不足"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "記事は Interlink Staffing のどんな変化を述べているか。",
          "correct": "【1】に開業したときは主に事務の仕事に人を紹介していたとあり、【2】に Today, more than half of the people it places work in hospitals and clinics「今では紹介する人の半分以上が病院や診療所で働いている」とある。「半分以上」を Most「大半」に、hospitals and clinics を medical facilities「医療施設」に言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "今では働き手の大半が医療施設に行っている。"
            },
            {
              "label": "B",
              "jp": "事務員の紹介をやめた。",
              "why": "医療の仕事が半分以上になっただけで、事務の紹介をやめたとまでは書かれていない。【4】の研修で教えているのも医療機関の事務の仕事である。"
            },
            {
              "label": "C",
              "jp": "今では求職者から料金を取っている。",
              "why": "【6】に Participants pay nothing とあり、料金を払うのは採用する病院のほう。本文と逆。"
            },
            {
              "label": "D",
              "jp": "もっと広い事務所に移った。",
              "why": "【8】は2つめの事務所を新しく開く予定の話で、移転ではない。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "Providence の事務所について何が示されているか。",
          "correct": "最後の【9】に it will focus on dental and veterinary clinics「歯科医院と動物病院に力を入れる」とある。この it は、直前の【8】の a second office in Providence を指す。歯科と動物病院という特定の種類の診療所を相手にするので、選択肢では certain types of clinics とまとめている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "今年の秋に開く。",
              "why": "【8】に next spring とあり、開くのは来年の春。記事の日付が10月なので「この秋」と結びつけると引っかかる。"
            },
            {
              "label": "B",
              "jp": "特定の種類の診療所を相手にする。"
            },
            {
              "label": "C",
              "jp": "ボストンの事務所に取って代わる。",
              "why": "【8】に a second office とあり、2つめの事務所として加わる。ボストンを閉じるとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "4週間のプログラムを提供する。",
              "why": "【5】の4週間のプログラムは今ボストンでしている研修の話。Providence で開くとは書かれていない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "[1]、[2]、[3]、[4] のうち、次の文が入るのに最もふさわしいのはどこか。「授業は平日の夜に行われるので、参加者は今の仕事を続けることができる。」",
          "correct": "入れる文の Classes は、研修プログラムの授業のこと。だから、プログラムの中身を初めて説明する【5】の The four-week program covers medical terms... の直後に置くのが自然である。[2] に入れると「4週間で医療用語などを学ぶ → 授業は平日の夜なので今の仕事を続けられる → 参加者は何も払わない」となり、プログラムの条件の説明が続いて流れがつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の時点では、まだ研修プログラムが出てきていない。Classes が何の授業か分からない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3] の前の【7】は修了者が職を得た結果の話。そのあとに授業の時間帯の話に戻るのは流れが悪い。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] の前後は Providence の新しい事務所の話で、授業の時間の話は浮いてしまう。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Jackson County Recycling Center\n\nTo: All Staff\nFrom: Ruth Isaacs, Operations Manager\nDate: August 4\nSubject: Changes at the drop-off area\n\n【1】Starting on Monday, September 1, the public drop-off area will close at 4:00 P.M. instead of 6:00 P.M. on weekdays. 【2】Over the past year, very few residents have used it in the late afternoon. — [1] — 【3】Saturday hours will remain 8:00 A.M. to 2:00 P.M.\n\n【4】The earlier closing will allow the sorting team to finish each day's materials before the evening. 【5】For this reason, the afternoon shift, which currently runs from 2:00 to 10:00 P.M., will start and end two hours earlier. — [2] — Please speak with your supervisor if this creates a problem for you.\n\n【6】We will also begin accepting old electronics, such as laptops and printers, at the drop-off area. — [3] — 【7】Training on handling these items will be held on August 25 and 26. 【8】Attendance is required for everyone assigned to the drop-off area.\n\n【9】New signs showing the updated hours will be put up at the entrance next week. — [4] —",
      "bodyJp": "Jackson County Recycling Center\n\n宛先: 全職員\n差出人: Ruth Isaacs、業務部長\n日付: 8月4日\n件名: 持ち込み場所の変更について\n\n【1】9月1日 (月) から、一般の持ち込み場所は平日、午後6時ではなく午後4時に閉まります。【2】この1年間、夕方にここを利用する住民はほとんどいませんでした。― [1] ― 【3】土曜日の営業時間は午前8時から午後2時のまま変わりません。\n\n【4】閉める時刻が早まることで、仕分け班はその日の資源を夕方までに片づけられるようになります。【5】このため、現在午後2時から10時までの午後の勤務は、始まりも終わりも2時間早くなります。― [2] ― 都合が悪くなる人は、上司に相談してください。\n\n【6】また、持ち込み場所で、ノートパソコンやプリンターなどの古い電子機器の受け付けも始めます。― [3] ― 【7】これらの品物の扱い方の研修を、8月25日と26日に行います。【8】持ち込み場所の担当者は全員、出席しなければなりません。\n\n【9】新しい時間を書いた看板を、来週、入口に設置します。― [4] ―",
      "gloss": [
        {
          "w": "drop-off area",
          "m": "(資源ごみなどの)持ち込み場所"
        },
        {
          "w": "instead of ~",
          "m": "~ではなく、~の代わりに"
        },
        {
          "w": "remain",
          "m": "~のままである"
        },
        {
          "w": "sorting",
          "m": "仕分け、分別"
        },
        {
          "w": "shift",
          "m": "勤務時間、シフト"
        },
        {
          "w": "supervisor",
          "m": "上司、監督者"
        },
        {
          "w": "attendance",
          "m": "出席"
        },
        {
          "w": "be assigned to ~",
          "m": "~に配属される、~の担当になる"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "持ち込み場所はなぜ早く閉まるのか。",
          "correct": "【1】で閉める時刻を午後6時から午後4時に早めると伝え、すぐ後の【2】で Over the past year, very few residents have used it in the late afternoon.「この1年間、夕方にここを利用する住民はほとんどいなかった」と理由を述べている。it は前の文の the public drop-off area を指す。選択肢では in the late afternoon を late in the day、very few residents を Few people と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "仕分け班にはもっと人手が要る。",
              "why": "【4】の仕分け班は、早く閉めた結果、夕方までに作業を終えられるという話。人手が足りないとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "新しい看板を取り付けている。",
              "why": "【9】の看板は、新しい時間を知らせるために置くもの。早く閉める理由ではなく、その結果である。"
            },
            {
              "label": "C",
              "jp": "夕方遅くに利用する人が少ない。"
            },
            {
              "label": "D",
              "jp": "電子機器をそこで受け付ける。",
              "why": "【6】の電子機器の受け付けは、同じメモに書かれた別の変更。閉める時刻とは関係がない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "9月1日から、午後の勤務は何時に終わるか。",
          "correct": "【5】に the afternoon shift, which currently runs from 2:00 to 10:00 P.M., will start and end two hours earlier「現在午後2時から10時までの午後の勤務は、始まりも終わりも2時間早くなる」とある。終わりの時刻は10時から2時間早まるので、午後8時になる。始まりは正午になる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午後4時に",
              "why": "【1】の午後4時は、持ち込み場所の新しい閉まる時刻。勤務の終わりの時刻ではない。"
            },
            {
              "label": "B",
              "jp": "午後6時に",
              "why": "【1】の午後6時は、持ち込み場所の今の閉まる時刻。"
            },
            {
              "label": "C",
              "jp": "午後8時に"
            },
            {
              "label": "D",
              "jp": "午後10時に",
              "why": "午後10時は今の勤務の終わりの時刻。2時間早まることを当てはめていない。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "研修について何が示されているか。",
          "correct": "【7】で電子機器の扱い方の研修を8月25日と26日に行うと伝え、【8】で Attendance is required for everyone assigned to the drop-off area.「持ち込み場所の担当者は全員、出席しなければならない」としている。出席が義務なのは持ち込み場所の担当者で、全職員ではない。選択肢ではこれを Some employees must attend it と表している。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一部の従業員は出席しなければならない。"
            },
            {
              "label": "B",
              "jp": "土曜日に行われる。",
              "why": "【3】の土曜日は、持ち込み場所の営業時間の話。研修の曜日は書かれていない。"
            },
            {
              "label": "C",
              "jp": "地域の住民も参加できる。",
              "why": "研修は持ち込み場所を担当する職員向け。住民が参加できるとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "入口で行われる。",
              "why": "【9】の入口は、新しい看板を設置する場所。研修の会場ではない。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "[1]、[2]、[3]、[4] のうち、次の文が入るのに最もふさわしいのはどこか。「住民は1回の持ち込みにつき、そうした品物を5点まで持ってくることができる。」",
          "correct": "入れる文の such items「そうした品物」が何を指すかが手がかり。指すものが直前に必要である。【6】に old electronics, such as laptops and printers「ノートパソコンやプリンターなどの古い電子機器」を受け付け始めるとあるので、この直後の [3] に置けば、such items がこの電子機器を指し、「1回につき5点まで」という受け付けの条件としてつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前は、夕方の利用者が少ないという話。such items が指す品物がまだ出てきていない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2] の前は職員の勤務時間の話で、品物が出てこない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] の前は看板の話。電子機器の話から離れているので、such items が何を指すか分からない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Jolly Paws Pet Supply\nTell us about your visit! 【1】Our store manager reads every card on Monday mornings.\n\nName: Megan Jarvis\nDate: May 12\nStore: Westside Mall\n\n【2】I have bought food for my two cats here since the store opened, and the staff have always been helpful. 【3】Last Saturday, however, the brand I usually buy was not on the shelf. 【4】An employee named Tom checked the storage room and found two bags for me, which I appreciated. 【5】He also told me that the store will stop carrying the brand at the end of this month. 【6】That is disappointing, as my older cat has a sensitive stomach and will not eat most other foods. 【7】Could you order it specially for me? 【8】I would be happy to pay in advance and pick it up. My number is 414-555-0193.",
      "bodyJp": "Jolly Paws Pet Supply\nご来店の感想をお聞かせください! 【1】店長が毎週月曜日の朝、すべてのカードを読んでいます。\n\nお名前: Megan Jarvis\n日付: 5月12日\n店舗: Westside Mall\n\n【2】開店以来ずっと、うちの猫2匹のえさをこちらで買っていて、スタッフの方はいつも親切です。【3】ところが先週の土曜日、いつも買っている銘柄が棚にありませんでした。【4】Tom という店員さんが倉庫を見て2袋見つけてくれたので、ありがたかったです。【5】Tom さんはまた、今月末でお店がその銘柄の取り扱いをやめると教えてくれました。【6】うちの年上の猫は胃腸が弱く、ほかのえさはほとんど食べないので、がっかりしています。【7】私のために特別に取り寄せていただけないでしょうか。【8】喜んで前払いして、受け取りに伺います。電話番号は 414-555-0193 です。",
      "gloss": [
        {
          "w": "comment card",
          "m": "ご意見カード、アンケート用紙"
        },
        {
          "w": "brand",
          "m": "銘柄、ブランド"
        },
        {
          "w": "storage room",
          "m": "倉庫、保管室"
        },
        {
          "w": "carry",
          "m": "(店が商品を)扱う、置いている"
        },
        {
          "w": "disappointing",
          "m": "がっかりさせる、残念な"
        },
        {
          "w": "sensitive stomach",
          "m": "弱い胃腸"
        },
        {
          "w": "order ~ specially",
          "m": "~を特別に取り寄せる"
        },
        {
          "w": "in advance",
          "m": "前もって、事前に"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "Jarvis さんは誰だと考えられるか。",
          "correct": "カードには書き手が2人いる。見出しと【1】は店が印刷した言葉で、お名前の欄から下が Jarvis さんの書いた言葉である。その【2】に I have bought food for my two cats here since the store opened「開店以来ずっと、猫2匹のえさをここで買っている」とある。長く同じ店で買い続けている客なので、選択肢では A regular customer「常連客」と表している。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "店長",
              "why": "store manager は【1】の印刷された部分に、カードを読む人として出てくる。カードを書いた Jarvis さんのことではない。"
            },
            {
              "label": "B",
              "jp": "常連客"
            },
            {
              "label": "C",
              "jp": "ペットフードの業者",
              "why": "【3】【5】で銘柄 (brand) の話が出てくるのでえさの業者を連想しやすいが、Jarvis さんはえさを買う側である。"
            },
            {
              "label": "D",
              "jp": "倉庫の作業員",
              "why": "【4】で倉庫を見に行ったのは店員の Tom さん。Jarvis さんではない。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "Tom は Jarvis さんのために何をしたか。",
          "correct": "【4】に An employee named Tom checked the storage room and found two bags for me「Tom という店員が倉庫を見て、2袋見つけてくれた」とある。選択肢では storage room を a back room「奥の部屋」、two bags を an item と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "奥の部屋で品物を見つけた。"
            },
            {
              "label": "B",
              "jp": "特別注文をした。",
              "why": "【7】の特別な取り寄せは、Jarvis さんがこのカードで店に頼んでいること。Tom さんがすでにしたことではない。"
            },
            {
              "label": "C",
              "jp": "値引きをした。",
              "why": "値引きの話は本文に出てこない。"
            },
            {
              "label": "D",
              "jp": "彼女の家に電話をかけた。",
              "why": "【8】の電話番号は、Jarvis さんが連絡先として自分で書いたもの。電話をもらったわけではない。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "Jarvis さんは店に何をするよう頼んでいるか。",
          "correct": "【7】に Could you order it specially for me?「私のために特別にそれを取り寄せてもらえないか」とある。it は【3】の the brand I usually buy「いつも買っている銘柄」、つまり【2】で話している猫のえさのことである。取り扱いをやめるその猫のえさを、自分のために手に入れてほしいと頼んでいる。選択肢では order it specially を Get a certain cat food と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "注文品を家に配達すること",
              "why": "【8】に pick it up とあり、自分で受け取りに行くと言っている。配達は頼んでいない。"
            },
            {
              "label": "B",
              "jp": "最近の買い物を返金すること",
              "why": "返金の話は出てこない。【8】ではむしろ前払いすると言っている。"
            },
            {
              "label": "C",
              "jp": "いくつもの銘柄を売り続けること",
              "why": "頼んでいるのは自分の猫の1つの銘柄を取り寄せることで、いくつもの銘柄を置き続けてほしいとは言っていない。"
            },
            {
              "label": "D",
              "jp": "ある猫のえさを手に入れること"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "ご意見カードについて何が示唆されているか。",
          "correct": "カードの上の、店が印刷した部分の【1】に Our store manager reads every card on Monday mornings.「店長が毎週月曜日の朝、すべてのカードを読んでいる」とある。月曜日の朝ごとに読むということは、週に1回目を通しているということになる。選択肢では reads を reviewed「目を通す」、on Monday mornings を once a week と言い換えている。手書きの部分だけを読むと答えが見つからない問題。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "週に1回、目を通される。"
            },
            {
              "label": "B",
              "jp": "土曜日に集められる。",
              "why": "【3】の土曜日は、Jarvis さんが店に行った日。カードを集める日ではない。"
            },
            {
              "label": "C",
              "jp": "従業員が記入する。",
              "why": "カードを書いているのは客の Jarvis さん。従業員の Tom さんは、カードの中で話題にされているだけ。"
            },
            {
              "label": "D",
              "jp": "客に郵送される。",
              "why": "郵送の話は出てこない。客は店でカードに記入している。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Indigo Gallery Shop\nProduct Information\n\nItem: Harbor at Dawn (limited-edition print)\nArtist: Leah Jaffe\nSize: 20 x 28 inches\n【1】Edition: 200 prints, each signed and numbered by the artist\n【2】Price: $180 unframed / $260 framed\n\nABOUT THE WORK\n【3】Harbor at Dawn is based on an oil painting that Ms. Jaffe completed during a stay in Halifax last year. 【4】The original was shown in our main hall from January to March and was then purchased by a private collector. 【5】These prints were made from high-resolution photographs of the painting, so their colors closely match the original.\n\nCARE\n【6】Keep the print out of direct sunlight, which can cause the colors to fade. If it is framed, clean the glass with a dry cloth only.\n\nSHIPPING\n【7】Unframed prints are shipped in a sturdy tube within three business days. 【8】Framed prints take an additional week, because each frame is made to order. 【9】Gallery members receive free shipping on all shop orders.",
      "bodyJp": "Indigo Gallery ショップ\n商品情報\n\n品名: Harbor at Dawn (限定版の版画)\n作家: Leah Jaffe\n大きさ: 20 x 28 インチ\n【1】版数: 200枚、すべてに作家の署名と通し番号入り\n【2】価格: 額なし180ドル / 額つき260ドル\n\n作品について\n【3】Harbor at Dawn は、Jaffe さんが昨年 Halifax に滞在していたときに仕上げた油絵をもとにしています。【4】原画は1月から3月まで当館の大広間で展示され、その後、個人の収集家が購入しました。【5】この版画は絵を写した高解像度の写真から作られているため、色が原画とよく合っています。\n\nお手入れ\n【6】色があせる原因になるので、版画は直射日光の当たらない所に置いてください。額に入れている場合、ガラスは乾いた布だけで拭いてください。\n\n発送\n【7】額なしの版画は、丈夫な筒に入れて3営業日以内に発送します。【8】額つきの版画は、額を一つずつ注文を受けてから作るため、さらに1週間かかります。【9】ギャラリーの会員の方は、ショップでのご注文がすべて送料無料になります。",
      "gloss": [
        {
          "w": "limited-edition print",
          "m": "限定版の版画"
        },
        {
          "w": "edition",
          "m": "(版画などの)刷った総数、版"
        },
        {
          "w": "unframed / framed",
          "m": "額なしの / 額に入った"
        },
        {
          "w": "private collector",
          "m": "個人の収集家"
        },
        {
          "w": "high-resolution",
          "m": "高解像度の"
        },
        {
          "w": "fade",
          "m": "(色が)あせる"
        },
        {
          "w": "sturdy",
          "m": "丈夫な"
        },
        {
          "w": "made to order",
          "m": "注文を受けてから作る、受注生産の"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "原画について何が示されているか。",
          "correct": "【4】に The original was shown in our main hall from January to March and was then purchased by a private collector.「原画は1月から3月まで大広間で展示され、その後、個人の収集家が購入した」とある。今は個人の持ち物になっているということなので、選択肢では purchased by a private collector を privately owned「個人が所有している」と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "2つの大きさで売られている。",
              "why": "【2】で2種類あるのは額なしと額つきで、大きさはどちらも 20 x 28 インチ。しかもそれは版画の話で、原画ではない。"
            },
            {
              "label": "B",
              "jp": "今は個人が所有している。"
            },
            {
              "label": "C",
              "jp": "ギャラリーで描かれた。",
              "why": "【3】によると、描いたのは Halifax に滞在していたとき。ギャラリーは展示した場所である。"
            },
            {
              "label": "D",
              "jp": "大広間に展示されている。",
              "why": "【4】で大広間に飾られていたのは1月から3月までの過去のこと。今は収集家のもとにある。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "額つきの版画は額なしのものよりいくら高いか。",
          "correct": "【2】に Price: $180 unframed / $260 framed とあり、額なしが180ドル、額つきが260ドルである。差を求めると 260 - 180 = 80 で、額つきは80ドル高い。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "80ドル"
            },
            {
              "label": "B",
              "jp": "180ドル",
              "why": "額なしの値段そのもの。差を計算していない。"
            },
            {
              "label": "C",
              "jp": "200ドル",
              "why": "【1】の200は版画の枚数で、金額ではない。数字だけを拾うと選んでしまう。"
            },
            {
              "label": "D",
              "jp": "260ドル",
              "why": "額つきの値段そのもの。差を計算していない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "額つきの版画の発送に時間がかかるのはなぜか。",
          "correct": "【8】に Framed prints take an additional week, because each frame is made to order.「額つきの版画は、額を一つずつ注文を受けてから作るので、さらに1週間かかる」とある。理由は because のあとにある。each frame is made to order を、選択肢では Their frames are made individually「額が個別に作られる」と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "特別な梱包用の筒が要る。",
              "why": "【7】の筒で送るのは額なしの版画のほう。"
            },
            {
              "label": "B",
              "jp": "作家の署名が必要である。",
              "why": "【1】のとおり署名はすべての版画に入っているので、額つきだけが遅れる理由にはならない。"
            },
            {
              "label": "C",
              "jp": "額が一つずつ作られる。"
            },
            {
              "label": "D",
              "jp": "Halifax から発送される。",
              "why": "【3】の Halifax は、原画を描いた場所。発送元ではない。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "版画について何が示唆されているか。",
          "correct": "【1】に Edition: 200 prints, each signed and numbered by the artist「版数は200枚、すべてに作家の署名と通し番号入り」とあり、商品名にも limited-edition print「限定版の版画」とある。刷る枚数が200枚と決まっていて番号まで振ってあるので、売られる数は決まっている。選択肢ではこれを Only a fixed number will be sold と表している。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Jaffe さんが撮った写真の複製である。",
              "why": "【5】の写真は、油絵を写したもの。版画は Jaffe さんの写真作品ではなく、絵の複製である。"
            },
            {
              "label": "B",
              "jp": "水で拭くべきである。",
              "why": "【6】では、ガラスは乾いた布だけで拭くように書かれている。本文と逆。"
            },
            {
              "label": "C",
              "jp": "すべての購入者に無料で発送される。",
              "why": "【9】で送料が無料になるのはギャラリーの会員だけ。"
            },
            {
              "label": "D",
              "jp": "決まった数だけ売られる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nInspire Language Academy\nSummer Evening and Weekend Courses\n\nWant to use a new language at work or on your next trip? 【1】Our summer courses are taught by experienced instructors in classes of no more than ten students.\n\n| Course | Level | Schedule | Fee |\n| Spanish Conversation | Beginner | Mon. and Wed., 6:00-8:00 P.M. | $320 |\n【2】| Business Japanese | Intermediate | Tue. and Thu., 6:30-8:30 P.M. | $380 |\n【3】| French for Travelers | Beginner | Sat., 10:00 A.M.-1:00 P.M. | $290 |\n| Korean Reading | Intermediate | Mon. and Wed., 7:00-9:00 P.M. | $340 |\n\n【4】All courses run for eight weeks, starting the week of June 9. 【5】Not sure which level is right for you? Take our free placement test online. 【6】Students who enroll in two courses receive 15 percent off the fee for the lower-priced course.\n\nRegister at www.inspirelanguage.com/summer.\n\n[DOCUMENT 2]\nTo: info@inspirelanguage.com\nFrom: Ahmed Islam <aislam@ilexengineering.com>\nDate: May 20\nSubject: Summer courses\n\nHello,\n\n【7】I would like to sign up for two of your summer courses. 【8】My company has just started a project with a firm in Osaka, so I need to improve my Japanese for meetings. 【9】I have studied Japanese on my own for about a year, but I am not sure whether my level is high enough for your business course. 【10】I would also like to take the Saturday course, as I will be visiting our office in Lyon in September.\n\n【11】Could you tell me the total amount I will need to pay? 【12】I would also like to know whether the fee can be paid in two parts.\n\nThank you,\nAhmed Islam",
      "bodyJp": "[文書1]\nInspire Language Academy\n夏の夜間・週末講座\n\n仕事や次の旅行で新しい言葉を使ってみませんか。【1】当校の夏期講座は、経験豊かな講師が、1クラス10人以下の少人数で教えます。\n\n| 講座 | レベル | 日程 | 受講料 |\n| スペイン語会話 | 初級 | 月・水 午後6時-8時 | 320ドル |\n| 【2】ビジネス日本語 | 中級 | 火・木 午後6時30分-8時30分 | 380ドル |\n| 【3】旅行者のためのフランス語 | 初級 | 土 午前10時-午後1時 | 290ドル |\n| 韓国語読解 | 中級 | 月・水 午後7時-9時 | 340ドル |\n\n【4】どの講座も8週間で、6月9日の週に始まります。【5】自分に合うレベルが分からない方は、オンラインの無料レベル分けテストをお受けください。【6】2つの講座に申し込まれた方は、受講料の安いほうの講座が15パーセント引きになります。\n\nお申し込みは www.inspirelanguage.com/summer から。\n\n[文書2]\n宛先: info@inspirelanguage.com\n差出人: Ahmed Islam <aislam@ilexengineering.com>\n日付: 5月20日\n件名: 夏期講座\n\nこんにちは。\n\n【7】夏期講座を2つ申し込みたいと思っています。【8】私の会社が大阪の会社とのプロジェクトを始めたばかりなので、会議のために日本語を上達させる必要があります。【9】日本語は独学で1年ほど勉強してきましたが、そちらのビジネスの講座に足りるレベルかどうか分かりません。【10】また、9月に Lyon の事務所を訪ねる予定なので、土曜日の講座も受けたいと思います。\n\n【11】支払う合計金額を教えていただけますか。【12】また、受講料を2回に分けて支払えるかどうかも知りたいです。\n\nよろしくお願いします。\nAhmed Islam",
      "gloss": [
        {
          "w": "instructor",
          "m": "講師"
        },
        {
          "w": "no more than ~",
          "m": "~以下、多くても~"
        },
        {
          "w": "intermediate",
          "m": "中級の"
        },
        {
          "w": "placement test",
          "m": "クラス分けテスト、レベル分けテスト"
        },
        {
          "w": "enroll in ~",
          "m": "~に申し込む、登録する",
          "star": "★ sign up for ~ / register for ~ も同じ意味"
        },
        {
          "w": "lower-priced",
          "m": "値段が安いほうの"
        },
        {
          "w": "on one's own",
          "m": "独力で、自分で"
        },
        {
          "w": "in two parts",
          "m": "2回に分けて",
          "star": "★ in installments「分割で」"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "講座について何が示されているか。",
          "correct": "文書1の広告の【1】に、講座は classes of no more than ten students「1クラス10人以下」で教えるとある。10人までという少人数のクラスなので、選択肢では taught in small groups と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "すべて初心者向けである。",
              "why": "表の中には【2】のビジネス日本語のように Intermediate「中級」の講座が2つある。"
            },
            {
              "label": "B",
              "jp": "週に3回ある。",
              "why": "表の日程は週2回か、土曜日の週1回だけ。週3回の講座は無い。"
            },
            {
              "label": "C",
              "jp": "少人数のグループで教えられる。"
            },
            {
              "label": "D",
              "jp": "始まる月がそれぞれ違う。",
              "why": "【4】に All courses run for eight weeks, starting the week of June 9 とあり、どれも同じ週に始まる。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "Islam さんはなぜメールを書いたのか。",
          "correct": "文書2のメールの最初の文【7】に I would like to sign up for two of your summer courses.「夏期講座を2つ申し込みたい」とある。用件は最初に書かれていることが多い。選択肢では sign up for を enroll in に、two of your summer courses を some courses に言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "商談の予定を立てるため",
              "why": "【8】の大阪の会社との会議は、日本語を学びたい理由として出てくるだけ。メールで会議の予定を組んでいるわけではない。"
            },
            {
              "label": "B",
              "jp": "Lyon への出張を計画するため",
              "why": "【10】の Lyon の事務所訪問は、フランス語の講座を取りたい理由。出張の手配をしているのではない。"
            },
            {
              "label": "C",
              "jp": "講座に申し込むため"
            },
            {
              "label": "D",
              "jp": "講師の仕事に応募するため",
              "why": "文書1の【1】に experienced instructors とあるが、Islam さんは習う側である。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Islam さんは合計でいくら支払うと考えられるか。",
          "correct": "2つの文書を組み合わせ、計算もする問題。文書2の【9】の「ビジネスの講座」は文書1の【2】の Business Japanese で380ドル、【10】の「土曜日の講座」は【3】の French for Travelers で290ドルである。文書1の【6】によると、2つ申し込むと安いほうの講座が15パーセント引きになる。安いのは290ドルのフランス語なので、290 x 0.85 = 246.50ドル。合計は 380 + 246.50 = 626.50ドルになる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "613.00ドル",
              "why": "15パーセント引きを高いほうの380ドルにかけた額 (323 + 290)。【6】の the lower-priced course「安いほうの講座」を読み落としている。"
            },
            {
              "label": "B",
              "jp": "626.50ドル"
            },
            {
              "label": "C",
              "jp": "670.00ドル",
              "why": "380 + 290 の割引前の合計。【6】の2講座割引を見落としている。"
            },
            {
              "label": "D",
              "jp": "720.00ドル",
              "why": "ビジネス日本語380ドルに、同じ中級の韓国語読解340ドルを足した額。「土曜日の講座」を取り違えている。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Islam さんについて何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【9】で Islam さんは、独学の自分の日本語が I am not sure whether my level is high enough for your business course「ビジネスの講座に足りるレベルか分からない」と書いている。一方、文書1の【5】には Not sure which level is right for you? Take our free placement test online.「レベルが分からない方は、オンラインの無料レベル分けテストを」とある。Islam さんはまさにこの「レベルが分からない人」に当たるので、オンラインのテストを受ける可能性がある。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "最近、大阪を訪れた。",
              "why": "【8】の大阪は、取引先の会社がある場所。行ったとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "以前にフランス語の講座を受けたことがある。",
              "why": "【10】では、これから土曜日のフランス語の講座を受けたいと言っているだけ。以前の受講については書かれていない。"
            },
            {
              "label": "C",
              "jp": "韓国語読解を受ける予定である。",
              "why": "取りたいのはビジネス日本語と土曜日のフランス語。韓国語読解は、同じ中級なので取り違えを誘う選択肢。"
            },
            {
              "label": "D",
              "jp": "オンラインのテストを受けるかもしれない。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Islam さんは何について尋ねているか。",
          "correct": "文書2の最後の【12】に I would also like to know whether the fee can be paid in two parts.「受講料を2回に分けて支払えるかどうかも知りたい」とある。2回に分けて払うことを、選択肢では Paying the fee in installments「受講料を分割で払うこと」と言い換えている。【11】では合計金額も尋ねているが、それは選択肢に無い。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "授業の時間を変えること",
              "why": "メールでは授業の時間について何も尋ねていない。"
            },
            {
              "label": "B",
              "jp": "前もって講師と会うこと",
              "why": "講師と会う話は出てこない。"
            },
            {
              "label": "C",
              "jp": "講座の返金を受けること",
              "why": "返金ではなく、支払いの方法を尋ねている。fee「料金」という語から連想させる誤り。"
            },
            {
              "label": "D",
              "jp": "受講料を分割で払うこと"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nLeak Adjustment Program\n\nhttps://www.inlandvalleywater.org/leaks\nHome | Billing | Leak Help | Contact Us\n\n【1】A hidden leak can cause a sudden rise in your water bill. If you have had a leak repaired, you may be eligible for a credit on your account.\n\nHOW THE CREDIT IS CALCULATED\n【2】We compare your high bill with your average bill for the same month over the previous two years. 【3】You will receive a credit for half of the difference, up to a maximum of $150.\n\nHOW TO APPLY\n【4】- Submit the online form within 60 days of the date of the high bill.\n【5】- Include a receipt from a licensed plumber showing that the leak was repaired.\n【6】- Each account may receive only one credit in any three-year period.\n\n【7】Not sure whether you have a leak? Our staff can inspect your home for free. 【8】Inspections are available on weekdays between 9:00 A.M. and 3:00 P.M.\n\n[DOCUMENT 2]\nInland Valley Water District: Customer Reviews\n\nReviewer: Grace Jeon\nPosted: November 20\nRating: 4 out of 5 stars\n\n【9】My September bill was $310, although my bill for that month is usually about $90. 【10】I called the district on a Saturday morning, and an inspector came to my house on the first day one was available. 【11】He found a leak under the kitchen floor, and my plumber repaired it that afternoon. 【12】I applied for the credit the following week, and it appeared on my October bill. 【13】The inspector explained everything clearly, and the whole process was simple. 【14】My only complaint is that the online form kept logging me out, so I finally gave my information over the phone.",
      "bodyJp": "[文書1]\n水漏れ調整制度\n\nhttps://www.inlandvalleywater.org/leaks\nホーム | 料金 | 水漏れのご相談 | お問い合わせ\n\n【1】見えない所の水漏れで、水道料金が急に上がることがあります。水漏れを修理された方は、お客様の口座への払い戻しの対象になる場合があります。\n\n払い戻し額の計算方法\n【2】高くなった請求額を、過去2年間の同じ月の平均請求額と比べます。【3】その差額の半分を、最大150ドルまで払い戻します。\n\n申し込み方法\n【4】- 高額の請求の日付から60日以内に、オンラインのフォームを提出してください。\n【5】- 水漏れが修理されたことを示す、免許を持つ配管業者の領収書を添えてください。\n【6】- 払い戻しは、1つの口座につき3年間に1回までです。\n\n【7】水漏れがあるかどうか分かりませんか。当局の職員がご自宅を無料で点検します。【8】点検は平日の午前9時から午後3時までご利用いただけます。\n\n[文書2]\nInland Valley 水道局: お客様のレビュー\n\n投稿者: Grace Jeon\n投稿日: 11月20日\n評価: 5つ星のうち4つ\n\n【9】9月の請求は310ドルでしたが、いつもその月の請求は90ドルくらいです。【10】土曜日の朝に水道局に電話したところ、点検の人が来られる最初の日に家に来てくれました。【11】点検の人が台所の床下に水漏れを見つけ、その日の午後に配管業者が直してくれました。【12】次の週に払い戻しを申し込み、10月の請求に反映されました。【13】点検の人は何でも分かりやすく説明してくれて、手続き全体も簡単でした。【14】一つだけ不満なのは、オンラインのフォームが何度もログアウトしてしまうことで、結局、電話で情報を伝えました。",
      "gloss": [
        {
          "w": "leak",
          "m": "水漏れ"
        },
        {
          "w": "credit",
          "m": "(口座への)払い戻し、差し引き額"
        },
        {
          "w": "be eligible for ~",
          "m": "~の対象となる"
        },
        {
          "w": "average",
          "m": "平均の"
        },
        {
          "w": "licensed plumber",
          "m": "免許を持つ配管業者"
        },
        {
          "w": "receipt",
          "m": "領収書"
        },
        {
          "w": "inspect",
          "m": "~を点検する"
        },
        {
          "w": "log ~ out",
          "m": "~をログアウトさせる"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "水漏れの払い戻しについて何が示されているか。",
          "correct": "文書1の申し込み方法の【6】に Each account may receive only one credit in any three-year period.「払い戻しは1つの口座につき3年間に1回まで」とある。3年に1回しか受けられないので、毎年は受け取れない。選択肢ではこれを Customers cannot receive it every year と表している。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "修理代の全額をまかなう。",
              "why": "【3】のとおり、払い戻しは請求額の差の半分で、上限150ドル。修理代とも関係がなく、全額でもない。"
            },
            {
              "label": "B",
              "jp": "当局の職員による点検が必要である。",
              "why": "【7】の無料点検は、水漏れか分からない人が希望すれば受けられるもの。条件として求められているのは【5】の配管業者の領収書である。"
            },
            {
              "label": "C",
              "jp": "申し込まなくても受けられる。",
              "why": "【4】のとおり、オンラインのフォームで申し込む必要がある。"
            },
            {
              "label": "D",
              "jp": "毎年受け取れるわけではない。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Jeon さんの払い戻しはいくらだったと考えられるか。",
          "correct": "2つの文書を組み合わせ、計算もする問題。文書2の【9】によると、9月の請求は310ドルで、いつもの9月は約90ドル。差は 310 - 90 = 220ドルである。文書1の【3】によると、払い戻しは差額の半分で最大150ドルなので、220 ÷ 2 = 110ドル。上限の150ドルより少ないので、110ドルがそのまま払い戻される。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "90ドル",
              "why": "【9】のいつもの請求額そのもの。"
            },
            {
              "label": "B",
              "jp": "110ドル"
            },
            {
              "label": "C",
              "jp": "150ドル",
              "why": "【3】の上限額をそのまま答えた誤り。今回は差額の半分が上限に届かない。"
            },
            {
              "label": "D",
              "jp": "220ドル",
              "why": "差額を出したところで止まり、【3】の half of the difference「差額の半分」を当てはめていない。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "点検の人は何曜日に Jeon さんの家に来たと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【10】によると、Jeon さんは土曜日の朝に電話し、点検の人は on the first day one was available「来られる最初の日」に来た。文書1の【8】には Inspections are available on weekdays「点検は平日のみ」とある。土曜日の後、土曜と日曜を除いた最初の平日は月曜日である。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "土曜日に",
              "why": "電話した日。【8】の「点検は平日だけ」を読み落とすと、その日のうちに来たと考えてしまう。"
            },
            {
              "label": "B",
              "jp": "日曜日に",
              "why": "電話の翌日だが、日曜日は平日ではないので点検は無い。"
            },
            {
              "label": "C",
              "jp": "月曜日に"
            },
            {
              "label": "D",
              "jp": "火曜日に",
              "why": "「最初の日」なので、月曜日を飛ばす理由が無い。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Jeon さんについて何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【6】によると、払い戻しは1つの口座につき3年間に1回まで。文書2の【12】で Jeon さんは、申し込んだ払い戻しが10月の請求に反映された、つまり実際に受け取れたと書いている。受け取れたということは、この3年間には払い戻しを受けていなかったことになる。選択肢ではこれを had not received a leak credit recently と表している。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "最近、水漏れの払い戻しを受けていなかった。"
            },
            {
              "label": "B",
              "jp": "請求から60日を過ぎて申し込んだ。",
              "why": "【12】で申し込んだのは修理の次の週で、9月の請求から60日以内に収まる。60日を過ぎていれば、払い戻しは受けられなかったはず。"
            },
            {
              "label": "C",
              "jp": "水道局の事務所に直接行った。",
              "why": "【14】のとおり、最後は電話で情報を伝えている。事務所には行っていない。"
            },
            {
              "label": "D",
              "jp": "水漏れを自分で直した。",
              "why": "【11】に my plumber repaired it とあり、直したのは配管業者。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "レビューによると、Jeon さんはどのようにして申し込みを終えたか。",
          "correct": "文書2の最後の【14】に the online form kept logging me out, so I finally gave my information over the phone「オンラインのフォームが何度もログアウトしたので、結局、電話で情報を伝えた」とある。over the phone を、選択肢では By calling on the telephone と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Webサイトを使って",
              "why": "オンラインのフォームは使おうとしたが、ログアウトが続いて途中であきらめた方法。finally「結局」のあとの部分が答えになる。"
            },
            {
              "label": "B",
              "jp": "電話をかけて"
            },
            {
              "label": "C",
              "jp": "手紙を送って",
              "why": "手紙の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "事務所に行って",
              "why": "事務所に行った話は出てこない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nIvory Hotel Reopens with a New Look\n\nPHILADELPHIA (March 3)—【1】The Ivory Hotel on Chestnut Street reopened yesterday after a fourteen-month renovation. 【2】To make its guest rooms larger, the hotel reduced their number from 120 to 96. 【3】Each room now has a work desk and a view of the river or the city.\n\n【4】The second floor has been turned into a conference area with three meeting rooms. 【5】The Rose Room seats 20 people, the Lily Room seats 40, and the Grand Ballroom seats 80. 【6】A rooftop restaurant is scheduled to open in June.\n\n\"【7】Business travelers make up most of our guests, so we designed the hotel around their needs,\" said general manager Victor Iglesias. 【8】To celebrate the reopening, the hotel is offering 20 percent off stays in May for reservations made by April 30.\n\n[DOCUMENT 2]\nTo: events@ivoryhotel.com\nFrom: Hannah Janssen <hjanssen@irisinsurance.com>\nDate: April 22\nSubject: Reservation for May 14-16\n\nHello,\n\n【9】I would like to reserve rooms and a meeting space for our regional sales training. 【10】Ten employees from our branch offices will need rooms for the nights of May 14 and 15. 【11】The training itself will take place on May 15 from 9:00 A.M. to 4:00 P.M., and 35 people will attend. 【12】Please reserve the smallest room that can hold our group, with a projector and lunch for everyone.\n\n【13】I will be the contact person for this event, so please send the confirmation and the invoice to me.\n\nBest regards,\nHannah Janssen\nIris Insurance\n\n[DOCUMENT 3]\nIvory Hotel: Guest Reviews\n\nReviewer: Marcus Ivey\nStayed: May 14-16\nRating: 4 out of 5 stars\n\n【14】I stayed here with coworkers for a training session. 【15】My room was quiet and spacious, and the desk was perfect for preparing my presentation. 【16】The meeting room was another story. 【17】Eight people from our head office joined us on the morning of the training, so some of us had to stand at the back. 【18】The staff quickly brought in extra chairs, but next time our company should book a bigger room. 【19】The rooftop restaurant had not opened yet, which was a shame, but the lobby café was excellent.",
      "bodyJp": "[文書1]\nIvory Hotel、装いも新たに営業再開\n\nフィラデルフィア (3月3日)――【1】Chestnut Street の Ivory Hotel が、14か月の改装を終えて昨日営業を再開した。【2】客室を広くするため、ホテルは部屋の数を120から96に減らした。【3】どの部屋にも今では仕事机があり、川か街の景色が見える。\n\n【4】2階は、3つの会議室を持つ会議フロアに変えられた。【5】Rose Room は20人、Lily Room は40人、Grand Ballroom は80人が座れる。【6】屋上のレストランは6月に開く予定だ。\n\n【7】「お客様の大半は出張の方なので、その方々の必要に合わせてホテルを設計しました」と総支配人の Victor Iglesias 氏は話す。【8】再開を記念して、ホテルは4月30日までに予約した5月の宿泊を20パーセント引きにしている。\n\n[文書2]\n宛先: events@ivoryhotel.com\n差出人: Hannah Janssen <hjanssen@irisinsurance.com>\n日付: 4月22日\n件名: 5月14日-16日の予約\n\nこんにちは。\n\n【9】当社の地域営業研修のために、客室と会議室を予約したいと思います。【10】支店の社員10人が、5月14日と15日の夜に部屋を必要とします。【11】研修そのものは5月15日の午前9時から午後4時まで行い、35人が出席します。【12】私たちの人数が入る一番小さい部屋を、プロジェクターと全員分の昼食つきで予約してください。\n\n【13】この催しの連絡窓口は私が務めますので、確認書と請求書は私宛てにお送りください。\n\nよろしくお願いいたします。\nHannah Janssen\nIris Insurance\n\n[文書3]\nIvory Hotel: 宿泊客のレビュー\n\n投稿者: Marcus Ivey\n宿泊: 5月14日-16日\n評価: 5つ星のうち4つ\n\n【14】研修のために同僚と泊まりました。【15】部屋は静かで広く、机はプレゼンの準備にぴったりでした。【16】会議室のほうは話が別です。【17】研修の朝に本社から8人が加わったので、私たちの何人かは後ろで立っていなければなりませんでした。【18】スタッフがすぐに椅子を追加で運んでくれましたが、次回、会社はもっと大きい部屋を予約すべきです。【19】屋上のレストランがまだ開いていなかったのは残念でしたが、ロビーのカフェはとてもよかったです。",
      "gloss": [
        {
          "w": "renovation",
          "m": "改装、改修"
        },
        {
          "w": "conference area",
          "m": "会議用のフロア"
        },
        {
          "w": "seat",
          "m": "(人数)を収容できる、~人分の席がある"
        },
        {
          "w": "rooftop",
          "m": "屋上の"
        },
        {
          "w": "general manager",
          "m": "総支配人"
        },
        {
          "w": "regional",
          "m": "地域の"
        },
        {
          "w": "contact person",
          "m": "連絡窓口、担当者"
        },
        {
          "w": "another story",
          "m": "別の話、事情が違う"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "Ivory Hotel について何が示されているか。",
          "correct": "文書1の記事の【2】に To make its guest rooms larger, the hotel reduced their number from 120 to 96.「客室を広くするため、部屋の数を120から96に減らした」とある。以前より客室が少なくなったということなので、選択肢では fewer guest rooms than before と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "2年間閉まっていた。",
              "why": "【1】のとおり改装は14か月で、2年ではない。"
            },
            {
              "label": "B",
              "jp": "2つめの建物を加えた。",
              "why": "【4】で会議用に変えたのは今ある建物の2階。新しい建物の話は無い。second という語から誘う選択肢。"
            },
            {
              "label": "C",
              "jp": "レストランは3月に開いた。",
              "why": "【6】の屋上のレストランは6月に開く予定。3月はホテルが再開した月である。文書3の【19】でも、5月の時点でまだ開いていなかったとある。"
            },
            {
              "label": "D",
              "jp": "以前より客室が少ない。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Janssen さんは誰だと考えられるか。",
          "correct": "文書2のメールで Janssen さんは、【9】で our regional sales training「当社の地域営業研修」のために客室と会議室を予約したいと書き、【13】で I will be the contact person for this event「この催しの連絡窓口は私」と述べている。署名も Iris Insurance という会社名である。会社の研修の手配をしている社員だと考えられる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Ivory Hotel の支配人",
              "why": "ホテルの総支配人は、文書1の【7】の Victor Iglesias さん。Janssen さんはホテルに予約を頼む側である。"
            },
            {
              "label": "B",
              "jp": "ホテルについて書いている記者",
              "why": "文書1の記事を書いた記者ではない。Janssen さんが書いたのは予約のメールである。"
            },
            {
              "label": "C",
              "jp": "ロビーのカフェの客",
              "why": "ロビーのカフェをほめているのは、文書3のレビューを書いた Ivey さん。"
            },
            {
              "label": "D",
              "jp": "会社の催しを手配している社員"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Janssen さんの予約について何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【8】によると、4月30日までに予約した5月の宿泊は20パーセント引きになる。文書2のメールは4月22日に送られており、【10】で泊まるのは5月14日と15日の夜である。4月30日より前の予約で、5月の宿泊なので、割引の条件に当てはまる。選択肢では20 percent off を a reduced rate「割引料金」と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "35室の予約だった。",
              "why": "【11】の35は研修に出る人数。部屋が要るのは【10】の10人分である。"
            },
            {
              "label": "B",
              "jp": "電話で予約した。",
              "why": "予約は文書2のメールでしている。"
            },
            {
              "label": "C",
              "jp": "割引料金の対象だった。"
            },
            {
              "label": "D",
              "jp": "4月の宿泊を含んでいた。",
              "why": "4月22日はメールを送った日。泊まるのは5月14日と15日の夜である。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Janssen さんはどの部屋を予約したと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【11】で研修には35人が出席するとあり、【12】で the smallest room that can hold our group「その人数が入る一番小さい部屋」を頼んでいる。文書1の【5】によると、Rose Room は20人、Lily Room は40人、Grand Ballroom は80人。35人が入る部屋のうち一番小さいのは Lily Room である。文書3の【17】で8人が加わって立つ人が出たのも、40人の部屋に43人が来たためと考えると合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Rose Room",
              "why": "20人しか座れないので、35人は入らない。"
            },
            {
              "label": "B",
              "jp": "Lily Room"
            },
            {
              "label": "C",
              "jp": "Grand Ballroom",
              "why": "35人は入るが、一番小さい部屋ではない。【12】の smallest を読み落としている。文書3の【18】の「もっと大きい部屋を」から、この部屋を次に取るべき部屋と考えることはできる。"
            },
            {
              "label": "D",
              "jp": "ロビーのカフェ",
              "why": "文書3の【19】に出てくるが、会議室ではない。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Ivey さんはどんな問題を挙げているか。",
          "correct": "文書3の【16】で The meeting room was another story.「会議室のほうは話が別だ」と切り出し、【17】で8人が加わって some of us had to stand at the back「何人かは後ろで立たなければならなかった」、【18】で next time our company should book a bigger room「次はもっと大きい部屋を予約すべき」と書いている。会議室がグループの人数に対して狭かったということなので、選択肢では A space was too small for his group と表している。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "部屋がうるさすぎた。",
              "why": "【15】に My room was quiet and spacious とあり、自分の部屋は静かで広かった。本文と逆。"
            },
            {
              "label": "B",
              "jp": "グループにとって場所が狭すぎた。"
            },
            {
              "label": "C",
              "jp": "ロビーのカフェが閉まっていた。",
              "why": "【19】で開いていなかったのは屋上のレストラン。ロビーのカフェは excellent とほめている。"
            },
            {
              "label": "D",
              "jp": "スタッフの対応が遅かった。",
              "why": "【18】に The staff quickly brought in extra chairs とあり、スタッフはすぐに動いている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nJourney Car Rental\nAttention Airport Branch Customers\n\n【1】The following policies take effect on June 1.\n\n【2】Late returns: Cars may be returned up to 59 minutes after the time shown on the rental agreement at no charge. 【3】Cars returned one hour or more after that time will be charged for an additional full day.\n\n【4】Fuel: Cars should be returned with a full tank. If the tank is not full, a charge of $6.50 per gallon will be added to your bill.\n\n【5】Toll roads: Charges for any toll roads used during your rental will appear on your invoice as a separate item.\n\n【6】Our free shuttle bus to the airport terminals now runs every 15 minutes, from 5:00 A.M. to midnight.\n\n[DOCUMENT 2]\nTo: Luis Jacobs\nFrom: Tara Jeffries\nDate: June 15\nSubject: FW: Invoice 30418\n\nLuis,\n\n【7】Please see Mr. Ibrahim's message below. 【8】He is right about the return time, so please correct his invoice and refund the difference to his card. 【9】Our records show that the tank was not full, though, so that charge should stay.\n\nTara\n\n---------- Forwarded message ----------\nFrom: Omar Ibrahim\nDate: June 14\nSubject: Invoice 30418\n\n【10】I rented a car from your airport branch from June 9 to June 12. 【11】My agreement listed a return time of 10:00 A.M., and I returned the car at 10:40 A.M. 【12】However, my invoice includes a charge for a fourth day. 【13】I also filled the tank just before I returned the car. 【14】Could you please review these charges?\n\nOmar Ibrahim\n\n[DOCUMENT 3]\nJourney Car Rental: Invoice 30418\n\nCustomer: Omar Ibrahim\nVehicle: Compact sedan\n【15】Pickup: June 9, 10:00 A.M.\nReturn: June 12, 10:40 A.M.\n\n| Item | Amount |\n【16】| Daily rate ($48.00 x 4 days) | $192.00 |\n【17】| Fuel (2 gallons) | $13.00 |\n【18】| Toll roads | $4.50 |\n【19】| Total charged to card | $209.50 |",
      "bodyJp": "[文書1]\nJourney Car Rental\n空港支店をご利用のお客様へ\n\n【1】6月1日から、以下の規定を実施します。\n\n【2】返却の遅れ: 車は、貸渡契約書に記載された時刻から59分後まで、追加料金なしで返却できます。【3】その時刻から1時間以上遅れて返却された車には、丸1日分の料金が追加されます。\n\n【4】燃料: 車は燃料を満タンにしてご返却ください。満タンでない場合は、1ガロンにつき6.50ドルの料金が請求額に加算されます。\n\n【5】有料道路: レンタル期間中に利用された有料道路の料金は、請求書に別の項目として記載されます。\n\n【6】空港ターミナルへの無料シャトルバスは、現在、午前5時から深夜0時まで15分ごとに運行しています。\n\n[文書2]\n宛先: Luis Jacobs\n差出人: Tara Jeffries\n日付: 6月15日\n件名: FW: 請求書 30418\n\nLuis へ\n\n【7】下の Ibrahim 様のメッセージを見てください。【8】返却時刻についてはお客様のおっしゃるとおりなので、請求書を直して、差額をお客様のカードに返金してください。【9】ただ、記録ではタンクが満タンではなかったので、その料金はそのままにしてください。\n\nTara\n\n---------- 転送されたメッセージ ----------\n差出人: Omar Ibrahim\n日付: 6月14日\n件名: 請求書 30418\n\n【10】6月9日から6月12日まで、空港支店で車を借りました。【11】契約書には返却時刻が午前10時と書かれていて、私は午前10時40分に車を返しました。【12】ところが、請求書には4日目の料金が含まれています。【13】また、返す直前にタンクを満タンにしました。【14】これらの料金を見直していただけますか。\n\nOmar Ibrahim\n\n[文書3]\nJourney Car Rental: 請求書 30418\n\nお客様: Omar Ibrahim\n車種: 小型セダン\n【15】貸出: 6月9日 午前10時\n返却: 6月12日 午前10時40分\n\n| 項目 | 金額 |\n| 【16】1日の料金 (48.00ドル x 4日) | 192.00ドル |\n| 【17】燃料 (2ガロン) | 13.00ドル |\n| 【18】有料道路 | 4.50ドル |\n| 【19】カードへの請求合計 | 209.50ドル |",
      "gloss": [
        {
          "w": "take effect",
          "m": "(規則などが)実施される、効力を持つ"
        },
        {
          "w": "rental agreement",
          "m": "貸渡契約書、レンタル契約"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "toll road",
          "m": "有料道路"
        },
        {
          "w": "separate item",
          "m": "別の項目"
        },
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "refund",
          "m": "~を返金する"
        },
        {
          "w": "FW (forward)",
          "m": "転送"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "お知らせの目的は何か。",
          "correct": "文書1のお知らせは、【1】の The following policies take effect on June 1.「6月1日から以下の規定を実施する」で始まり、【2】【3】の返却の遅れ、【4】の燃料、【5】の有料道路の決まりを1つずつ説明している。レンタルの規則が変わることを知らせる文書なので、選択肢では policies を rental rules と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "レンタルの規則の変更を知らせること"
            },
            {
              "label": "B",
              "jp": "燃料の割引を宣伝すること",
              "why": "【4】の燃料は、満タンで返さなかったときに取る料金の話。割引ではない。"
            },
            {
              "label": "C",
              "jp": "新しいシャトルの路線を紹介すること",
              "why": "【6】のシャトルバスは最後に本数が書かれているだけで、お知らせの中心ではない。新しい路線とも書かれていない。"
            },
            {
              "label": "D",
              "jp": "空港への行き方を説明すること",
              "why": "空港への行き方は説明されていない。shuttle bus to the airport terminals から連想させる誤り。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Jacobs さんは誰だと考えられるか。",
          "correct": "文書2のメールは、Jeffries さんが Jacobs さん宛てに送ったもの。【8】で please correct his invoice and refund the difference to his card「請求書を直して、差額をカードに返金して」と頼み、【9】で燃料の料金はそのままにするよう指示している。請求書を直したり返金したりする仕事を任されているので、請求の処理をする社員だと考えられる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "シャトルバスの運転手",
              "why": "シャトルバスは文書1の【6】に出てくるだけで、Jacobs さんとは関係がない。"
            },
            {
              "label": "B",
              "jp": "空港支店の客",
              "why": "客は、転送されたメールの下の部分を書いた Ibrahim さん。Jacobs さんは客の請求書を直すよう頼まれている側である。"
            },
            {
              "label": "C",
              "jp": "支店の支店長",
              "why": "指示を出しているのは Jeffries さんのほう。Jacobs さんは指示を受けて作業する立場で、支店長とは考えにくい。"
            },
            {
              "label": "D",
              "jp": "請求を担当する社員"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Jeffries さんはなぜ請求書を直すよう頼んでいるのか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【8】で Jeffries さんは He is right about the return time「返却時刻についてはお客様の言うとおり」と書いている。【11】によると、Ibrahim さんの返却は約束の午前10時から40分遅れの10時40分。文書1の【2】によると、59分後までは追加料金なしで返せる。40分の遅れは許される時間内なので、4日目の料金は取れない。選択肢では within the allowed time「許された時間内に」と表している。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "許された時間内に車を返したから。"
            },
            {
              "label": "B",
              "jp": "有料道路の料金について知らされていなかったから。",
              "why": "有料道路の料金について Ibrahim さんは何も苦情を言っておらず、文書1の【5】でも請求書に載ると知らせている。"
            },
            {
              "label": "C",
              "jp": "6月1日より前に車を借りたから。",
              "why": "【10】のとおり借りたのは6月9日で、新しい規定が始まったあと。"
            },
            {
              "label": "D",
              "jp": "返却前にタンクを満タンにしたから。",
              "why": "【13】で Ibrahim さんはそう言っているが、【9】で Jeffries さんは「記録ではタンクは満タンではなかった」として、燃料の料金はそのままにしている。直す理由にはしていない。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Ibrahim さんにはいくら返金されると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【8】で直すのは返却時刻の分、つまり【12】で Ibrahim さんが指摘した4日目の料金である。文書3の【16】によると、1日の料金は48.00ドル。燃料の13.00ドルは【9】で「そのまま」とされているので返金されない。返金されるのは余分な1日分の48.00ドルである。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "13.00ドル",
              "why": "【17】の燃料の料金。【9】で Jeffries さんは、これは返さないと言っている。"
            },
            {
              "label": "B",
              "jp": "48.00ドル"
            },
            {
              "label": "C",
              "jp": "61.00ドル",
              "why": "1日分の48ドルと燃料の13ドルを足した額。Ibrahim さんの言い分を両方とも認めたと考えた誤り。"
            },
            {
              "label": "D",
              "jp": "192.00ドル",
              "why": "【16】の4日分の料金の合計。返すのは余分な1日分だけである。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "請求書に何が示されているか。",
          "correct": "文書3の請求書の【18】に Toll roads $4.50 の行がある。文書1の【5】によると、レンタル中に有料道路を使うと、その料金が請求書に別の項目として載る。この行があるということは、Ibrahim さんが有料道路を使ったということになる。選択肢では toll road を a road that charges a fee「料金がかかる道路」と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "客が料金のかかる道路を使った。"
            },
            {
              "label": "B",
              "jp": "もっと大きい車が提供された。",
              "why": "車種は Compact sedan「小型セダン」。大きい車に替えたとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "客は現金で払った。",
              "why": "【19】に Total charged to card とあり、カードで払っている。"
            },
            {
              "label": "D",
              "jp": "車は午後に貸し出された。",
              "why": "【15】のとおり、貸し出しは午前10時。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nJubilee Catering\nLunch for Your Next Business Event\n\nPlanning a meeting, training session, or office celebration? Let us take care of lunch.\n\n| Package | What is included | Price per person |\n| Basic | Sandwiches, salad, and drinks | $14 |\n【1】| Standard | One hot main dish, salad, dessert, and drinks | $19 |\n【2】| Premium | Two hot main dishes, salad, dessert, drinks, and coffee | $25 |\n\n【3】- Orders must be for at least 15 people.\n【4】- Please order at least five business days before your event. 【5】The number of guests may be changed until 48 hours before the event begins.\n【6】- Coffee can be added to the Basic and Standard packages for $3 per person.\n【7】- Delivery and setup are free for orders over $400.\n\n【8】Vegetarian meals are available at no extra charge. Call 617-555-0162 or visit www.jubileecatering.com.\n\n[DOCUMENT 2]\nJubilee Catering: Order Form\n\nCustomer name: Kevin Ikeda\nCompany: Image Design Studio\n【9】Event date: Thursday, October 16\nStart time: 12:00 P.M.\n【10】Package: [ ] Basic [X] Standard [ ] Premium\n【11】Number of guests: 24\n\nSpecial requests (please write below):\n【12】Six of our guests do not eat meat. 【13】Also, we would like coffee with lunch if possible.\n\n【14】Date of order: October 6\n\n[DOCUMENT 3]\nTo: Kevin Ikeda <kikeda@imagedesignstudio.com>\nFrom: Sara Jamison <sjamison@jubileecatering.com>\n【15】Date: October 14\nSubject: Your order for October 16\n\nDear Mr. Ikeda,\n\nThank you for your message this morning. 【16】I am glad to hear that more of your clients will be joining the lunch. 【17】Because your request reached us at 9:15 A.M. today, we are able to increase your order to 30 guests. 【18】As you asked on your order form, I have also added coffee for everyone.\n\n【19】Our team will arrive at 11:15 A.M. on Thursday to set up. 【20】Could you let me know by tomorrow whether any of the new guests will need vegetarian meals?\n\nBest regards,\nSara Jamison",
      "bodyJp": "[文書1]\nJubilee Catering\n次の仕事の催しには、昼食を\n\n会議、研修、職場のお祝いを計画中ですか。昼食は当社にお任せください。\n\n| パッケージ | 内容 | 1人あたりの料金 |\n| ベーシック | サンドイッチ、サラダ、飲み物 | 14ドル |\n| 【1】スタンダード | 温かい主菜1品、サラダ、デザート、飲み物 | 19ドル |\n| 【2】プレミアム | 温かい主菜2品、サラダ、デザート、飲み物、コーヒー | 25ドル |\n\n【3】- ご注文は15人以上からとなります。\n【4】- 催しの5営業日以上前にご注文ください。【5】人数は、催しが始まる48時間前まで変更できます。\n【6】- ベーシックとスタンダードには、1人3ドルでコーヒーを追加できます。\n【7】- 400ドルを超えるご注文は、配達と設営が無料です。\n\n【8】ベジタリアンの料理は追加料金なしでご用意できます。617-555-0162 にお電話いただくか、www.jubileecatering.com をご覧ください。\n\n[文書2]\nJubilee Catering: 注文用紙\n\nお客様のお名前: Kevin Ikeda\n会社: Image Design Studio\n【9】催しの日: 10月16日 (木)\n開始時刻: 午後12時\n【10】パッケージ: [ ] ベーシック [X] スタンダード [ ] プレミアム\n【11】人数: 24\n\nご要望 (下にご記入ください):\n【12】出席者のうち6人は肉を食べません。【13】また、できれば昼食にコーヒーを付けたいです。\n\n【14】注文日: 10月6日\n\n[文書3]\n宛先: Kevin Ikeda <kikeda@imagedesignstudio.com>\n差出人: Sara Jamison <sjamison@jubileecatering.com>\n【15】日付: 10月14日\n件名: 10月16日のご注文について\n\nIkeda 様\n\n今朝はご連絡をありがとうございました。【16】昼食に参加されるお客様が増えるとのこと、うれしく思います。【17】ご依頼が本日の午前9時15分に届きましたので、ご注文を30人に増やすことができます。【18】注文用紙でご依頼のとおり、全員分のコーヒーも追加いたしました。\n\n【19】当社のチームは、木曜日の午前11時15分に設営のため伺います。【20】新しく来られる方の中にベジタリアンの料理が必要な方がいらっしゃるかどうか、明日までにお知らせいただけますか。\n\nよろしくお願いいたします。\nSara Jamison",
      "gloss": [
        {
          "w": "take care of ~",
          "m": "~を引き受ける、~の面倒を見る"
        },
        {
          "w": "main dish",
          "m": "主菜、メイン料理"
        },
        {
          "w": "at least ~",
          "m": "少なくとも~、~以上"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "setup",
          "m": "設営、準備"
        },
        {
          "w": "at no extra charge",
          "m": "追加料金なしで"
        },
        {
          "w": "special request",
          "m": "特別な要望"
        },
        {
          "w": "vegetarian",
          "m": "菜食主義の、ベジタリアンの"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "Jubilee Catering について何が示されているか。",
          "correct": "文書1の広告の【3】に Orders must be for at least 15 people.「注文は15人以上から」とある。15人に満たない注文は受けないということなので、選択肢では does not accept very small orders「ごく少人数の注文は受けない」と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "どのパッケージにもコーヒーを付ける。",
              "why": "コーヒーが最初から入っているのは【2】のプレミアムだけ。【6】のとおり、ほかは1人3ドルで追加する。"
            },
            {
              "label": "B",
              "jp": "平日にしか配達しない。",
              "why": "配達の曜日についてはどこにも書かれていない。【4】の business days「営業日」から連想させる誤り。"
            },
            {
              "label": "C",
              "jp": "ごく少人数の注文は受けない。"
            },
            {
              "label": "D",
              "jp": "ベジタリアンの料理には追加料金を取る。",
              "why": "【8】に at no extra charge とあり、追加料金はかからない。本文と逆。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Ikeda さんは用紙で何を頼んでいるか。",
          "correct": "文書2の注文用紙のご要望の欄【12】に Six of our guests do not eat meat.「出席者のうち6人は肉を食べない」とある。6人分は肉を使わない料理にしてほしいという要望である。選択肢では do not eat meat を Meals without meat と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一部の客のための肉なしの料理"
            },
            {
              "label": "B",
              "jp": "30人分の昼食",
              "why": "用紙の【11】の人数は24人。30人に増やしたのは、文書3の【17】にあるとおり、あとの連絡でのこと。"
            },
            {
              "label": "C",
              "jp": "もっと早い配達時刻",
              "why": "配達の時刻を早めてほしいという要望は書かれていない。"
            },
            {
              "label": "D",
              "jp": "別のパッケージへの変更",
              "why": "【10】で選んでいるのはスタンダードで、変えてほしいとは書いていない。コーヒーの追加はパッケージの変更ではない。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "Jamison さんはなぜ Ikeda さんの変更を受けられたのか。",
          "correct": "3つの文書を組み合わせる問題。文書1の【5】によると、人数は催しが始まる48時間前まで変更できる。文書2の【9】によると、昼食は10月16日の正午に始まるので、締め切りは10月14日の正午である。文書3の【17】に、変更の依頼は14日の午前9時15分に届いたとあり、締め切りより前である。Jamison さん自身も Because your request reached us at 9:15 A.M. today と、届いた時刻を理由に挙げている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "合計が400ドルを超えたから。",
              "why": "【7】の400ドルは、配達と設営が無料になる条件。人数を変えられるかどうかとは関係がない。"
            },
            {
              "label": "B",
              "jp": "Ikeda さんがスタンダードを選んだから。",
              "why": "パッケージの種類と人数の変更は関係がない。"
            },
            {
              "label": "C",
              "jp": "注文が15人を超えていたから。",
              "why": "【3】の15人は、注文を受けるための最低人数。変更を受けられた理由ではない。"
            },
            {
              "label": "D",
              "jp": "催しの48時間以上前に依頼されたから。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Ikeda さんの注文はいくらかかると考えられるか。",
          "correct": "3つの文書を組み合わせ、計算もする問題。文書2の【10】で選んだのはスタンダードで、文書1の【1】によると1人19ドル。文書3の【17】で人数は30人になり、【18】で全員分のコーヒーを追加している。【6】によるとコーヒーは1人3ドル。1人あたり 19 + 3 = 22ドルで、30人分は 22 x 30 = 660ドル。400ドルを超えるので、【7】のとおり配達と設営の料金はかからない。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "528.00ドル",
              "why": "人数を用紙の24人のまま計算した額 (22 x 24)。文書3で30人に増えたことを見落としている。"
            },
            {
              "label": "B",
              "jp": "570.00ドル",
              "why": "30人分のスタンダードの料金 (19 x 30) だけで、【18】のコーヒーの追加を忘れている。"
            },
            {
              "label": "C",
              "jp": "660.00ドル"
            },
            {
              "label": "D",
              "jp": "750.00ドル",
              "why": "プレミアムの値段 25ドルで30人分を計算した額。コーヒーが付いているプレミアムに変わったと思い込むと選んでしまう。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Jamison さんは Ikeda さんに何をするよう頼んでいるか。",
          "correct": "文書3のメールの最後の【20】に Could you let me know by tomorrow whether any of the new guests will need vegetarian meals?「新しく来る人の中にベジタリアンの料理が必要な人がいるか、明日までに知らせてもらえるか」とある。食事についての情報を知らせてほしいということなので、選択肢では Provide information about meal needs と表している。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "食事の必要についての情報を知らせること"
            },
            {
              "label": "B",
              "jp": "新しい注文用紙を送ること",
              "why": "人数の変更はメールで受け付けられており、新しい用紙を送るようには言っていない。"
            },
            {
              "label": "C",
              "jp": "午前11時15分に彼女のチームと会うこと",
              "why": "【19】の11時15分は、チームが設営に到着する時刻を知らせているだけ。会ってほしいとは頼んでいない。"
            },
            {
              "label": "D",
              "jp": "木曜日までに全額を支払うこと",
              "why": "支払いの話はメールに出てこない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_16;
