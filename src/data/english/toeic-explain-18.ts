/**
 * TOEIC(R) L&R 形式 模試 18 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 18
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_18: ToeicExplain = {
  "id": "toeic-test-18",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "bring",
          "m": "持ってくる"
        },
        {
          "w": "own",
          "m": "自分自身の"
        },
        {
          "w": "discount",
          "m": "値引き"
        },
        {
          "w": "at the register",
          "m": "レジで"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Maxwell Pet Supply に自分の袋を持ってくるお客様は、レジで少し値引きを受けられます。",
          "correct": "選択肢は they の格の変化。空所の後ろは own bags で、own「自分自身の」は所有格の後ろに置いて「~自身の」を表す語。所有格 their を入れると their own bags「自分自身の袋」となり、関係代名詞 who の後ろの bring の目的語として形が整う。主語の Customers を受けるのも複数の their で合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らは(主格)",
              "why": "主格は文の主語になる形。bring の後ろは目的語の位置なので入らない。"
            },
            {
              "label": "B",
              "jp": "彼らのもの(所有代名詞)",
              "why": "「彼らのもの」と所有の意味だけで選ぶ人を誘う。theirs はそれだけで名詞の働きをするので、後ろに own bags を続けられない。"
            },
            {
              "label": "C",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "D",
              "jp": "彼らを(目的格)",
              "why": "bring の目的語なので目的格が浮かぶが、them own bags という形は無い。own の前は所有格。"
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
          "w": "closed",
          "m": "閉まっている、休館の"
        },
        {
          "w": "install",
          "m": "取り付ける、設置する"
        },
        {
          "w": "main hall",
          "m": "大ホール、本館のホール"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "大ホールに新しい照明を取り付けるあいだ、Mason Gallery は月曜日に一時的に休館します。",
          "correct": "選択肢は temporary の派生語。空所は will be と closed のあいだにあり、形容詞 closed「閉まっている」を修飾する位置。形容詞を修飾するのは副詞なので、temporarily「一時的に」を入れると「一時的に休館する」となる。照明の取り付けのあいだだけ閉めるという while 以下の内容とも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一時的な(形容詞)",
              "why": "意味は合うので選びたくなるが、形容詞は形容詞 closed を修飾できない。be temporary closed という形は無い。"
            },
            {
              "label": "B",
              "jp": "一時的に(副詞)"
            },
            {
              "label": "C",
              "jp": "一時的であること(名詞)",
              "why": "名詞。be 動詞の後ろに名詞と形容詞が並ぶ形にならない。"
            },
            {
              "label": "D",
              "jp": "臨時雇いの人たち(名詞の複数形)",
              "why": "名詞の複数形。ギャラリーが「臨時雇いの人たち」になってしまい、closed ともつながらない。"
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
          "w": "evening class",
          "m": "夜間クラス"
        },
        {
          "w": "adult",
          "m": "大人、成人"
        },
        {
          "w": "full-time job",
          "m": "常勤の仕事、フルタイムの仕事"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "Milton Language School は、フルタイムの仕事を持つ大人のために夜間クラスを開いています。",
          "correct": "選択肢は前置詞。空所の前は adults「大人」、後ろは full-time jobs「フルタイムの仕事」。「フルタイムの仕事を持った大人」と、人が何かを持っていることを表すのは with。夜間クラスを開く理由とも合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を持った、~のある"
            },
            {
              "label": "B",
              "jp": "~に沿って",
              "why": "along は道や川などに「沿って」の意味。人と仕事の関係を表せない。"
            },
            {
              "label": "C",
              "jp": "~まで",
              "why": "時の前置詞。後ろに時を表す語が来るので、full-time jobs と合わない。"
            },
            {
              "label": "D",
              "jp": "~の上に、~するとすぐに",
              "why": "on の硬い言い方。「仕事の上の大人」となり意味が通らない。"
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
          "w": "instructions",
          "m": "(使い方などの)説明、指示"
        },
        {
          "w": "bin",
          "m": "ごみ箱、容器"
        },
        {
          "w": "throw away",
          "m": "捨てる"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "何かを捨てる前に、それぞれのごみ箱の側面にある説明をお読みください。",
          "correct": "選択肢は instruct の派生語と変化形。空所の前は冠詞 the、後ろは on the side「側面にある」で、空所は read の目的語になる。目的語になれるのは名詞なので、instructions「説明、指示」を入れると「ごみ箱の側面の説明を読む」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "指示された(過去形・過去分詞)",
              "why": "動詞の過去形・過去分詞。the の後ろに置いて read の目的語にはならない。"
            },
            {
              "label": "B",
              "jp": "ためになる、有益な(形容詞)",
              "why": "形容詞。後ろに修飾する名詞が無いので、the instructive だけでは目的語が欠ける。"
            },
            {
              "label": "C",
              "jp": "説明、指示(名詞)"
            },
            {
              "label": "D",
              "jp": "指示する(三人称単数現在)",
              "why": "動詞。the の後ろに動詞は置けない。"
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
          "w": "admission",
          "m": "入場(料)"
        },
        {
          "w": "exhibit",
          "m": "展示"
        },
        {
          "w": "visitor",
          "m": "来館者"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "ギャラリーの新しい展示の入場は学生は無料ですが、ほかの来館者は12ドル払います。",
          "correct": "選択肢は形容詞。空所は Admission「入場」の様子を述べる補語の位置。but の後ろに「ほかの来館者は12ドル払う」とあるので、前半は学生は払わない、つまり「無料」という対比になる。free を入れると「学生の入場は無料だが、ほかの人は12ドル」と but の前後が反対の内容になる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "必要な",
              "why": "「入場が必要」では、but の後ろの「ほかの人は12ドル払う」と対比にならない。"
            },
            {
              "label": "B",
              "jp": "人気がある",
              "why": "展示の話なので浮かぶが、「学生に人気」と「ほかの人は12ドル払う」は but でつながる内容ではない。"
            },
            {
              "label": "C",
              "jp": "高い、高価な",
              "why": "料金の話につられて選びやすいが、「学生には高いが、ほかの人は12ドル」では対比にならず意味が通らない。"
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
      "key": "p5-106",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "bin",
          "m": "回収箱、ごみ箱"
        },
        {
          "w": "main entrance",
          "m": "正面入口"
        },
        {
          "w": "cardboard",
          "m": "段ボール"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "正面入口の近くの回収箱は、きれいな紙と段ボールしか受け付けません。",
          "correct": "選択肢は accept の派生語と変化形。文の主語は The bins で、near the main entrance は主語を説明する修飾語。この文には述語動詞が無いので、空所に動詞が入る。主語 bins は複数なので、三人称単数の s が付かない accept を入れると「回収箱は紙と段ボールだけを受け付ける」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "受け入れ(名詞)",
              "why": "名詞。述語動詞が無いままで、文が成り立たない。"
            },
            {
              "label": "B",
              "jp": "受け入れている(現在分詞・動名詞)",
              "why": "-ing 形だけでは述語動詞にならない。be 動詞が無いと使えない。"
            },
            {
              "label": "C",
              "jp": "受け入れる(動詞の原形・現在形)"
            },
            {
              "label": "D",
              "jp": "受け入れる(三人称単数現在)",
              "why": "直前の entrance が単数なので s を付けたくなるが、主語は複数の The bins。"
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
          "w": "water service",
          "m": "水道の供給"
        },
        {
          "w": "shut off",
          "m": "止める"
        },
        {
          "w": "noon",
          "m": "正午"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "Grant Avenue の水道は、木曜日の午前9時から正午までのあいだ止められます。",
          "correct": "選択肢は前置詞。空所の後ろは 9:00 A.M. and noon で、2つの時刻が and でつながっている。between A and B「AとBのあいだ」を作れるのは between。「午前9時と正午のあいだ水道を止める」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "AとBのあいだ"
            },
            {
              "label": "B",
              "jp": "~から",
              "why": "「~から」で選びやすいが、from は from A to B と to を組む。and と組むことはない。"
            },
            {
              "label": "C",
              "jp": "~のあいだ(ずっと)",
              "why": "during は後ろに the meeting など出来事や期間を表す名詞を1つ取る。2つの時刻を and でつなぐ形には使わない。"
            },
            {
              "label": "D",
              "jp": "(3つ以上)のあいだ",
              "why": "「あいだ」の意味で迷わせるが、among は3つ以上のものの中を表し、時刻には使わない。"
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
          "w": "sell out",
          "m": "売り切れる"
        },
        {
          "w": "shipment",
          "m": "入荷分、発送品"
        },
        {
          "w": "larger",
          "m": "より多い、より大きい"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "新しいキャットフードがすぐに売り切れたので、その店は来月に向けてより多くの入荷を注文しました。",
          "correct": "選択肢は動詞の過去分詞。Because 以下に「新しいキャットフードがすぐに売り切れた」とあり、その結果として店がしたことが入る。ordered を入れると「来月に向けてより多くの入荷を注文した」となり、売り切れたから多めに仕入れるという因果が成り立つ。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "取り消した",
              "why": "売り切れるほど売れたのに、注文を取り消すのは理由と逆になる。"
            },
            {
              "label": "B",
              "jp": "注文した"
            },
            {
              "label": "C",
              "jp": "配達した",
              "why": "店は商品を受け取る側。for next month「来月に向けて」の入荷を店が配達したことにはならない。"
            },
            {
              "label": "D",
              "jp": "返品した",
              "why": "shipment と結びつきやすい語だが、よく売れる商品を返品するのは理由と合わない。"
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
          "w": "lead a tour",
          "m": "ツアーを案内する"
        },
        {
          "w": "be away",
          "m": "不在である、留守にする"
        },
        {
          "w": "conference",
          "m": "会議、学会"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "Nash さんが会議で不在のあいだ、Nkosi さんが週末のギャラリーツアーを案内します。",
          "correct": "選択肢は接続詞と前置詞。空所の後ろは Mr. Nash is away と主語と動詞のそろった節なので、接続詞が入る。「Nash さんが不在のあいだ、Nkosi さんが代わりに案内する」という時の関係を表すのは while「~するあいだ」。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~するあいだ(接続詞)"
            },
            {
              "label": "B",
              "jp": "~のあいだ(前置詞)",
              "why": "意味は while と同じで最も紛らわしい。しかし during は前置詞で、後ろに節を続けられない。during his absence なら使える。"
            },
            {
              "label": "C",
              "jp": "~しない限り",
              "why": "「Nash さんが不在でない限り案内する」となり、代わりに案内するという流れと逆になる。"
            },
            {
              "label": "D",
              "jp": "~だけれども",
              "why": "譲歩の接続詞。不在であることと代わりに案内することは逆の内容ではないので、つながりが合わない。"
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
          "w": "reasonably priced",
          "m": "手ごろな値段の"
        },
        {
          "w": "working professional",
          "m": "働く社会人、仕事を持つ専門職の人"
        },
        {
          "w": "online lesson",
          "m": "オンラインレッスン"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "その語学学校のオンラインレッスンは、働く社会人に手ごろな値段に設定されています。",
          "correct": "選択肢は reason の派生語。空所は are と priced のあいだにあり、過去分詞 priced「値段がつけられた」を修飾する位置。分詞を修飾するのは副詞なので、reasonably「手ごろに」を入れると are reasonably priced「手ごろな値段がつけられている」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "手ごろに、無理なく(副詞)"
            },
            {
              "label": "B",
              "jp": "理由(名詞)、推論する(動詞)",
              "why": "名詞や動詞の原形。are と priced のあいだに置けない。"
            },
            {
              "label": "C",
              "jp": "手ごろな(形容詞)",
              "why": "「手ごろな」と値段の意味で選びやすい。しかし形容詞は分詞 priced を修飾できない。"
            },
            {
              "label": "D",
              "jp": "筋の通った、理にかなった(形容詞)",
              "why": "形容詞として使う過去分詞。are reasoned priced と分詞が2つ並び、形が成り立たない。"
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
          "w": "utility",
          "m": "(電気・水道などの)公益事業会社"
        },
        {
          "w": "application",
          "m": "応募、申込書"
        },
        {
          "w": "candidate",
          "m": "候補者、応募者"
        },
        {
          "w": "field experience",
          "m": "現場経験"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "その公益事業会社は多くの応募を受けたが、そのうち現場経験のある候補者からのものはほとんどなかった。",
          "correct": "選択肢は数量を表す語。空所の後ろは of them で、them は applications「応募」を指す。applications は数えられる名詞の複数形。Although「~だけれども」で始まるので、後半は「多くの応募」と反対の内容になる。few を入れると「そのうちほとんどが経験者からではなかった」となり、数えられる名詞にも譲歩の流れにも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(2つのうち)どちらも~ない",
              "why": "否定の意味で選びたくなるが、neither は2つのものに使う。many applications には合わない。"
            },
            {
              "label": "B",
              "jp": "(量が)ほとんどない",
              "why": "few と同じく「ほとんどない」だが、little は数えられない名詞に使う。applications は数えられる。"
            },
            {
              "label": "C",
              "jp": "(量が)多くの",
              "why": "数えられない名詞に使う。意味も「多くが経験者から」となり、Although の対比が崩れる。"
            },
            {
              "label": "D",
              "jp": "(数が)ほとんどない"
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
          "w": "donation",
          "m": "寄付(の品)"
        },
        {
          "w": "closing time",
          "m": "閉店時間、閉館時間"
        },
        {
          "w": "covered area",
          "m": "屋根のある場所"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "閉館時間を過ぎて届いた寄付の品は、本館の裏にある屋根付きの場所に置いてください。",
          "correct": "選択肢は前置詞。空所の後ろは the main building と建物が1つ。「本館の裏の、屋根のある場所」と場所の位置関係を表すのは behind「~の後ろに」。寄付の品を置いておく場所として意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(2つ)のあいだに",
              "why": "場所の前置詞なので選びやすいが、between は2つのものを必要とする。the main building は1つだけ。"
            },
            {
              "label": "B",
              "jp": "~の後ろに、~の裏に"
            },
            {
              "label": "C",
              "jp": "~まで",
              "why": "時の前置詞。建物の前に置いても場所を表せない。"
            },
            {
              "label": "D",
              "jp": "(3つ以上)のあいだに",
              "why": "among は複数のものの中を表す。単数の the main building と合わない。"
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
          "w": "hours",
          "m": "営業時間、開館時間"
        },
        {
          "w": "stay open",
          "m": "開いたままでいる、営業を続ける"
        },
        {
          "w": "later",
          "m": "より遅くまで"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "ギャラリーがより遅くまで開館することを決めたあと、Mishra さんはウェブサイトの開館時間を更新しました。",
          "correct": "選択肢は動詞の過去形。after 以下に「ギャラリーがより遅くまで開館することを決めた」とある。それを受けてウェブサイトの開館時間に手を加えるのは自然な流れ。updated を入れると「ウェブサイトの開館時間を更新した」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "訪れた",
              "why": "visited the Web site とつなげれば成り立つが、ここは the hours が目的語。「開館時間を訪れた」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "減らした",
              "why": "hours と結びつく語だが、遅くまで開けると決めたのに時間を減らすのは逆になる。"
            },
            {
              "label": "C",
              "jp": "短くした",
              "why": "reduced と同じく、開館時間が長くなるという after 以下と矛盾する。"
            },
            {
              "label": "D",
              "jp": "更新した"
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
          "w": "advice",
          "m": "助言、アドバイス"
        },
        {
          "w": "choose",
          "m": "選ぶ"
        },
        {
          "w": "older dog",
          "m": "高齢の犬、老犬"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "そのペットショップのスタッフは、高齢の犬のフード選びについて役に立つ助言をすることができます。",
          "correct": "選択肢は help の派生語。空所の後ろは advice「助言」という名詞で、空所は give の目的語 advice を前から修飾する位置。名詞を修飾するのは形容詞なので、helpful「役に立つ」を入れると give helpful advice「役に立つ助言をする」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "助け(名詞)、助ける(動詞)",
              "why": "名詞として help advice と並べても意味をなさない。名詞を前から修飾するのは形容詞。"
            },
            {
              "label": "B",
              "jp": "役に立つ(形容詞)"
            },
            {
              "label": "C",
              "jp": "役に立つこと(名詞)",
              "why": "名詞が2つ並び、give の目的語が2つになってしまう。"
            },
            {
              "label": "D",
              "jp": "役立つように(副詞)",
              "why": "副詞は名詞を修飾できない。"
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
          "w": "heavy rain",
          "m": "大雨"
        },
        {
          "w": "outdoor",
          "m": "屋外の"
        },
        {
          "w": "sculpture",
          "m": "彫刻"
        },
        {
          "w": "go ahead",
          "m": "予定どおり行われる"
        },
        {
          "w": "as planned",
          "m": "予定どおりに"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "大雨にもかかわらず、ギャラリーの屋外彫刻のイベントは予定どおり行われます。",
          "correct": "選択肢は前置詞と接続詞。空所の後ろは the heavy rain と名詞だけで、動詞が無いので前置詞が入る。後半は「予定どおり行われる」なので、大雨という悪条件と逆の結果になる。Despite「~にもかかわらず」を入れると、譲歩の関係が成り立つ。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~にもかかわらず(前置詞)"
            },
            {
              "label": "B",
              "jp": "~だけれども(接続詞)",
              "why": "意味は Despite と同じで最も紛らわしい。しかし Although は接続詞で、後ろに主語と動詞が必要。the heavy rain だけでは続けられない。"
            },
            {
              "label": "C",
              "jp": "~のせいで、~のために",
              "why": "「大雨のせいで予定どおり行われる」となり、原因と結果がつながらない。"
            },
            {
              "label": "D",
              "jp": "~の代わりに",
              "why": "「大雨の代わりに」となり意味が通らない。"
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
          "w": "class level",
          "m": "クラスのレベル"
        },
        {
          "w": "provided (that) ~",
          "m": "~という条件で、~ならば"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "先に担任の先生と話をすれば、生徒は別のレベルのクラスに移ることができます。",
          "correct": "選択肢は接続詞。空所の後ろは they speak with their teacher first と節が続く。前半は「別のレベルのクラスに移れる」、後半は「先に先生と話をする」で、後半が前半の条件になっている。provided「~という条件で、~ならば」を入れると「先に先生と話せば、移ることができる」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り",
              "why": "条件の接続詞なので迷わせるが、「先生と話さない限り移れる」となり、条件が逆になる。"
            },
            {
              "label": "B",
              "jp": "~である一方で",
              "why": "対比の接続詞。クラスを移ることと先生と話すことは対比の関係ではない。"
            },
            {
              "label": "C",
              "jp": "~という条件で"
            },
            {
              "label": "D",
              "jp": "~だけれども",
              "why": "譲歩の接続詞。先生と話すことはクラスを移ることと逆の内容ではない。"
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
          "w": "utility",
          "m": "公益事業会社"
        },
        {
          "w": "notify A of B",
          "m": "AにBを知らせる"
        },
        {
          "w": "planned repairs",
          "m": "予定されている修理"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "水道会社は、予定されている修理を、テキストメッセージとメールで住民に知らせています。",
          "correct": "選択肢は「伝える」意味の動詞。空所の後ろは residents of planned repairs で、「人 of 事柄」の形になっている。notify A of B「AにBを知らせる」はこの形を取るので、「住民に修理を知らせる」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "報告する",
              "why": "意味は近いが、report は report repairs to residents のように「事柄」を目的語に取る。人を目的語にして of を続ける形は無い。"
            },
            {
              "label": "B",
              "jp": "発表する",
              "why": "announce も「事柄」を目的語に取る動詞。announce residents of ~ とは言えない。"
            },
            {
              "label": "C",
              "jp": "知らせる"
            },
            {
              "label": "D",
              "jp": "言及する、触れる",
              "why": "mention も事柄を目的語に取り、人を目的語にして of を続けない。"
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
          "w": "recycling program",
          "m": "リサイクル事業"
        },
        {
          "w": "reduce",
          "m": "減らす"
        },
        {
          "w": "waste",
          "m": "ごみ、廃棄物"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "そのリサイクル事業は、地元の学校のごみを減らすことに著しい成果を上げてきました。",
          "correct": "選択肢は remark の派生語と変化形。空所は has been と successful のあいだにあり、形容詞 successful「成功した」を修飾する位置。形容詞を修飾するのは副詞なので、remarkably「著しく」を入れると「著しく成功している」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "意見(名詞)、述べる(動詞)",
              "why": "名詞や動詞の原形。has been と形容詞のあいだに置けない。"
            },
            {
              "label": "B",
              "jp": "注目すべき(形容詞)",
              "why": "「注目すべき成功」という意味で選びやすいが、形容詞は形容詞 successful を修飾できない。"
            },
            {
              "label": "C",
              "jp": "著しく(副詞)"
            },
            {
              "label": "D",
              "jp": "述べた(過去形・過去分詞)",
              "why": "has been remarked と受け身に見えるが、後ろの successful とつながらない。"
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
          "w": "director",
          "m": "校長、責任者"
        },
        {
          "w": "teaching experience",
          "m": "教える経験、指導歴"
        },
        {
          "w": "include",
          "m": "含む"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "その語学学校は、ソウルでの10年を含む指導歴を持つ新しい校長を雇いました。",
          "correct": "選択肢は関係代名詞。空所の後ろは teaching experience includes ten years と、主語と動詞がそろった文が続いている。「新しい校長の指導歴」と、先行詞 director と teaching experience が「~の」の関係になるので、所有格の whose を入れる。whose teaching experience で「その人の指導歴」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(人を指す)目的格の関係代名詞",
              "why": "先行詞が人なので選びやすいが、whom の後ろは目的語が欠けた文になる。ここは文が欠けていない。"
            },
            {
              "label": "B",
              "jp": "(人や物の)所有格の関係代名詞"
            },
            {
              "label": "C",
              "jp": "(物を指す)関係代名詞",
              "why": "先行詞 director は人なので which は使えない。後ろの文も欠けていない。"
            },
            {
              "label": "D",
              "jp": "(人を指す)主格の関係代名詞",
              "why": "先行詞が人なので最も選ばれやすい。しかし who の後ろは主語が欠けた文になる。ここは teaching experience という主語がある。"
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
          "w": "grooming",
          "m": "(ペットの)トリミング、手入れ"
        },
        {
          "w": "groomer",
          "m": "トリマー"
        },
        {
          "w": "leave",
          "m": "辞める、去る"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "トリマー2人が辞めるため、そのペットショップはトリミングのサービスを週末だけに限定します。",
          "correct": "選択肢は動詞の原形。because 以下に「トリマーが2人辞める」とあり、人手が減るのでサービスを縮める流れになる。limit A to B「AをBに限定する」を入れると「トリミングを週末だけに限る」となり、後ろの to weekends とも形が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "限定する"
            },
            {
              "label": "B",
              "jp": "広げる",
              "why": "expand ... to weekends で「週末にも広げる」と形は作れるが、トリマーが辞めるのにサービスを広げるのは理由と逆になる。"
            },
            {
              "label": "C",
              "jp": "提供する",
              "why": "人が減るのに「週末に提供する」と言う理由にならない。to weekends ともなじまない。"
            },
            {
              "label": "D",
              "jp": "宣伝する",
              "why": "サービスと結びつく語だが、トリマーが辞めることと宣伝することはつながらない。"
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
          "w": "renovation",
          "m": "改装"
        },
        {
          "w": "main hall",
          "m": "大ホール"
        },
        {
          "w": "exhibit",
          "m": "展示"
        },
        {
          "w": "east wing",
          "m": "東棟"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "大ホールの改装が終わるまで、展示は東棟で行われます。",
          "correct": "選択肢は前置詞と接続詞。空所の後ろは the renovation of the main hall is complete と主語と動詞がそろった節なので、接続詞が入る。「改装が終わるまで、展示は東棟で行う」と、ある時点までの継続を表す Until を入れると意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~にもかかわらず(前置詞)",
              "why": "前置詞なので後ろに節を続けられない。意味も「改装が終わるにもかかわらず」となり通らない。"
            },
            {
              "label": "B",
              "jp": "~するまで(接続詞)"
            },
            {
              "label": "C",
              "jp": "~かどうか(接続詞)",
              "why": "節は続けられるが、「改装が終わるかどうか、展示は東棟で」となり、or not もなく意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~のあいだ(前置詞)",
              "why": "「改装のあいだ」と意味で選ばれやすいが、前置詞なので is complete と動詞のある節を続けられない。"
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
          "w": "detailed",
          "m": "詳しい"
        },
        {
          "w": "explanation",
          "m": "説明"
        },
        {
          "w": "set rates",
          "m": "料金を設定する"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "Nishida さんの報告書は、その公益事業会社がどのように料金を決めているかを詳しく説明しています。",
          "correct": "選択肢は detail の派生語と変化形。空所は冠詞 a と名詞 explanation のあいだにあり、名詞を前から修飾する位置。detailed「詳しい」は形容詞として使われる過去分詞で、a detailed explanation「詳しい説明」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "詳しい(形容詞)"
            },
            {
              "label": "B",
              "jp": "詳しく述べている(現在分詞)",
              "why": "分詞も名詞を修飾できるので迷わせるが、-ing は「説明が何かを詳しく述べている」と能動の意味になり、自然な言い方にならない。"
            },
            {
              "label": "C",
              "jp": "詳細(名詞)",
              "why": "名詞を並べた a detail explanation という言い方はしない。"
            },
            {
              "label": "D",
              "jp": "詳細(名詞の複数形)",
              "why": "複数形は a と合わず、explanation の前にも置けない。"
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
          "w": "intern",
          "m": "研修生、インターン"
        },
        {
          "w": "be responsible for ~",
          "m": "~に責任がある、~を受け持つ"
        },
        {
          "w": "workstation",
          "m": "作業場所、作業台"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "研修生は全員、毎日の終わりに自分の作業場所を掃除する責任があります。",
          "correct": "選択肢は形容詞。空所の後ろは for cleaning で、前置詞 for と組む形容詞が入る。be responsible for ~ で「~に責任がある、~を受け持つ」となり、「研修生は自分の作業場所の掃除を受け持つ」と意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "能力がある",
              "why": "be capable of ~ と of を取る。for と組まない。"
            },
            {
              "label": "B",
              "jp": "気づいている",
              "why": "be aware of ~ と of を取る。for cleaning とつながらない。"
            },
            {
              "label": "C",
              "jp": "責任がある"
            },
            {
              "label": "D",
              "jp": "よく知っている",
              "why": "be familiar with ~ と with を取る。for と組まない。"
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
          "w": "winning design",
          "m": "入賞したデザイン"
        },
        {
          "w": "front window",
          "m": "正面の窓、ショーウインドー"
        },
        {
          "w": "throughout ~",
          "m": "~のあいだずっと"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "入賞したデザインは、6月のあいだずっとギャラリーの正面の窓に展示されます。",
          "correct": "選択肢は display の変化形。空所は will be の後ろ。主語の The winning designs「入賞したデザイン」は、人の手で展示される側なので受け身になる。過去分詞 displayed を入れて will be displayed「展示される」とする。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "展示している(現在分詞)",
              "why": "will be displaying は進行形で、デザインが何かを展示していることになる。後ろに目的語も無い。"
            },
            {
              "label": "B",
              "jp": "展示される(過去分詞)"
            },
            {
              "label": "C",
              "jp": "展示する(三人称単数現在)、展示品(名詞の複数形)",
              "why": "will be の後ろに三人称単数の動詞は置けない。名詞と見ても意味が通らない。"
            },
            {
              "label": "D",
              "jp": "展示する(原形)、展示(名詞)",
              "why": "will be の後ろに動詞の原形は置けない。"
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
          "w": "consecutive",
          "m": "連続した"
        },
        {
          "w": "mainly",
          "m": "主に"
        },
        {
          "w": "conservation",
          "m": "(資源の)保護、節約"
        },
        {
          "w": "rule",
          "m": "規則"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "その地域の水の使用量は、主に新しい節水の規則のために、3年連続で減っています。",
          "correct": "選択肢は形容詞。空所は three と years のあいだにある。has fallen「減ってきた」と現在完了なので、「何年続いているか」を表す語が合う。consecutive「連続した」を入れると for three consecutive years「3年連続で」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "毎年の、年1回の",
              "why": "years と結びつきやすい語だが、three annual years という言い方はしない。annual は report や meeting などを修飾する。"
            },
            {
              "label": "B",
              "jp": "最終的な",
              "why": "three eventual years では意味をなさない。"
            },
            {
              "label": "C",
              "jp": "正確な",
              "why": "数字の話なので誘われるが、「3つの正確な年」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "連続した"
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
          "w": "design a course",
          "m": "講座を作る、カリキュラムを組む"
        },
        {
          "w": "without ~ing",
          "m": "~しないで"
        },
        {
          "w": "outside consultant",
          "m": "外部のコンサルタント"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "Moore さんと Noguchi さんは、外部のコンサルタントを雇わずに、自分たちでその学校の新しい講座を作りました。",
          "correct": "選択肢は they の格の変化。空所の前で designed the school's new course と文が完成しており、空所は副詞的な位置。後ろの「外部のコンサルタントを雇わずに」から、「自分たちで」作ったと強めている。再帰代名詞 themselves を文の終わりに置くと「自分たちで、自力で」を表せる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らの(所有格)",
              "why": "所有格は後ろに名詞が要る。空所の後ろはコンマで、修飾する名詞が無い。"
            },
            {
              "label": "B",
              "jp": "彼らを(目的格)",
              "why": "designed の目的語はすでに the school's new course。もう1つ目的語を置く場所は無い。"
            },
            {
              "label": "C",
              "jp": "彼ら自身(再帰代名詞)"
            },
            {
              "label": "D",
              "jp": "彼らのもの(所有代名詞)",
              "why": "「彼らのもの」と講座の持ち主の意味で選ぶ人を誘うが、文の終わりに置いても文が成り立たない。"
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
          "w": "training session",
          "m": "研修会"
        },
        {
          "w": "optional",
          "m": "任意の、自由参加の"
        },
        {
          "w": "make up",
          "m": "埋め合わせる、補う"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "金曜日の研修は任意参加なので、出られないスタッフはあとで埋め合わせをする必要はありません。",
          "correct": "選択肢は形容詞。so の後ろに「出られないスタッフはあとで埋め合わせをする必要がない」とある。参加しなくてもよい研修だから補う必要がない、という因果になるので、optional「任意の」を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "仮の、暫定的な",
              "why": "予定に関わる語なので迷わせるが、「研修は仮の予定だ」では、出られない人が補わなくてよい理由にならない。"
            },
            {
              "label": "B",
              "jp": "任意の"
            },
            {
              "label": "C",
              "jp": "極秘の",
              "why": "研修の中身が秘密であることは、埋め合わせの要不要とつながらない。"
            },
            {
              "label": "D",
              "jp": "必須の",
              "why": "研修の話でよく見る語だが、必須なら出られない人は埋め合わせが要るはずで、so の後ろと逆になる。"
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
          "w": "following ~",
          "m": "~のあとで、~を受けて"
        },
        {
          "w": "branch",
          "m": "支店、分校"
        },
        {
          "w": "double",
          "m": "2倍にする"
        },
        {
          "w": "teaching staff",
          "m": "講師陣"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "2つめの校舎の開校を受けて、Midtown Language School は講師の数を2倍にしました。",
          "correct": "選択肢は前置詞。空所の後ろは the opening of its second branch「2つめの校舎の開校」。後半は「講師陣を2倍にした」と、開校によって起きたこと。Following「~のあとで、~を受けて」を入れると、開校のあとに講師を増やしたという時の前後関係が表せる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に向かって、~近くに",
              "why": "時を表すときは toward the end of ~「~の終わり近くに」のように使う。開校の出来事の前に置くと「開校に向けて」と目的の意味に読めるが、has doubled と終わったことを述べる文とかみ合わない。"
            },
            {
              "label": "B",
              "jp": "~のあとで、~を受けて"
            },
            {
              "label": "C",
              "jp": "(3つ以上)のあいだで",
              "why": "複数のものの中を表す前置詞。the opening という1つの出来事には使えない。"
            },
            {
              "label": "D",
              "jp": "~のそばに",
              "why": "場所の前置詞。出来事である開校の「そば」では意味が通らない。"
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
          "w": "billing system",
          "m": "請求のシステム"
        },
        {
          "w": "track",
          "m": "記録を追う、追跡する"
        },
        {
          "w": "consumption",
          "m": "消費(量)、使用量"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "新しい請求システムによって、お客様は自分の水の使用量を確認しやすくなります。",
          "correct": "選択肢は consume の派生語。空所は their water の後ろで、track の目的語になる名詞が入る。water consumption で「水の使用量」となり、請求のシステムで追いかけるものとして意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "消費者(名詞)",
              "why": "名詞なので形は入るが、「自分の水の消費者を追う」となり意味が通らない。customers との混同を狙った選択肢。"
            },
            {
              "label": "B",
              "jp": "消費する(動詞)",
              "why": "動詞の原形。their water の後ろに置いて目的語にできない。"
            },
            {
              "label": "C",
              "jp": "消費された(過去形・過去分詞)",
              "why": "名詞の後ろに置いても track の目的語にならない。"
            },
            {
              "label": "D",
              "jp": "消費(量)、使用量(名詞)"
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
          "w": "work",
          "m": "作品"
        },
        {
          "w": "select",
          "m": "選ぶ"
        },
        {
          "w": "reimburse A for B",
          "m": "AにBの費用を払い戻す"
        },
        {
          "w": "shipping cost",
          "m": "送料"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "作品が選ばれたアーティストには、ギャラリーから送料が払い戻されます。",
          "correct": "選択肢は動詞の過去分詞。空所は will be の後ろで、後ろに by the gallery for their shipping costs が続く。reimburse A for B「AにBの費用を払い戻す」の受け身にすると、「アーティストはギャラリーから送料を払い戻される」となり、作品が選ばれた人への扱いとして意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "見積もられる",
              "why": "費用の話なので誘われるが、見積もられるのは費用で、人である Artists ではない。"
            },
            {
              "label": "B",
              "jp": "比べられる",
              "why": "「アーティストがギャラリーに送料で比べられる」となり意味が通らない。"
            },
            {
              "label": "C",
              "jp": "払い戻される"
            },
            {
              "label": "D",
              "jp": "減らされる",
              "why": "costs と結びつく語だが、減らされるのは費用で、人である Artists は主語にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "Shipping Your Purchases\n\n【1】Items bought at the Metro History Museum Shop can be sent directly to your home. 【2】To use this service, simply §131§ a cashier before you pay. 【3】You will be asked to fill out a short form with your address and telephone number. §132§ 【4】Our staff will then pack your items carefully. 【5】Shipping charges are based on the weight of the package and are added to your total. 【6】Most orders arrive within five business days. 【7】§133§, you will receive an e-mail with a tracking number on the day your package leaves the museum. 【8】Please keep your receipt, since the order number on it is §134§ if you need to contact us about your delivery.",
      "bodyJp": "購入品の配送について\n\n【1】Metro History Museum のショップでお買い上げの品は、ご自宅に直接お送りできます。【2】このサービスをご利用になるには、お支払いの前にレジ係に§131§だけです。【3】ご住所とお電話番号を書き込む短い用紙にご記入いただきます。§132§ 【4】そのあと、スタッフがお品物を丁寧に梱包します。【5】送料は荷物の重さで決まり、お支払いの合計に加算されます。【6】ほとんどのご注文は5営業日以内に届きます。【7】§133§、荷物が博物館を出る日に、追跡番号の入ったメールが届きます。【8】配送についてお問い合わせいただく際には、レシートに記載された注文番号が§134§ので、レシートは保管しておいてください。",
      "gloss": [
        {
          "w": "purchase",
          "m": "購入品、購入"
        },
        {
          "w": "directly",
          "m": "直接"
        },
        {
          "w": "cashier",
          "m": "レジ係"
        },
        {
          "w": "fill out",
          "m": "(用紙に)記入する"
        },
        {
          "w": "pack",
          "m": "梱包する、詰める"
        },
        {
          "w": "shipping charge",
          "m": "送料"
        },
        {
          "w": "be added to ~",
          "m": "~に加算される"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "tracking number",
          "m": "追跡番号"
        },
        {
          "w": "receipt",
          "m": "レシート、領収書"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は inform の変化形。空所の前は副詞 simply「ただ~するだけ」、後ろは a cashier「レジ係」。【2】の文は To use this service「このサービスを利用するには」で始まり、主語の無い命令文になっている。命令文は動詞の原形で始めるので、inform を入れて「支払いの前にレジ係に知らせるだけです」とする。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "知らせる(動詞の原形)"
            },
            {
              "label": "B",
              "jp": "知らせるために(to 不定詞)",
              "why": "文頭の To use と同じ形にそろえたくなるが、to inform では述語動詞の無い文になる。"
            },
            {
              "label": "C",
              "jp": "知らせること(動名詞・現在分詞)",
              "why": "-ing 形だけでは命令文の動詞にならない。"
            },
            {
              "label": "D",
              "jp": "知らされた(過去形・過去分詞)",
              "why": "過去形と見ても主語が無く、過去分詞なら「知らされたレジ係」となり文が成り立たない。"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の直前の【3】は「住所と電話番号を書き込む短い用紙に記入してもらう」。(B)「住所が読みやすいように、はっきりと書いてください」を入れると、用紙に住所を書くときの注意が続き、【4】の「そのあとスタッフが梱包する」へと手順が順につながる。the address が【3】の your address を受けている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ショップは平日は午後6時まで開いています。",
              "why": "ショップの話ではあるが、用紙の記入と梱包の手順のあいだに営業時間を入れると流れが切れる。"
            },
            {
              "label": "B",
              "jp": "住所が読みやすいように、はっきりと書いてください。"
            },
            {
              "label": "C",
              "jp": "会員カードの更新もショップでできます。",
              "why": "ショップでできることの話で誘うが、配送の手順とは関係がない。"
            },
            {
              "label": "D",
              "jp": "お品物はすでにその住所に送られています。",
              "why": "【3】の address を受けているように見えるが、まだ梱包の前で、【6】【7】の配送の説明とも矛盾する。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢はつなぎの言葉。直前の【6】は「ほとんどの注文は5営業日以内に届く」、空所の後ろは「荷物が博物館を出る日に追跡番号のメールが届く」。どちらも配送について客が受けられるサービスの説明で、前の情報に後ろの情報を付け足す関係になる。In addition「さらに、加えて」を入れると流れが通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "さらに、加えて"
            },
            {
              "label": "B",
              "jp": "その代わりに",
              "why": "前の内容を打ち消して別のものに替えるときの語。5日以内に届くことの代わりにメールが来るわけではない。"
            },
            {
              "label": "C",
              "jp": "そうでなければ",
              "why": "「5日以内に届かなければ」と読ませたくなるが、メールは荷物が出る日に必ず届くもので、条件の話ではない。"
            },
            {
              "label": "D",
              "jp": "しかしながら",
              "why": "逆接。届く日数とメールの知らせは対立する内容ではない。"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は necessary の派生語。空所は is の後ろで、主語 the order number「注文番号」の状態を表す補語の位置。補語になり、主語の性質を表すのは形容詞なので、necessary「必要な」を入れると「問い合わせの際には注文番号が必要なので、レシートを保管してほしい」となる。【8】の since が理由を表すのにも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "必然的に(副詞)",
              "why": "副詞は be 動詞の補語にならない。is necessarily だけでは何なのかが欠ける。"
            },
            {
              "label": "B",
              "jp": "必要とする(動詞)",
              "why": "is の後ろに動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "必要な(形容詞)"
            },
            {
              "label": "D",
              "jp": "必要性、必需品(名詞)",
              "why": "名詞も補語にはなるが、「注文番号は必需品だ」と言うには a が要り、性質を述べる形容詞の方が合う。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "Information for Passengers: Carry-On Bags\n\n【1】Most North Coast Airways flights use small aircraft with limited space in the cabin. 【2】For this reason, passengers may bring only one small bag on board. 【3】Larger bags will be §135§ at the gate and placed in the hold at no charge. 【4】They will be returned to you when you land. 【5】Bags in the hold cannot be reached during the flight. 【6】§136§, please remove any medicine, keys, and electronic devices before you hand your bag to our staff. 【7】§137§ Passengers traveling with musical instruments should contact us at least 48 hours before departure. 【8】In many cases, a seat can be purchased for the instrument at a §138§ price.",
      "bodyJp": "乗客の皆様へのご案内: 機内持ち込み手荷物\n\n【1】North Coast Airways のほとんどの便は小型機を使用しており、客室の空間が限られています。【2】このため、乗客が機内に持ち込めるのは小さなかばん1つだけです。【3】それより大きなかばんは搭乗口で§135§、無料で貨物室に積まれます。【4】着陸したときにお返しします。【5】貨物室のかばんには、飛行中は手が届きません。【6】§136§、かばんをスタッフにお渡しになる前に、薬、鍵、電子機器を取り出してください。【7】§137§ 楽器をお持ちの乗客の方は、出発の48時間前までにご連絡ください。【8】多くの場合、楽器用の座席を§138§価格でご購入いただけます。",
      "gloss": [
        {
          "w": "carry-on bag",
          "m": "機内持ち込み手荷物"
        },
        {
          "w": "aircraft",
          "m": "航空機"
        },
        {
          "w": "cabin",
          "m": "客室"
        },
        {
          "w": "on board",
          "m": "機内に"
        },
        {
          "w": "gate",
          "m": "搭乗口、ゲート"
        },
        {
          "w": "hold",
          "m": "(飛行機・船の)貨物室"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "electronic device",
          "m": "電子機器"
        },
        {
          "w": "departure",
          "m": "出発"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は動詞の過去分詞。空所は Larger bags will be の後ろで、かばんが搭乗口でどうされるかが入る。後ろに「無料で貨物室に積まれる」、【4】に「着陸したときに返される」とあるので、搭乗口で係員が預かる流れになる。collected「集められる、回収される」を入れると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "集められる、回収される"
            },
            {
              "label": "B",
              "jp": "取り替えられる",
              "why": "大きなかばんが別のかばんに取り替えられるのでは、【4】で「返される」こととも合わない。"
            },
            {
              "label": "C",
              "jp": "購入される",
              "why": "料金の話と結びつけたくなるが、乗客のかばんが搭乗口で買われることはない。at no charge とも合わない。"
            },
            {
              "label": "D",
              "jp": "修理される",
              "why": "かばんに関わる語だが、修理の話は本文に出てこない。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢はつなぎの言葉。直前の【5】は「貨物室のかばんには飛行中は手が届かない」、空所の後ろは「スタッフに渡す前に、薬や鍵、電子機器を取り出してほしい」。手が届かなくなるから、必要な物を先に出しておく、という理由と結果の関係なので、Therefore「そのため」が入る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その代わりに",
              "why": "前の内容を否定して別のものを出すときの語。手が届かないことの代わりに物を出す、という関係ではない。"
            },
            {
              "label": "B",
              "jp": "同様に",
              "why": "同じ種類のことを並べるときの語。後ろは前の文の結果としてのお願いで、似た例ではない。"
            },
            {
              "label": "C",
              "jp": "そのため、したがって"
            },
            {
              "label": "D",
              "jp": "しかしながら",
              "why": "逆接。手が届かないことと物を取り出すお願いは対立していない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "直前の【6】は「かばんを渡す前に、薬、鍵、電子機器を取り出してほしい」。(D)「これらの物は飛行中、お手元に置いておく必要があります」を入れると、These items が【6】の medicine, keys, and electronic devices を受け、取り出してほしい理由を補う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "これらの座席は追加料金でご利用いただけます。",
              "why": "These seats が受ける座席がまだ出ていない。座席の話は【8】で楽器について出てくるもの。"
            },
            {
              "label": "B",
              "jp": "離陸後まもなく飲み物をお出しします。",
              "why": "機内のサービスの話で、手荷物の説明の流れから外れる。"
            },
            {
              "label": "C",
              "jp": "そのあと、かばんは頭上の棚に入れられます。",
              "why": "機内の話なので誘われるが、【3】で大きなかばんは貨物室に積まれるとあり、矛盾する。"
            },
            {
              "label": "D",
              "jp": "これらの物は飛行中、お手元に置いておく必要があります。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "選択肢は reduce の派生語と変化形。空所は冠詞 a と名詞 price のあいだにあり、名詞を前から修飾する位置。「値段が下げられた」という受け身の意味になるので、過去分詞の reduced を入れて a reduced price「割引価格」とする。楽器用の座席を買う客へのご案内として意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "削減、割引(名詞)",
              "why": "名詞を並べた a reduction price という言い方はしない。"
            },
            {
              "label": "B",
              "jp": "下げられた、割り引かれた(過去分詞)"
            },
            {
              "label": "C",
              "jp": "下げている(現在分詞)",
              "why": "分詞なので迷わせるが、-ing では「価格が何かを下げている」と能動の意味になる。価格は下げられる側。"
            },
            {
              "label": "D",
              "jp": "下げる(動詞)",
              "why": "動詞の原形は a と名詞のあいだに置けない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "To: Ji-woo Nam <jnam@cornercupcafe.com>\nFrom: Rosa Medina <rosa@morningloafbakery.com>\nDate: April 3\nSubject: Change to delivery times\n\nDear Mr. Nam,\n\n【1】Thank you for ordering from Morning Loaf Bakery every week. 【2】I am writing to let you know about a change to our delivery §139§. 【3】Starting on May 1, our van will arrive at your café at 7:30 A.M. instead of 6:00 A.M. §140§ 【4】This will allow us to bake larger batches and serve more customers. 【5】We understand that you open at 7:00, so the new time may not be §141§ for you. 【6】If so, we would be happy to deliver your order the evening before. 【7】The bread will stay fresh overnight. 【8】Please §142§ me know which option you prefer by April 20.\n\nSincerely,\n\nRosa Medina\nOwner, Morning Loaf Bakery",
      "bodyJp": "宛先: Ji-woo Nam <jnam@cornercupcafe.com>\n差出人: Rosa Medina <rosa@morningloafbakery.com>\n日付: 4月3日\n件名: 配達時間の変更\n\nNam 様\n\n【1】毎週 Morning Loaf Bakery にご注文いただき、ありがとうございます。【2】配達の§139§の変更についてお知らせしたく、ご連絡しました。【3】5月1日より、当店の車がそちらのカフェに着く時間は、午前6時ではなく7時30分になります。§140§ 【4】これにより、一度に焼く量を増やし、より多くのお客様にお応えできるようになります。【5】そちらは7時に開店されると承知していますので、新しい時間はご都合が§141§かもしれません。【6】その場合は、前日の夕方にご注文の品をお届けいたします。【7】パンは一晩たっても新鮮なままです。【8】4月20日までに、どちらがよいか私に§142§ください。\n\nよろしくお願いいたします。\n\nRosa Medina\nMorning Loaf Bakery 店主",
      "gloss": [
        {
          "w": "delivery",
          "m": "配達"
        },
        {
          "w": "van",
          "m": "(配達用の)小型トラック、バン"
        },
        {
          "w": "instead of ~",
          "m": "~ではなく、~の代わりに"
        },
        {
          "w": "allow A to ~",
          "m": "Aが~できるようにする"
        },
        {
          "w": "batch",
          "m": "1回分(に焼く量)"
        },
        {
          "w": "stay fresh",
          "m": "新鮮なままである"
        },
        {
          "w": "overnight",
          "m": "一晩じゅう"
        },
        {
          "w": "option",
          "m": "選択肢"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は名詞。空所は our delivery ------- で、件名は Change to delivery times「配達時間の変更」。【3】で「5月1日から、到着が午前6時ではなく7時30分になる」と、配達の時間が変わることを述べている。schedule「予定、時間割」を入れると「配達の予定の変更」となり、件名とも【3】とも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "住所",
              "why": "delivery address「配達先の住所」という言い方はあるが、本文で変わるのは時間で、住所ではない。"
            },
            {
              "label": "B",
              "jp": "スタッフ",
              "why": "配達する人が替わるという話は出てこない。"
            },
            {
              "label": "C",
              "jp": "予定、日程"
            },
            {
              "label": "D",
              "jp": "価格",
              "why": "変更のお知らせとしてよくある内容だが、本文に価格の話は無い。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "空所の後ろの【4】は「これにより、一度に焼く量を増やし、より多くの客に応えられるようになる」。This が指すのは、すぐ前で述べられた事柄。(A)「この変更で、パン職人は毎朝より多くの時間を使えるようになります」を入れると、配達を遅らせる→職人の朝の時間が増える→たくさん焼けるという理由のつながりができる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "この変更で、パン職人は毎朝より多くの時間を使えるようになります。"
            },
            {
              "label": "B",
              "jp": "そちらのカフェも来月から早く開店することになります。",
              "why": "時間の話で誘うが、カフェの開店時間はパン屋が決めることではない。【5】の「7時に開店すると承知している」とも合わない。"
            },
            {
              "label": "C",
              "jp": "当店のライ麦パンの価格も上がります。",
              "why": "also で変更を付け足しているように見えるが、値上げでは【4】の「より多く焼ける」につながらない。"
            },
            {
              "label": "D",
              "jp": "ご依頼どおり、5月分のご注文は取り消しました。",
              "why": "5月という日付が【3】と同じで誘うが、【1】で毎週注文してもらっているとあり、取り消しの依頼も出てこない。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は convenient の派生語。空所は may not be の後ろで、主語 the new time「新しい時間」の状態を表す補語の位置。補語になり主語の性質を表すのは形容詞なので、convenient「都合がよい」を入れると「新しい時間は都合がよくないかもしれない」となる。7時開店なのに7時30分に届くという【5】の前半の内容とも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "都合よく(副詞)",
              "why": "副詞は be 動詞の補語にならない。"
            },
            {
              "label": "B",
              "jp": "都合がよい(形容詞)"
            },
            {
              "label": "C",
              "jp": "便利さ、都合(名詞)",
              "why": "convenience は be 動詞の後ろに置けるが、「新しい時間は便利さではない」となり意味が通らない。for you と組むのは形容詞。"
            },
            {
              "label": "D",
              "jp": "便利なもの(名詞の複数形)",
              "why": "複数形の名詞は単数の主語 the new time の補語にならない。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は let の変化形。空所は Please の後ろ。Please で始まる文は命令文なので、動詞の原形が入る。let me know「私に知らせる」は let + 人 + 動詞の原形の形で、Please let me know で「お知らせください」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "知らせること(to 不定詞)",
              "why": "Please の後ろに to 不定詞は置けない。"
            },
            {
              "label": "B",
              "jp": "知らせている(-ing 形)",
              "why": "-ing 形は命令文の動詞にならない。"
            },
            {
              "label": "C",
              "jp": "知らせる(三人称単数現在)",
              "why": "主語が無い命令文で三人称単数の s は付かない。"
            },
            {
              "label": "D",
              "jp": "~させる(動詞の原形)"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "A Quieter Time to Shop\n\n【1】Beginning on Tuesday, October 6, all Midway Grocers stores will hold a \"quiet hour\" every Tuesday from 9:00 to 10:00 A.M. 【2】During this hour, the music in our stores will be turned off, and the lights will be §143§ dimmed. 【3】Staff will also avoid restocking shelves while the aisles are §144§. 【4】§145§ The idea came from several shoppers who find our stores too noisy and crowded. 【5】We tested the quiet hour at one of our branches last spring, and the response was very positive. 【6】§146§, it will now be offered at all twelve of our locations. 【7】We hope it makes shopping more comfortable for everyone.\n\nThe Management",
      "bodyJp": "より静かな買い物の時間\n\n【1】10月6日(火)より、Midway Grocers の全店舗で、毎週火曜日の午前9時から10時まで「静かな時間」を設けます。【2】この1時間は、店内の音楽を止め、照明を§143§暗くします。【3】また、通路が§144§あいだは、スタッフは棚への品出しを控えます。【4】§145§ この考えは、当店が騒がしく混み合いすぎていると感じている何人ものお客様から生まれました。【5】昨年の春に1つの店舗で静かな時間を試したところ、とても好評でした。【6】§146§、今後は12店舗全てで実施します。【7】皆様にとって、お買い物がより快適になることを願っています。\n\n管理部",
      "gloss": [
        {
          "w": "quiet hour",
          "m": "静かな時間"
        },
        {
          "w": "turn off",
          "m": "止める、消す"
        },
        {
          "w": "dim",
          "m": "(明かりを)暗くする"
        },
        {
          "w": "avoid ~ing",
          "m": "~するのを避ける"
        },
        {
          "w": "restock",
          "m": "(棚に)補充する、品出しする"
        },
        {
          "w": "aisle",
          "m": "(店の)通路"
        },
        {
          "w": "crowded",
          "m": "混み合った"
        },
        {
          "w": "branch",
          "m": "支店"
        },
        {
          "w": "response",
          "m": "反応、評判"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は slight の派生語と変化形。空所は will be と dimmed のあいだにあり、過去分詞 dimmed「暗くされる」を修飾する位置。分詞を修飾するのは副詞なので、slightly「少し」を入れると「照明は少し暗くされる」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "軽んじられた(過去形・過去分詞)",
              "why": "be slighted dimmed と過去分詞が2つ並び、形が成り立たない。"
            },
            {
              "label": "B",
              "jp": "わずかな(形容詞)",
              "why": "「わずかな」と意味で選ばれやすいが、形容詞は分詞 dimmed を修飾できない。"
            },
            {
              "label": "C",
              "jp": "わずかなこと(名詞)",
              "why": "名詞は will be と dimmed のあいだに置けない。"
            },
            {
              "label": "D",
              "jp": "少し(副詞)"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は形容詞。【3】は「通路が------なあいだは、スタッフは品出しを控える」。静かな時間は【4】のとおり、騒がしく混み合う店を苦手とする客のためのもの。客が多く通路が混んでいるあいだに品出しをすると、客の邪魔になる。busy「混み合った」を入れると、品出しを控える理由と合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "明るい",
              "why": "【2】の照明の話につられやすいが、照明は暗くすると述べており、通路が明るいことは品出しを控える理由にならない。"
            },
            {
              "label": "B",
              "jp": "混み合った、にぎわった"
            },
            {
              "label": "C",
              "jp": "空いている、誰もいない",
              "why": "客のいない通路なら品出しをしても誰の邪魔にもならず、控える理由が無い。"
            },
            {
              "label": "D",
              "jp": "広い",
              "why": "通路を表す語だが、通路が広いあいだだけという言い方は意味をなさない。"
            }
          ]
        },
        {
          "no": 145,
          "correct": "【2】【3】では、静かな時間に店がすることとして、音楽を止める、照明を暗くする、品出しを控える、と並べている。(C)「店内のアナウンスも最小限にします」を入れると、also が前の工夫に1つ付け足す形になり、音を減らす取り組みとして流れがそろう。後ろの【4】の「騒がしいと感じる客」ともつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "音楽は昨年、お客様に選んでいただきました。",
              "why": "【2】の music につられやすいが、音楽は止めると言っており、誰が選んだかは関係がない。"
            },
            {
              "label": "B",
              "jp": "改装した店舗は来月再開します。",
              "why": "店舗に関わる文だが、改装の話は本文のどこにも出てこない。"
            },
            {
              "label": "C",
              "jp": "店内のアナウンスも最小限にします。"
            },
            {
              "label": "D",
              "jp": "火曜日は通常、1週間で最も忙しい日です。",
              "why": "Tuesday が【1】と同じで誘う。しかし最も忙しい日に静かな時間を置く理由は述べられておらず、工夫を並べる流れにも合わない。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢はつなぎの言葉。直前の【5】は「昨年の春に1店舗で試したところ、とても好評だった」、空所の後ろは「今後は12店舗全てで実施する」。好評だった結果として全店に広げる、という因果の関係なので、As a result「その結果」が入る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その結果"
            },
            {
              "label": "B",
              "jp": "対照的に",
              "why": "2つのものの違いを比べるときの語。1店舗と12店舗を対比しているわけではない。"
            },
            {
              "label": "C",
              "jp": "それでも",
              "why": "前の内容に反して、という逆接。好評だったから広げるのは逆接ではない。"
            },
            {
              "label": "D",
              "jp": "そうでなければ",
              "why": "「好評でなければ全店で行う」となり、因果が逆になる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "To: Daniel Ng <dng@quickmail.com>\nFrom: Lucia Montes <lmontes@mendezinteriors.com>\nDate: September 14\nSubject: Samples for your waiting room\n\nDear Mr. Ng,\n\n【1】Thank you for meeting with Ms. Mendez on Tuesday. 【2】As promised, she has selected three fabric samples for the chairs in your waiting room. 【3】They will be delivered to your office on Friday. 【4】Since your patients will sit on the chairs every day, all three fabrics are very easy to clean. 【5】Please also look at the paint colors she marked in the booklet that is included. 【6】Once you have chosen a fabric and a color, she will prepare a final cost estimate. 【7】Most of our clients make their decision within a week.\n\nBest regards,\n\nLucia Montes\n【8】Assistant to Carmen Mendez, Mendez Interiors",
      "bodyJp": "宛先: Daniel Ng <dng@quickmail.com>\n差出人: Lucia Montes <lmontes@mendezinteriors.com>\n日付: 9月14日\n件名: 待合室用の見本\n\nNg 様\n\n【1】火曜日は Mendez とお会いいただき、ありがとうございました。【2】お約束どおり、Mendez が待合室の椅子用に布地の見本を3点選びました。【3】見本は金曜日に貴院の事務所へお届けします。【4】患者さんが毎日椅子に座られるので、3点ともお手入れがとても簡単な布地です。【5】同封の冊子に Mendez が印をつけた塗装の色も、あわせてご覧ください。【6】布地と色をお選びいただいたら、Mendez が最終的なお見積もりを用意いたします。【7】ほとんどのお客様は1週間以内にお決めになります。\n\nよろしくお願いいたします。\n\nLucia Montes\n【8】Mendez Interiors、Carmen Mendez のアシスタント",
      "gloss": [
        {
          "w": "waiting room",
          "m": "待合室"
        },
        {
          "w": "as promised",
          "m": "約束どおり"
        },
        {
          "w": "fabric",
          "m": "布地、生地"
        },
        {
          "w": "sample",
          "m": "見本"
        },
        {
          "w": "patient",
          "m": "患者"
        },
        {
          "w": "booklet",
          "m": "冊子、小冊子"
        },
        {
          "w": "cost estimate",
          "m": "費用の見積もり"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "Ng さんは誰だと考えられるか。",
          "correct": "メールは内装会社 Mendez Interiors のアシスタントから Ng さんに宛てたもの。【4】に Since your patients will sit on the chairs every day「あなたの患者さんが毎日椅子に座るので」とある。your patients(あなたの患者)と言われる人なので、Ng さんは医師や歯科医など医療に携わる人だと考えられる。件名と【2】の waiting room(待合室)も、診療所の待合室だと考えると話が合う。patients を持つ人を、選択肢では A medical professional と言い換えている。よって、(D)が正解。 patient「患者」 medical professional「医療従事者」",
          "choices": [
            {
              "label": "A",
              "jp": "事務のアシスタント",
              "why": "メールの最後の【8】で Assistant と名乗っているのは、書き手の Montes さんのほう。Ng さんは受け取る側である。"
            },
            {
              "label": "B",
              "jp": "布地の納入業者",
              "why": "布地の見本は【2】で内装会社の Mendez さんが選び、【3】で Ng さんに届けられる。Ng さんは布地を受け取って選ぶ客である。"
            },
            {
              "label": "C",
              "jp": "インテリアデザイナー",
              "why": "内装を手がけるのは Mendez Interiors の Mendez さん。Ng さんは椅子の布地や塗装の色を選んでもらう依頼主である。"
            },
            {
              "label": "D",
              "jp": "医療従事者"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "見本について何が示されているか。",
          "correct": "【4】に Since your patients will sit on the chairs every day, all three fabrics are very easy to clean「患者さんが毎日椅子に座るので、3点とも手入れがとても簡単な布地だ」とある。毎日使われることを考えて、汚れても手入れしやすい布地が選ばれている。sit on the chairs every day を frequent use(頻繁な使用)、easy to clean を suitable(向いている)と言い換えている。よって、(D)が正解。 suitable for ~「~に向いている」 frequent「頻繁な」",
          "choices": [
            {
              "label": "A",
              "jp": "冊子に載っている。",
              "why": "【5】の booklet(冊子)に印がついているのは、布地ではなく塗装の色(paint colors)。布地の見本は実物が届けられる。"
            },
            {
              "label": "B",
              "jp": "火曜日に届く。",
              "why": "Tuesday は【1】で、Ng さんが Mendez さんと会った日。見本が届くのは【3】の Friday である。"
            },
            {
              "label": "C",
              "jp": "Montes さんが選んだ。",
              "why": "【2】の she は Ms. Mendez を指す。見本を選んだのは Mendez さんで、Montes さんはメールを書いたアシスタント。she が誰を指すかを読み飛ばすと引っかかる。"
            },
            {
              "label": "D",
              "jp": "頻繁な使用に向いている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Northview Realty\nOffice Space for Lease\n\n【1】Looking for a new home for your growing business? 【2】We currently have two units available in the Norton Building on Fifth Avenue, just a five-minute walk from Union Station.\n\n【3】Unit 3A: 85 square meters, two private offices, shared kitchen, $2,100 per month\n【4】Unit 5C: 140 square meters, open floor plan, private kitchen, $3,400 per month\n\n【5】Both units include high-speed Internet, cleaning of common areas, and access to a rooftop meeting room. 【6】Parking is available in the building's garage for an additional fee. 【7】Tenants who sign a lease of two years or longer will receive their first month free.\n\n【8】To arrange a viewing, call Ms. Morrow at 555-0147 or visit www.northviewrealty.com/norton.",
      "bodyJp": "Northview Realty\n賃貸オフィス\n\n【1】成長を続ける御社の新しい拠点をお探しですか。【2】現在、Fifth Avenue にある Norton Building で2つの区画をご用意しています。Union Station から徒歩わずか5分です。\n\n【3】3A 区画: 85平方メートル、個室2部屋、共用キッチン、月額2,100ドル\n【4】5C 区画: 140平方メートル、仕切りのない間取り、専用キッチン、月額3,400ドル\n\n【5】どちらの区画にも、高速インターネット、共用部分の清掃、屋上の会議室の利用が含まれます。【6】駐車場は、別料金でビルの車庫をご利用いただけます。【7】2年以上の賃貸契約を結ばれたテナントの方は、最初の1か月分が無料になります。\n\n【8】内覧のご予約は、Morrow(555-0147)にお電話いただくか、www.northviewrealty.com/norton をご覧ください。",
      "gloss": [
        {
          "w": "lease",
          "m": "賃貸借契約、賃貸",
          "star": "★ for lease で「賃貸用の」"
        },
        {
          "w": "unit",
          "m": "(建物の)1区画、1戸"
        },
        {
          "w": "private office",
          "m": "個室"
        },
        {
          "w": "open floor plan",
          "m": "仕切りのない間取り"
        },
        {
          "w": "common area",
          "m": "共用部分"
        },
        {
          "w": "for an additional fee",
          "m": "別料金で"
        },
        {
          "w": "tenant",
          "m": "賃借人、テナント"
        },
        {
          "w": "viewing",
          "m": "(物件の)内覧"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "月々の賃料に含まれていないものは何か。",
          "correct": "NOT 問題なので、含まれるものを本文で1つずつ消していく。【5】に Both units include high-speed Internet, cleaning of common areas, and access to a rooftop meeting room とあり、(D)インターネット、(C)共用部分の清掃、(B)会議室の利用は含まれる。一方、【6】には Parking is available ... for an additional fee「駐車場は別料金で利用できる」とあり、駐車場は賃料とは別に払う。よって、(A)が正解。 additional fee「追加料金」",
          "choices": [
            {
              "label": "A",
              "jp": "駐車スペース"
            },
            {
              "label": "B",
              "jp": "会議室の利用",
              "why": "【5】の access to a rooftop meeting room(屋上の会議室の利用)に当たり、賃料に含まれる。"
            },
            {
              "label": "C",
              "jp": "共用部分の清掃",
              "why": "【5】の cleaning of common areas に当たる。shared areas は common areas の言い換え。"
            },
            {
              "label": "D",
              "jp": "インターネットサービス",
              "why": "【5】の high-speed Internet に当たり、賃料に含まれる。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "3A 区画について何が示唆されているか。",
          "correct": "【3】の3A 区画の説明に two private offices「個室2部屋」とある。一方、【4】の5C 区画は open floor plan(仕切りのない間取り)である。部屋を分けて使いたい会社には、個室のある3A が向いていると考えられる。two private offices を separate rooms と言い換えている。よって、(D)が正解。 suit「~に合う」 separate「別々の」",
          "choices": [
            {
              "label": "A",
              "jp": "5C 区画より広い。",
              "why": "【3】の3A は85平方メートル、【4】の5C は140平方メートルで、3A のほうが狭い。"
            },
            {
              "label": "B",
              "jp": "専用のキッチンがある。",
              "why": "3A のキッチンは【3】の shared kitchen(共用キッチン)。private kitchen があるのは【4】の5C のほう。"
            },
            {
              "label": "C",
              "jp": "最上階にある。",
              "why": "rooftop は【5】の屋上の会議室の話で、両方の区画が使えるもの。3A が何階にあるかは書かれていない。"
            },
            {
              "label": "D",
              "jp": "別々の部屋を必要とする会社に合う。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "Filing a Home Insurance Claim\n\nhttps://www.newhorizoninsurance.com/claims\nHome | Plans | Claims | Contact Us\n\n【1】If your home or belongings have been damaged, you can start a claim online at any time. 【2】First, log in to your account and select \"New Claim.\" 【3】You will be asked to describe what happened and to upload photographs of the damage. 【4】Please do not throw away any damaged items until an adjuster has examined them. 【5】An adjuster will contact you within two business days to arrange a visit.\n\n【6】If the damage needs attention right away, such as a broken window or a leaking roof, you may arrange temporary repairs before the adjuster's visit. 【7】Be sure to keep the receipts. 【8】These costs are usually covered by your policy.",
      "bodyJp": "住宅保険の保険金請求\nhttps://www.newhorizoninsurance.com/claims\nホーム | プラン | 保険金請求 | お問い合わせ\n\n【1】ご自宅や家財が損害を受けた場合は、いつでもオンラインで請求の手続きを始められます。【2】まず、アカウントにログインし、「新規請求」を選んでください。【3】何が起きたかの説明と、損害の写真のアップロードをお願いします。【4】損害を受けた品物は、損害査定人が確認するまで捨てないでください。【5】2営業日以内に損害査定人からご連絡し、訪問の日程を調整します。\n\n【6】窓が割れた、屋根から水が漏れているなど、すぐに手当てが必要な損害の場合は、損害査定人の訪問前に応急の修理を手配していただいてかまいません。【7】領収書は必ず保管しておいてください。【8】この費用は、通常は保険契約で補償されます。",
      "gloss": [
        {
          "w": "claim",
          "m": "(保険金の)請求",
          "star": "★「クレーム(苦情)」の意味ではない"
        },
        {
          "w": "belongings",
          "m": "所持品、家財"
        },
        {
          "w": "adjuster",
          "m": "損害査定人"
        },
        {
          "w": "examine",
          "m": "~を調べる、確認する"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "temporary",
          "m": "一時的な、応急の"
        },
        {
          "w": "cover",
          "m": "(保険が費用を)補償する"
        },
        {
          "w": "policy",
          "m": "保険契約、保険証券"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "客は何をするよう求められているか。",
          "correct": "【4】に Please do not throw away any damaged items until an adjuster has examined them「損害査定人が確認するまで、損害を受けた品物を捨てないでください」とある。捨てずに取っておき、査定人に見てもらうということ。do not throw away ... until an adjuster has examined them を Keep damaged items for inspection と言い換えている。よって、(B)が正解。 inspection「点検、検査」",
          "choices": [
            {
              "label": "A",
              "jp": "2日以内に損害査定人に電話する",
              "why": "【5】の within two business days は、査定人のほうから客に連絡してくる期限。客が電話するのではない。"
            },
            {
              "label": "B",
              "jp": "点検のために損害を受けた品物を取っておく"
            },
            {
              "label": "C",
              "jp": "領収書を会社に郵送する",
              "why": "【7】で求められているのは領収書を keep(保管)することで、郵送しろとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "事務所を直接訪れる",
              "why": "請求は【1】のとおりオンラインで始められ、【5】で査定人が客のところへ visit(訪問)する。客が事務所へ行くのではない。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "Web ページによると、通常、保険契約で補償されるものは何か。",
          "correct": "【6】に、すぐに手当てが必要な損害なら査定人の訪問前に temporary repairs(応急の修理)を手配してよいとある。続く【8】の These costs are usually covered by your policy「この費用は、通常は保険契約で補償される」の These costs は、この応急の修理の費用を指す。temporary repairs を short-term repairs と言い換えている。よって、(A)が正解。 short-term「短期の、一時的な」",
          "choices": [
            {
              "label": "A",
              "jp": "一時的な修理の費用"
            },
            {
              "label": "B",
              "jp": "新しい写真の代金",
              "why": "【3】で写真のアップロードを求められているが、写真の代金が補償されるとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "オンラインアカウントの料金",
              "why": "【2】でアカウントにログインするよう書かれているだけ。料金の話はない。"
            },
            {
              "label": "D",
              "jp": "損害査定人の交通費",
              "why": "査定人が【5】で訪問するとあるが、その交通費の話はない。【8】の These costs は直前の応急修理の費用である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Newton Regional Hospital\nFree Community Health Talks: Spring Series\n\n【1】All talks are held in Conference Room B on the ground floor and begin at 6:30 P.M. 【2】No registration is required, but seating is limited to 40 people.\n\n| 【3】Date | Topic | Speaker |\n| March 4 | Healthy Sleep Habits | Dr. Amir Mahmoud |\n| March 18 | Caring for an Aging Parent | Ms. Hannah Neumann, Social Worker |\n| April 1 | Managing Back Pain at Work | Dr. Yuki Morita |\n| April 15 | Eating Well on a Budget | Ms. Grace Ndiaye, Dietitian |\n\n【4】Please note: The April 1 talk was originally planned for March 25. 【5】Visitors may park free of charge in Lot C during the talks.",
      "bodyJp": "Newton Regional Hospital\n無料の地域健康講座: 春のシリーズ\n\n【1】講座はすべて1階の B 会議室で行い、午後6時30分に始まります。【2】事前の登録は不要ですが、座席は40名までに限られます。\n\n| 【3】日付 | テーマ | 講師 |\n| 3月4日 | 健康的な睡眠の習慣 | Amir Mahmoud 医師 |\n| 3月18日 | 高齢の親の介護 | Hannah Neumann 氏、ソーシャルワーカー |\n| 4月1日 | 職場での腰痛対策 | Yuki Morita 医師 |\n| 4月15日 | 予算内でしっかり食べる | Grace Ndiaye 氏、栄養士 |\n\n【4】ご注意: 4月1日の講座は、当初3月25日に予定されていました。【5】講座の間、来場者は C 駐車場に無料で駐車できます。",
      "gloss": [
        {
          "w": "community",
          "m": "地域"
        },
        {
          "w": "ground floor",
          "m": "1階",
          "star": "★ イギリス英語では first floor が2階になる"
        },
        {
          "w": "registration",
          "m": "登録、申し込み"
        },
        {
          "w": "be limited to ~",
          "m": "~に限られる"
        },
        {
          "w": "aging parent",
          "m": "高齢の親"
        },
        {
          "w": "on a budget",
          "m": "限られた予算で"
        },
        {
          "w": "originally",
          "m": "当初は、もともと"
        },
        {
          "w": "free of charge",
          "m": "無料で"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "講座について何が示されているか。",
          "correct": "【3】の表の日付は、3月4日、3月18日、4月1日、4月15日。どれも14日ずつ離れており、講座は2週間ごとに開かれている。表の日付を順に見比べて、間隔を自分で計算する問題である。よって、(D)が正解。 every two weeks「2週間ごとに」",
          "choices": [
            {
              "label": "A",
              "jp": "別々の部屋で行われる。",
              "why": "【1】に All talks are held in Conference Room B とあり、すべて同じ B 会議室で行われる。"
            },
            {
              "label": "B",
              "jp": "すべて医師が担当する。",
              "why": "【3】の表で Dr. は Mahmoud と Morita の2人だけ。Neumann さんはソーシャルワーカー、Ndiaye さんは栄養士である。"
            },
            {
              "label": "C",
              "jp": "事前の登録が必要である。",
              "why": "【2】に No registration is required とあり、登録は不要。座席が40名までという制限と混同しないこと。"
            },
            {
              "label": "D",
              "jp": "2週間ごとに開かれる。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "Morita 医師の講座について何が示唆されているか。",
          "correct": "【3】の表で、Morita 医師の講座は April 1 である。【4】に The April 1 talk was originally planned for March 25「4月1日の講座は当初3月25日に予定されていた」とある。3月25日から4月1日へ、後ろの日にずらされたことになる。表と注意書きの2か所を結びつける問題。originally planned for March 25 を moved to a later date と言い換えている。よって、(A)が正解。 originally「当初は」",
          "choices": [
            {
              "label": "A",
              "jp": "より後の日に移された。"
            },
            {
              "label": "B",
              "jp": "シリーズの最後の講座である。",
              "why": "最後は【3】の表の April 15 の Ndiaye さんの講座。Morita 医師の講座は3番目である。"
            },
            {
              "label": "C",
              "jp": "駐車許可証が必要である。",
              "why": "【5】に C 駐車場に free of charge(無料)で止められるとあるだけで、許可証の話はない。"
            },
            {
              "label": "D",
              "jp": "ソーシャルワーカーが担当する。",
              "why": "【3】の表で Social Worker は Neumann さん。Morita さんは Dr.(医師)である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Motion Fitness Center\nBring a Friend for Free\n\n【1】This coupon allows one guest to use our facilities free of charge for up to three visits within a 14-day period. 【2】The guest must be accompanied by the member who presents this coupon.\n\n【3】Valid at: Downtown and North End locations\n【4】Not valid: Saturdays and Sundays after 10:00 A.M.\n\n【5】Guests have full access to the weight room, the pool, and all group classes except spinning, which requires advance booking. 【6】Towels are provided at the front desk. 【7】Guests must be at least 18 years old and must show photo identification on their first visit.\n\n【8】If your guest joins Motion Fitness Center within 30 days of the first visit, he or she will receive 50 percent off the first month's fee. 【9】As a thank-you, you will receive a $25 credit toward your next monthly payment.\n\n【10】Expires: August 31",
      "bodyJp": "Motion Fitness Center\nお友達を無料でお連れください\n\n【1】このクーポンで、ゲスト1名様が14日の間に3回まで、当センターの施設を無料でご利用になれます。【2】ゲストは、このクーポンを提示する会員の方と一緒にご来館ください。\n\n【3】ご利用いただける店舗: Downtown 店、North End 店\n【4】ご利用いただけない時間: 土曜日・日曜日の午前10時以降\n\n【5】ゲストは、ウェイトルーム、プール、すべてのグループクラスをご利用いただけます。ただし、事前の予約が必要なスピニングは除きます。【6】タオルはフロントでお渡しします。【7】ゲストは18歳以上で、初回のご来館時に写真付きの身分証明書をご提示いただく必要があります。\n\n【8】ゲストの方が初回のご来館から30日以内に Motion Fitness Center に入会された場合、最初の月の会費が50パーセント引きになります。【9】お礼として、会員の方には次回の月会費に使える25ドル分のクレジットを差し上げます。\n\n【10】有効期限: 8月31日",
      "gloss": [
        {
          "w": "facilities",
          "m": "施設、設備"
        },
        {
          "w": "free of charge",
          "m": "無料で"
        },
        {
          "w": "be accompanied by ~",
          "m": "~と一緒である、~に付き添われる"
        },
        {
          "w": "present",
          "m": "~を提示する"
        },
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "advance booking",
          "m": "事前の予約"
        },
        {
          "w": "photo identification",
          "m": "写真付きの身分証明書"
        },
        {
          "w": "credit",
          "m": "(支払いに使える)クレジット、預かり金"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "このクーポンを受け取ったのは誰だと考えられるか。",
          "correct": "クーポンは、友達を無料で連れて来られるというもの。【2】に The guest must be accompanied by the member who presents this coupon「ゲストは、このクーポンを提示する会員と一緒でなければならない」とある。クーポンを持って来て提示するのは会員である。【8】【9】でも、your guest(あなたのゲスト)が入会すれば you(あなた)にクレジットが付くと、読み手を会員として扱っている。よって、(B)が正解。 member「会員」",
          "choices": [
            {
              "label": "A",
              "jp": "フロントの従業員",
              "why": "【6】の front desk はタオルを渡す場所として出てくるだけ。クーポンは会員が友達を連れて来るためのもの。"
            },
            {
              "label": "B",
              "jp": "フィットネスセンターの会員"
            },
            {
              "label": "C",
              "jp": "スピニングのインストラクター",
              "why": "spinning は【5】で、予約が必要なクラスとして出てくるだけである。"
            },
            {
              "label": "D",
              "jp": "初めて来るゲスト",
              "why": "ゲストはクーポンで招かれる側。【2】のとおり、クーポンを提示するのは会員であり、本文の your guest の your が会員を指す。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "事前に手配しなければならないものは何か。",
          "correct": "【5】で、ゲストはすべてのグループクラスを使えるが、except spinning, which requires advance booking「事前の予約が必要なスピニングは除く」とある。スピニングのクラスは前もって席を予約しなければならない。requires advance booking を must be arranged in advance と言い換えている。よって、(D)が正解。 in advance「事前に」 arrange「~を手配する」",
          "choices": [
            {
              "label": "A",
              "jp": "写真付き身分証明書の確認",
              "why": "【7】で身分証明書の提示は求められているが、初回の来館時にその場で見せるもの。前もって手配するものではない。"
            },
            {
              "label": "B",
              "jp": "プールでの利用",
              "why": "【5】で pool は full access(自由に利用できる)の中に入っている。予約は要らない。"
            },
            {
              "label": "C",
              "jp": "タオルの使用",
              "why": "【6】のとおり、タオルはフロントでもらえる。事前の手配は書かれていない。"
            },
            {
              "label": "D",
              "jp": "スピニングクラスの席"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "ゲストが30日以内に会員になると、何が起こるか。",
          "correct": "【8】で、ゲストが30日以内に入会すれば、ゲストの最初の月の会費が半額になる。続く【9】に As a thank-you, you will receive a $25 credit toward your next monthly payment「お礼として、あなたは次回の月会費に使える25ドル分のクレジットを受け取る」とある。この you はクーポンを受け取った会員、つまりゲストを招いた人である。月会費が25ドル分安くなることを save money と言い換えている。よって、(B)が正解。 credit「クレジット」 save money「お金を節約する」",
          "choices": [
            {
              "label": "A",
              "jp": "ゲストが25ドルのクレジットを受け取る。",
              "why": "【9】の you は、クーポンを受け取った会員を指す。ゲストがもらえるのは【8】の初月50パーセント引きのほう。you を「ゲスト」と取り違えると選んでしまう。"
            },
            {
              "label": "B",
              "jp": "ゲストを招待した会員がお金を節約できる。"
            },
            {
              "label": "C",
              "jp": "ゲストは1か月間何も払わない。",
              "why": "【8】は最初の月の会費が50 percent off(半額)になるということ。無料ではない。"
            },
            {
              "label": "D",
              "jp": "両方に無料のタオルが渡される。",
              "why": "タオルは【6】でフロントで渡されると書かれているだけで、入会の特典ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "Maple Valley Music Festival: Seasonal Positions\n\n【1】The Maple Valley Music Festival returns to Lincoln Park from July 10 to July 26. 【2】We are hiring temporary staff for the positions below. 【3】All new staff must attend a training session on July 8.\n\nStage Assistant\n【4】Help set up and take down equipment between performances. 【5】Must be able to lift 20 kilograms. 【6】Previous experience with sound equipment is an advantage.\n\nTicket Office Clerk\n【7】Sell tickets, answer questions from visitors, and handle refunds. 【8】Must be comfortable working with cash and a computer. 【9】Shifts begin at 11:00 A.M.\n\nVolunteer Coordinator\n【10】Assign tasks to our team of more than 80 volunteers and keep track of their hours. 【11】At least two years of experience in managing people is required.\n\n【12】All staff receive free meals during their shifts and two passes for the final weekend. 【13】To apply, send a résumé to jobs@maplevalleyfest.org by June 15.",
      "bodyJp": "Maple Valley 音楽祭: 期間限定の職種\n\n【1】Maple Valley 音楽祭が、7月10日から7月26日まで Lincoln Park に戻ってきます。【2】以下の職種で臨時スタッフを募集しています。【3】新しいスタッフは全員、7月8日の研修会に参加しなければなりません。\n\nステージアシスタント\n【4】公演の合間に機材の設営と撤去を手伝う。【5】20キログラムを持ち上げられること。【6】音響機材の経験があれば有利。\n\nチケット売り場係\n【7】チケットの販売、来場者からの質問への対応、払い戻しの処理を行う。【8】現金とコンピューターの扱いに慣れていること。【9】勤務は午前11時から。\n\nボランティアのまとめ役\n【10】80名を超えるボランティアチームに仕事を割り振り、勤務時間を記録する。【11】人を管理する仕事の経験が2年以上必要。\n\n【12】スタッフは全員、勤務中の食事が無料になり、最終週末の入場券を2枚受け取れます。【13】応募するには、6月15日までに履歴書を jobs@maplevalleyfest.org にお送りください。",
      "gloss": [
        {
          "w": "seasonal",
          "m": "季節限定の、期間限定の"
        },
        {
          "w": "temporary staff",
          "m": "臨時スタッフ"
        },
        {
          "w": "set up / take down",
          "m": "設営する / 撤去する"
        },
        {
          "w": "be an advantage",
          "m": "有利になる"
        },
        {
          "w": "handle",
          "m": "~を処理する、扱う"
        },
        {
          "w": "assign",
          "m": "~を割り当てる"
        },
        {
          "w": "keep track of ~",
          "m": "~を記録する、把握する"
        },
        {
          "w": "pass",
          "m": "入場券、通行証"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "すべての職種に求められていることは何か。",
          "correct": "それぞれの職種の条件は職種の段落ごとに違うので、全員に共通することを探す。冒頭の【3】に All new staff must attend a training session on July 8「新しいスタッフは全員、7月8日の研修会に参加しなければならない」とある。職種を問わず全員が求められているのはこれだけ。attend a training session を Attending a training session とそのまま使っている。よって、(D)が正解。 training session「研修会」",
          "choices": [
            {
              "label": "A",
              "jp": "現金を扱うこと",
              "why": "【8】の cash は、チケット売り場係だけの条件である。"
            },
            {
              "label": "B",
              "jp": "重い機材を持ち上げること",
              "why": "【5】の20キログラムを持ち上げる条件は、ステージアシスタントだけのもの。"
            },
            {
              "label": "C",
              "jp": "人を管理した経験",
              "why": "【11】の managing people の経験は、ボランティアのまとめ役だけに求められる。"
            },
            {
              "label": "D",
              "jp": "研修会に参加すること"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "第3段落・2行目の \"handle\" に最も意味が近いのは",
          "correct": "\"handle\" は、チケット売り場係の仕事を説明する【7】の handle refunds にある。チケットの販売や質問への対応と並んで、払い戻しを「処理する」という意味で使われている。手で持つという意味ではなく、手続きをこなすという意味なので、process(~を処理する)が最も近い。よって、(A)が正解。 refund「払い戻し」 process「~を処理する」",
          "choices": [
            {
              "label": "A",
              "jp": "~を処理する"
            },
            {
              "label": "B",
              "jp": "~に触れる",
              "why": "handle には「手で触る」の意味もあるが、払い戻しは手で触るものではない。handle = 取っ手、手で扱うという連想で選ぶと外す。"
            },
            {
              "label": "C",
              "jp": "~を運ぶ",
              "why": "機材を運ぶのは【4】のステージアシスタントの仕事。払い戻しは運ぶものではない。"
            },
            {
              "label": "D",
              "jp": "~を設計する",
              "why": "refunds を design(設計)するという言い方は成り立たない。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "音楽祭について何が示唆されているか。",
          "correct": "ボランティアのまとめ役の説明【10】に Assign tasks to our team of more than 80 volunteers「80名を超えるボランティアのチームに仕事を割り振る」とある。80人以上のボランティアがいて、その人たちを管理する専用の係まで雇っているので、音楽祭は多くのボランティアに支えられていると考えられる。more than 80 volunteers を a large number of volunteers と言い換えている。よって、(D)が正解。 depend on ~「~に頼る」",
          "choices": [
            {
              "label": "A",
              "jp": "出演者に研修を行う。",
              "why": "【3】の研修会は、新しく雇われるスタッフのためのもの。出演者向けではない。"
            },
            {
              "label": "B",
              "jp": "1回の週末だけ続く。",
              "why": "【1】のとおり、音楽祭は7月10日から26日まで続く。【12】の final weekend は最後の週末のことで、期間全体ではない。"
            },
            {
              "label": "C",
              "jp": "すべての来場者に食事を出す。",
              "why": "【12】で食事が無料になるのは、勤務中のスタッフ。来場者ではない。"
            },
            {
              "label": "D",
              "jp": "多くのボランティアに頼っている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Sara Nunes (4:02 P.M.)\n【1】Kevin, I'm still at the town council meeting. They haven't voted on the new parking rules yet.\n\nKevin Molloy (4:04 P.M.)\n【2】The page has to go to the printer at 6:00. How long do you think it'll take?\n\nSara Nunes (4:05 P.M.)\n【3】Hard to say. About twenty residents have signed up to speak.\n\nKevin Molloy (4:07 P.M.)\n【4】Then let's keep the story short for the print edition. Send me what you have by 5:30.\n\nSara Nunes (4:08 P.M.)\n【5】OK. I'll write it as if the vote hasn't happened.\n\nKevin Molloy (4:09 P.M.)\n【6】Good. We can post the result on our Web site tonight.\n\nSara Nunes (4:11 P.M.)\n【7】Should I ask Tom to come over? I could use a few photos of the crowd.\n\nKevin Molloy (4:12 P.M.)\n【8】He's covering the soccer final. I'll see what I can do.",
      "bodyJp": "Sara Nunes (午後4時02分)\n【1】Kevin、まだ町議会の会議にいるの。新しい駐車規則の採決は、まだされていないわ。\n\nKevin Molloy (午後4時04分)\n【2】紙面は6時に印刷所に回さないといけない。どれくらいかかりそう?\n\nSara Nunes (午後4時05分)\n【3】何とも言えないわ。住民が20人くらい発言の申し込みをしているの。\n\nKevin Molloy (午後4時07分)\n【4】それなら、紙面版の記事は短くしよう。5時30分までに、そこまでの分を送ってくれ。\n\nSara Nunes (午後4時08分)\n【5】わかった。採決はまだ行われていない前提で書くわ。\n\nKevin Molloy (午後4時09分)\n【6】いいね。結果は今夜、うちの Web サイトに載せればいい。\n\nSara Nunes (午後4時11分)\n【7】Tom に来てもらうよう頼んだほうがいい? 集まった人たちの写真が何枚かほしいの。\n\nKevin Molloy (午後4時12分)\n【8】彼はサッカーの決勝を取材しているんだ。何とかできるか、やってみるよ。",
      "gloss": [
        {
          "w": "town council",
          "m": "町議会"
        },
        {
          "w": "vote on ~",
          "m": "~について採決する"
        },
        {
          "w": "go to the printer",
          "m": "印刷所に回る"
        },
        {
          "w": "sign up to do",
          "m": "~することを申し込む"
        },
        {
          "w": "print edition",
          "m": "紙面版、印刷版"
        },
        {
          "w": "could use ~",
          "m": "~があるとありがたい"
        },
        {
          "w": "cover",
          "m": "~を取材する、報道する"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "Nunes さんは誰だと考えられるか。",
          "correct": "【1】で Nunes さんは町議会の会議に来ており、採決を待っている。【4】で Molloy さんに the story(記事)を5時30分までに送るよう頼まれ、【5】で I'll write it「それを書く」と答えている。会議に出向いて記事を書く人なので、新聞の記者だと考えられる。【2】の go to the printer、【4】の print edition からも、2人が新聞社で働いていることが分かる。よって、(C)が正解。 story「記事」 reporter「記者」",
          "choices": [
            {
              "label": "A",
              "jp": "地元の住民",
              "why": "【3】の residents(住民)は、会議で発言を申し込んでいる人たち。Nunes さんはその様子を記事にする側である。"
            },
            {
              "label": "B",
              "jp": "写真家",
              "why": "【7】で Nunes さんは写真がほしいので Tom に来てもらうかと聞いている。写真を撮るのは Tom のほうだと考えられる。"
            },
            {
              "label": "C",
              "jp": "記者"
            },
            {
              "label": "D",
              "jp": "町議会の議員",
              "why": "Nunes さんは【1】で採決がまだだと伝えているだけで、採決に加わってはいない。【5】で記事を書くと言っている。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "新聞社の Web サイトに載ると考えられるものは何か。",
          "correct": "【5】で Nunes さんは、紙面版の記事は採決がまだ行われていない前提で書くと言う。それを受けて【6】で Molloy さんが We can post the result on our Web site tonight「結果は今夜 Web サイトに載せればいい」と答えている。the result は、町議会の駐車規則の採決の結果である。the result を The outcome of a vote と言い換えている。よって、(D)が正解。 post「~を掲載する」 outcome「結果」",
          "choices": [
            {
              "label": "A",
              "jp": "発言者の一覧",
              "why": "【3】で約20人の住民が発言を申し込んでいるとあるが、その一覧を載せるという話はない。"
            },
            {
              "label": "B",
              "jp": "サッカーの試合の写真",
              "why": "【8】の soccer final は Tom が取材している別の仕事。Web サイトに載せる話とは結びついていない。"
            },
            {
              "label": "C",
              "jp": "新しい印刷の日程",
              "why": "【2】の6時の締め切りは今日の紙面の話で、Web に載せるものではない。"
            },
            {
              "label": "D",
              "jp": "採決の結果"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "午後4時12分に Molloy さんが \"I'll see what I can do\" と書いているのは、何を意図していると考えられるか。",
          "correct": "【7】で Nunes さんは、群衆の写真がほしいので Tom に来てもらうよう頼むべきかと聞く。【8】で Molloy さんは He's covering the soccer final「彼はサッカーの決勝を取材している」と、Tom はすぐには行けないと伝えたうえで、I'll see what I can do「何ができるかやってみる」と言っている。Tom が無理でも、写真を手に入れる方法を何とか探してみる、という意味になる。He will try to arrange for photos と言い換えている。よって、(A)が正解。 arrange for ~「~を手配する」",
          "choices": [
            {
              "label": "A",
              "jp": "写真を手配しようとする。"
            },
            {
              "label": "B",
              "jp": "自分でサッカーの試合を取材する。",
              "why": "【8】でサッカーの決勝を取材しているのは Tom。Molloy さんが取材に行くという話はない。"
            },
            {
              "label": "C",
              "jp": "印刷の締め切りを動かす。",
              "why": "締め切りの話は【2】【4】で済んでおり、記事を短くすることで対応が決まっている。4時12分は写真の話への返事である。"
            },
            {
              "label": "D",
              "jp": "記事を短くする。",
              "why": "記事を短くすることは【4】ですでに決まっている。直前の【7】の質問は写真についてである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Nexa Software\n2200 Mission Street, Suite 400\nSan Francisco, CA 94110\n\nMay 2\n\nMs. Helen Mazur\nMazur Accounting Group\nSan Mateo, CA 94401\n\nDear Ms. Mazur,\n\n【1】Thank you for using TimeDesk, our appointment software, for the past six years. 【2】I am writing to let you know that we will stop supporting version 4 of the program on September 30. — [1] — 【3】After that date, we will no longer release security updates for it, and our help desk will not be able to answer questions about it.\n\n【4】Your office currently uses version 4 on five computers. 【5】Upgrading to version 6 is free for customers whose licenses were purchased before 2020, and that includes yours. — [2] — 【6】The new version also allows clients to book and cancel appointments through a mobile app. 【7】This has reduced phone calls for many of our customers.\n\n【8】The upgrade takes about an hour per computer. — [3] — 【9】Our technicians can install it on a weekday evening or on a Saturday so that your work is not interrupted. 【10】To schedule a visit, please contact your account representative, Mr. Omar Nasser, at 555-0193.\n\n— [4] — 【11】We look forward to serving you for many more years.\n\nSincerely,\n\nJulia Mertens\nCustomer Relations Director",
      "bodyJp": "Nexa Software\n2200 Mission Street, Suite 400\nSan Francisco, CA 94110\n\n5月2日\n\nHelen Mazur 様\nMazur Accounting Group\nSan Mateo, CA 94401\n\nMazur 様\n\n【1】この6年間、当社の予約管理ソフト TimeDesk をご利用いただき、ありがとうございます。【2】このプログラムのバージョン4のサポートを9月30日に終了することをお知らせいたします。 — [1] — 【3】それ以降は、バージョン4のセキュリティ更新を提供せず、ヘルプデスクでもバージョン4についてのご質問にお答えできなくなります。\n\n【4】貴社では現在、5台のコンピューターでバージョン4をお使いです。【5】2020年より前にライセンスを購入されたお客様は、バージョン6への切り替えが無料で、貴社もこれに該当します。 — [2] — 【6】新しいバージョンでは、顧客の方がモバイルアプリで予約を入れたり取り消したりすることもできます。【7】これによって、多くのお客様で電話の件数が減っています。\n\n【8】切り替えには、コンピューター1台につき約1時間かかります。 — [3] — 【9】業務の妨げにならないよう、当社の技術者が平日の夜か土曜日にインストールいたします。【10】訪問の日程を決めるには、担当営業の Omar Nasser(555-0193)にご連絡ください。\n\n— [4] — 【11】今後も長くお付き合いいただけることを楽しみにしております。\n\n敬具\n\nJulia Mertens\n顧客対応部長",
      "gloss": [
        {
          "w": "appointment",
          "m": "予約、約束"
        },
        {
          "w": "support",
          "m": "~をサポートする、保守する"
        },
        {
          "w": "release",
          "m": "~を提供する、公開する"
        },
        {
          "w": "security update",
          "m": "セキュリティ更新"
        },
        {
          "w": "upgrade",
          "m": "上位版への切り替え(をする)"
        },
        {
          "w": "license",
          "m": "(ソフトの)使用許諾、ライセンス"
        },
        {
          "w": "interrupt",
          "m": "~を妨げる、中断させる"
        },
        {
          "w": "account representative",
          "m": "顧客担当者、担当営業"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "Mertens さんはなぜ手紙を書いたのか。",
          "correct": "手紙の目的は冒頭に来る。【1】のお礼に続けて、【2】に I am writing to let you know that we will stop supporting version 4 of the program on September 30「プログラムのバージョン4のサポートを9月30日に終了することを知らせるために書いている」とある。I am writing to ~ は目的を述べる決まった言い方。stop supporting version 4 を the end of support for a product と言い換えている。よって、(B)が正解。 announce「~を知らせる」",
          "choices": [
            {
              "label": "A",
              "jp": "新しいライセンスの支払いを求めるため",
              "why": "【5】のとおり、Mazur さんの会社はバージョン6への切り替えが無料。支払いを求めてはいない。"
            },
            {
              "label": "B",
              "jp": "製品のサポートの終了を知らせるため"
            },
            {
              "label": "C",
              "jp": "新しい担当営業を紹介するため",
              "why": "【10】で担当営業の Nasser さんの名前は出てくるが、訪問の日程を決める連絡先として出てくるだけ。新しく担当になったとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "セキュリティの問題を報告するため",
              "why": "【3】の security updates は、サポート終了後は更新を出さないという話。問題が起きたと報告しているのではない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "Mazur さんの会社について何が示唆されているか。",
          "correct": "【5】に Upgrading to version 6 is free for customers whose licenses were purchased before 2020, and that includes yours「2020年より前にライセンスを買った客は切り替えが無料で、あなたの会社もそれに含まれる」とある。yours が無料の対象に含まれるということは、Mazur さんの会社は2020年より前にライセンスを買ったことになる。よって、(C)が正解。 purchase「~を購入する」",
          "choices": [
            {
              "label": "A",
              "jp": "すでにモバイルアプリを使っている。",
              "why": "【6】のモバイルアプリは、新しいバージョン6でできるようになること。Mazur さんの会社が使っているのはバージョン4である。"
            },
            {
              "label": "B",
              "jp": "コンピューターを6台持っている。",
              "why": "【4】のとおり、バージョン4を使っているのは five computers(5台)。six は【1】の利用年数の six years である。"
            },
            {
              "label": "C",
              "jp": "2020年より前にライセンスを買った。"
            },
            {
              "label": "D",
              "jp": "土曜日に営業している。",
              "why": "【9】の Saturday は、技術者がインストールに来られる日。業務の妨げにならないよう選ぶ日なので、むしろ休みの日だと考えられる。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "Mazur さんの会社のコンピューターをすべて切り替えるのに、どれくらいかかると考えられるか。",
          "correct": "2つの情報を組み合わせて計算する。【8】に The upgrade takes about an hour per computer「切り替えにはコンピューター1台につき約1時間かかる」とある。【4】によると、Mazur さんの会社ではバージョン4を five computers(5台)で使っている。1時間×5台で、約5時間かかる。よって、(B)が正解。 per「~につき」",
          "choices": [
            {
              "label": "A",
              "jp": "約1時間",
              "why": "【8】の an hour は、コンピューター1台あたりの時間。全部で何台あるかを掛けていない。"
            },
            {
              "label": "B",
              "jp": "約5時間"
            },
            {
              "label": "C",
              "jp": "約6時間",
              "why": "6は【1】の six years(利用年数)やバージョン6から来る数字で、コンピューターの台数ではない。"
            },
            {
              "label": "D",
              "jp": "約10時間",
              "why": "本文から10という数字は出てこない。【4】の5台に1台1時間を掛けると5時間である。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「このバージョンは、今お使いのものよりはるかに速く動きます。」",
          "correct": "挿入文の This version は、直前で新しいバージョンが話題になっていることを前提とする。また the one you are using now(今使っているもの)と比べているので、新旧2つのバージョンが出てきたあとに入る。【5】でバージョン6への切り替えが無料だと述べたあとの[2]に入れると、This version がバージョン6を指す。続く【6】の The new version also allows ...(新しいバージョンでは~もできる)の also が、速さに加えてもう1つの利点を挙げる形になり、うまくつながる。よって、(B)が正解。 run「(ソフトが)動く」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前の【2】で話題になっているのはサポートが終わるバージョン4。This version がバージョン4を指すことになり、今使っているものと比べる意味が通らない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3]の前の【8】は切り替えにかかる時間、後ろの【9】はインストールの日程の話。ここに速さの話を入れると、作業の段取りの説明が途切れる。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]は結びのあいさつ【11】の前。担当営業への連絡を頼んだあとに、急に製品の性能の話に戻ることになる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Local Printer Expands Into Packaging\nBy Peter Mwangi\n\n【1】DAYTON (June 8)—Monarch Printing, which has produced brochures, catalogs, and business cards for Dayton companies since 1987, is entering a new business. 【2】Starting next month, the company will also design and print custom boxes and bags for retailers and restaurants. — [1] —\n\n【3】The change follows a sharp drop in orders for printed catalogs, which made up nearly half of Monarch's sales ten years ago. 【4】\"Most of our customers now send their catalogs by e-mail,\" said company president Ruth Matsumoto. 【5】\"However, they still need to ship their products in something.\" — [2] —\n\n【6】To prepare, Monarch has purchased two new machines that can cut and fold heavy cardboard. 【7】The machines were installed in March at the company's warehouse on Webster Road. 【8】Ms. Matsumoto said the company will hire twelve additional workers to operate them. — [3] —\n\n【9】Several local businesses have already placed orders. 【10】Molina Coffee Roasters, for example, will begin selling its coffee beans in Monarch's boxes in August. — [4] — 【11】Businesses interested in the new service can request free samples at www.monarchprinting.com/packaging.",
      "bodyJp": "地元の印刷会社が包装の分野へ進出\nPeter Mwangi 記\n\n【1】DAYTON(6月8日)— 1987年から Dayton の企業向けにパンフレット、カタログ、名刺を作ってきた Monarch Printing が、新しい事業に乗り出す。【2】来月から、小売店や飲食店向けに、注文に応じた箱や袋のデザインと印刷も手がける。 — [1] —\n\n【3】この転換は、印刷されたカタログの注文が大きく減ったことを受けたものだ。10年前、カタログは Monarch の売り上げのほぼ半分を占めていた。【4】「今ではほとんどのお客様が、カタログを E メールで送っています」と社長の Ruth Matsumoto 氏は言う。【5】「それでも、商品を送るには何かに入れなければなりません」 — [2] —\n\n【6】準備のため、Monarch は厚いボール紙を切って折ることのできる新しい機械を2台購入した。【7】機械は3月に、Webster Road にある同社の倉庫に設置された。【8】Matsumoto 氏によると、同社は機械を動かすために従業員を12人増やす予定だ。 — [3] —\n\n【9】すでにいくつかの地元企業が注文を出している。【10】たとえば Molina Coffee Roasters は、8月から Monarch の箱に入れてコーヒー豆を販売し始める。 — [4] — 【11】この新しいサービスに関心のある企業は、www.monarchprinting.com/packaging で無料の見本を申し込める。",
      "gloss": [
        {
          "w": "expand into ~",
          "m": "~に事業を広げる"
        },
        {
          "w": "packaging",
          "m": "包装、梱包材"
        },
        {
          "w": "custom",
          "m": "注文に応じて作った、特注の"
        },
        {
          "w": "retailer",
          "m": "小売業者"
        },
        {
          "w": "sharp drop",
          "m": "急激な減少"
        },
        {
          "w": "make up ~",
          "m": "~を占める"
        },
        {
          "w": "cardboard",
          "m": "ボール紙、段ボール"
        },
        {
          "w": "place an order",
          "m": "注文を出す"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "記事は主に何についてか。",
          "correct": "記事の主題は冒頭に来る。【1】に Monarch Printing ... is entering a new business「Monarch Printing が新しい事業に乗り出す」とあり、【2】でその中身が、小売店や飲食店向けの箱や袋のデザインと印刷だと説明されている。以下の段落も、この新事業の理由と準備と反響の話である。entering a new business を adding a new service と言い換えている。よって、(C)が正解。 add「~を加える」",
          "choices": [
            {
              "label": "A",
              "jp": "地元の飲食店の売り上げの減少",
              "why": "【3】で減ったのは、Monarch へのカタログの注文。飲食店の売り上げが減ったという話ではない。restaurants は【2】の新しい客として出てくる。"
            },
            {
              "label": "B",
              "jp": "Dayton でのコーヒー店の開店",
              "why": "【10】の Molina Coffee Roasters は、新しい箱を注文した客の例。開店の話ではない。"
            },
            {
              "label": "C",
              "jp": "新しいサービスを加える会社"
            },
            {
              "label": "D",
              "jp": "新しい倉庫へ移る印刷会社",
              "why": "【7】の倉庫は新しい機械を置いた場所。移転するという話はない。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "印刷されたカタログについて何が示唆されているか。",
          "correct": "【3】に The change follows a sharp drop in orders for printed catalogs「この転換は、印刷されたカタログの注文が大きく減ったことを受けたものだ」とある。【4】でも、今ではほとんどの客がカタログを E メールで送ると社長が話している。注文する会社が前より少なくなっているということ。a sharp drop in orders を Fewer businesses order them than before と言い換えている。よって、(D)が正解。 fewer「より少ない」",
          "choices": [
            {
              "label": "A",
              "jp": "今では Monarch の売り上げの半分を占めている。",
              "why": "【3】で売り上げのほぼ半分を占めていたのは ten years ago(10年前)。今は注文が大きく減っている。時を表す語を読み落とすと引っかかる。"
            },
            {
              "label": "B",
              "jp": "すべての箱に同封される。",
              "why": "カタログを箱に入れるという話は本文にない。箱は【10】のように商品を入れるためのもの。"
            },
            {
              "label": "C",
              "jp": "ボール紙に印刷される。",
              "why": "【6】の cardboard は、新しい機械で切って折る箱の材料。カタログの紙の話ではない。"
            },
            {
              "label": "D",
              "jp": "以前より注文する会社が減っている。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "記事によると、Monarch Printing は何をする予定か。",
          "correct": "【8】に Ms. Matsumoto said the company will hire twelve additional workers to operate them「同社は機械を動かすために従業員を12人増やす予定だ」とある。will hire twelve additional workers を Increase the size of its staff(従業員の数を増やす)と言い換えている。よって、(A)が正解。 hire「~を雇う」 additional「追加の」",
          "choices": [
            {
              "label": "A",
              "jp": "従業員の数を増やす"
            },
            {
              "label": "B",
              "jp": "裁断機を2台購入する",
              "why": "【6】の has purchased は現在完了で、機械はもう買ってある。【7】のとおり3月に設置済みなので、これからの予定ではない。"
            },
            {
              "label": "C",
              "jp": "名刺の印刷をやめる",
              "why": "【2】は箱や袋の印刷も also(加えて)手がけるという話。今の仕事をやめるとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "2つめの倉庫を開く",
              "why": "【7】に出てくるのは今ある Webster Road の倉庫だけ。倉庫を増やす話はない。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「その一部は、新しい夜間勤務で働く予定だ。」",
          "correct": "挿入文の Some of them(そのうちの何人か)の them は、直前に複数の人が出てきていることを前提とする。また work on a new night shift(夜間勤務で働く)とあるので、働く人の話でなければならない。【8】の the company will hire twelve additional workers(従業員を12人増やす)の直後の[3]に入れると、them が12人の新しい従業員を指し、その一部が夜間に働くという自然な流れになる。よって、(C)が正解。 shift「勤務時間帯」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前の【2】に出てくる複数の名詞は retailers and restaurants(小売店や飲食店)。客の店が Monarch の夜間勤務で働くことはない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2]の前の【4】【5】に出てくる they は Monarch の客。客が夜間勤務で働くというのはおかしい。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前は Molina Coffee Roasters の注文の例。ここに入れると、them が指す働き手がいない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "To: All warehouse staff\nFrom: Victor Navarro, Operations Manager\nDate: November 3\nSubject: Holiday season schedule\n\n【1】As in previous years, the number of shipments we handle rises sharply between mid-November and the end of December. 【2】To keep up with demand, we will make several changes during this period.\n\n【3】First, the warehouse will open at 5:00 A.M. instead of 6:00 A.M., starting on November 17. 【4】Employees on the morning shift will start one hour earlier and finish one hour earlier.\n\n【5】Second, we have hired 15 temporary workers through a local staffing agency. 【6】They will begin on November 10 and will spend their first week working alongside experienced staff. 【7】Each of you may be asked to train one of them.\n\n【8】Third, requests for time off between November 24 and December 31 will be approved only in special cases. 【9】If you have already received approval for a vacation during that period, it will not be affected.\n\n【10】Please direct any questions to your shift supervisor.",
      "bodyJp": "宛先: 倉庫の全スタッフ\n差出人: Victor Navarro、業務部長\n日付: 11月3日\n件名: 繁忙期の勤務予定\n\n【1】例年どおり、11月中旬から12月末にかけて、私たちが扱う出荷の数が大きく増えます。【2】需要に追いつくため、この期間中はいくつかの変更を行います。\n\n【3】第一に、11月17日から、倉庫を午前6時ではなく午前5時に開けます。【4】朝番の従業員は、1時間早く始業し、1時間早く終業します。\n\n【5】第二に、地元の人材派遣会社を通じて、臨時の作業員を15人雇いました。【6】臨時作業員は11月10日に働き始め、最初の1週間は経験のあるスタッフと一緒に作業します。【7】皆さんにはそれぞれ、そのうち1人の指導をお願いすることがあります。\n\n【8】第三に、11月24日から12月31日までの休暇の申請は、特別な場合にしか認めません。【9】この期間の休暇の承認をすでに受けている場合、その休暇に影響はありません。\n\n【10】ご質問は、各シフトの監督者にお寄せください。",
      "gloss": [
        {
          "w": "operations manager",
          "m": "業務部長、運営責任者"
        },
        {
          "w": "shipment",
          "m": "出荷、発送品"
        },
        {
          "w": "keep up with ~",
          "m": "~に追いつく、遅れずについていく"
        },
        {
          "w": "demand",
          "m": "需要"
        },
        {
          "w": "staffing agency",
          "m": "人材派遣会社"
        },
        {
          "w": "alongside ~",
          "m": "~と一緒に、~と並んで"
        },
        {
          "w": "time off",
          "m": "休暇、休み"
        },
        {
          "w": "direct A to B",
          "m": "A を B に向ける、問い合わせる"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "連絡メモの目的は何か。",
          "correct": "【1】で11月中旬から12月末にかけて出荷が大きく増えると述べ、【2】で To keep up with demand, we will make several changes during this period「需要に追いつくため、この期間中にいくつかの変更を行う」と続けている。そのあと First, Second, Third と変更の中身を説明している。shipments ... rises sharply の時期を a busy period と言い換えている。よって、(B)が正解。 busy period「繁忙期」",
          "choices": [
            {
              "label": "A",
              "jp": "倉庫の開設を知らせるため",
              "why": "【3】の the warehouse will open は、倉庫を朝何時に開けるかという話。新しい倉庫ができるのではない。open という語だけで選ぶと引っかかる。"
            },
            {
              "label": "B",
              "jp": "忙しい時期に向けた変更を説明するため"
            },
            {
              "label": "C",
              "jp": "新しいシフト監督者を紹介するため",
              "why": "shift supervisor は【10】で、質問の問い合わせ先として出てくるだけ。"
            },
            {
              "label": "D",
              "jp": "残業の希望者を募るため",
              "why": "残業の希望者を募る話はない。人手は【5】のとおり臨時作業員を雇って補っている。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "臨時の作業員が経験のあるパートナーなしで働き始めるのは、いつだと考えられるか。",
          "correct": "【6】に They will begin on November 10 and will spend their first week working alongside experienced staff「11月10日に働き始め、最初の1週間は経験のあるスタッフと一緒に作業する」とある。11月10日からの1週間が終わると、11月17日からは1人で働くことになる。本文にない日付を自分で計算する問題で、17日は【3】で倉庫が早く開き始める日とも重なる。よって、(C)が正解。 alongside「~と一緒に」",
          "choices": [
            {
              "label": "A",
              "jp": "11月3日",
              "why": "11月3日はメモの Date 欄にある、このメモが出された日。臨時作業員はまだ働き始めていない。"
            },
            {
              "label": "B",
              "jp": "11月10日",
              "why": "【6】の November 10 は働き始める日。最初の1週間は経験のあるスタッフと一緒なので、まだ1人ではない。"
            },
            {
              "label": "C",
              "jp": "11月17日"
            },
            {
              "label": "D",
              "jp": "11月24日",
              "why": "【8】の November 24 は、休暇の申請が原則として認められなくなる期間の始まり。臨時作業員の話ではない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "朝番の従業員について何が示されているか。",
          "correct": "【4】に Employees on the morning shift will start one hour earlier and finish one hour earlier「朝番の従業員は、1時間早く始業し、1時間早く終業する」とある。終業が1時間早くなるので、いつもより早く仕事を終えて帰ることになる。finish one hour earlier を leave work earlier than usual と言い換えている。よって、(B)が正解。 leave work「退勤する」",
          "choices": [
            {
              "label": "A",
              "jp": "勤務時間が長くなる。",
              "why": "【4】のとおり、始業も終業も1時間ずつ早まるだけ。働く時間の長さは変わらない。start earlier だけを読むと長くなるように見える。"
            },
            {
              "label": "B",
              "jp": "いつもより早く仕事を終える。"
            },
            {
              "label": "C",
              "jp": "監督者を指導する。",
              "why": "【7】で指導するのは臨時の作業員。監督者ではない。"
            },
            {
              "label": "D",
              "jp": "休みを一切取れない。",
              "why": "【8】は、11月24日から12月31日の休暇は特別な場合に限って認めるというもの。【9】のとおり承認済みの休暇もそのまま。一切取れないわけではない。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "すでに承認された休暇について何が示唆されているか。",
          "correct": "【9】に If you have already received approval for a vacation during that period, it will not be affected「この期間の休暇の承認をすでに受けている場合、その休暇に影響はない」とある。承認済みの休暇は、取り消されたりずらされたりせず、そのまま取れる。will not be affected を will remain unchanged と言い換えている。よって、(D)が正解。 affect「~に影響する」 remain「~のままである」",
          "choices": [
            {
              "label": "A",
              "jp": "11月24日までに終わらなければならない。",
              "why": "【8】の November 24 は、新しい休暇の申請が制限される期間の始まり。承認済みの休暇の期限ではない。"
            },
            {
              "label": "B",
              "jp": "監督者の署名が必要である。",
              "why": "【10】の shift supervisor は質問の問い合わせ先。休暇に署名が要るとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "もう一度申請し直さなければならない。",
              "why": "【9】のとおり、承認済みの休暇には影響がない。申請し直す必要はない。"
            },
            {
              "label": "D",
              "jp": "変更されないままである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nRetailer Offers Credit for Used Clothing\n\n【1】MINNEAPOLIS (February 20)—Monroe Apparel will begin accepting used clothing at all eight of its Minnesota stores on March 1. 【2】Customers who bring in clean items in good condition will receive store credit in exchange. 【3】The amount depends on the type of item: $4 for a shirt or a pair of pants, $8 for a sweater, and $15 for a coat or jacket. 【4】Items from any brand will be accepted, but those from Monroe's own label will earn an additional $2 each.\n\n【5】\"Many of our customers have told us that they want to shop more responsibly,\" said Amanda Nielsen, Monroe's head of marketing. 【6】\"This program gives them a simple way to do that.\" 【7】The collected clothing will be cleaned and sold at lower prices in a special section of each store. 【8】Items that cannot be resold will be sent to a company that turns old fabric into insulation for buildings.\n\n【9】Credit will be added to the customer's rewards card and can be used for up to 90 days. 【10】Customers without a rewards card can sign up for one at the register.\n\n[DOCUMENT 2]\nMarch 12\n\nCustomer Service Department\nMonroe Apparel\n410 Hennepin Avenue\nMinneapolis, MN 55401\n\nDear Customer Service Team,\n\n【11】On March 8, I brought several items to your store on University Avenue. 【12】They included two pairs of pants, a sweater, and a winter coat. 【13】The coat and one pair of pants were originally purchased at Monroe Apparel. 【14】The employee who helped me was very friendly, and the entire process took only a few minutes.\n\n【15】However, when I checked my rewards card later that day, I saw that I had received only $31 in credit. 【16】I believe this amount is incorrect. 【17】I still have the receipt that the employee gave me, and I have enclosed a copy. 【18】Would you please look into this and correct my account?\n\n【19】I would also like to mention that I visited the store again yesterday and found the new section with used clothing. 【20】It was a pleasure to see my sweater already on display there.\n\nSincerely,\n\nEthan Meyer",
      "bodyJp": "[文書1]\n小売店が古着と引き換えにクレジットを提供\n\n【1】MINNEAPOLIS(2月20日)— Monroe Apparel は3月1日から、ミネソタ州内の全8店舗で古着の受け付けを始める。【2】清潔で状態のよい衣類を持ち込んだ客は、引き換えに店で使えるクレジットを受け取る。【3】金額は品物の種類によって決まり、シャツまたはズボン1本が4ドル、セーターが8ドル、コートまたはジャケットが15ドルとなる。【4】どのブランドの品物も受け付けるが、Monroe 自社ブランドの品物は1点につきさらに2ドルが上乗せされる。\n\n【5】「お客様の多くから、もっと責任のある買い物をしたいという声をいただいていました」と、Monroe のマーケティング責任者 Amanda Nielsen 氏は言う。【6】「このプログラムなら、それが簡単にできます」 【7】集めた衣類はクリーニングされ、各店舗の特設コーナーで安い値段で売られる。【8】再販売できない品物は、古い布を建物の断熱材に作り変える会社に送られる。\n\n【9】クレジットは客のポイントカードに加算され、90日間使える。【10】ポイントカードを持っていない客は、レジで作ることができる。\n\n[文書2]\n3月12日\n\n顧客サービス部\nMonroe Apparel\n410 Hennepin Avenue\nMinneapolis, MN 55401\n\n顧客サービス部の皆様\n\n【11】3月8日に、University Avenue の貴店にいくつかの品物を持ち込みました。【12】ズボン2本、セーター1着、冬用のコート1着です。【13】コートとズボンのうち1本は、もともと Monroe Apparel で買ったものです。【14】対応してくださった店員の方はとても親切で、手続き全体が数分で済みました。\n\n【15】ところが、その日のうちにポイントカードを確認したところ、受け取ったクレジットは31ドルだけでした。【16】この金額は誤りだと思います。【17】店員の方から受け取ったレシートを今も持っておりますので、写しを同封します。【18】お調べのうえ、私のアカウントを訂正していただけますか。\n\n【19】また、昨日もう一度お店に行ったところ、古着の新しいコーナーを見つけたことも申し添えます。【20】私のセーターがもうそこに並んでいるのを見て、うれしく思いました。\n\n敬具\n\nEthan Meyer",
      "gloss": [
        {
          "w": "store credit",
          "m": "店で使えるクレジット(金券)"
        },
        {
          "w": "in exchange",
          "m": "引き換えに"
        },
        {
          "w": "label",
          "m": "(衣類の)ブランド",
          "star": "★ own label で「自社ブランド」"
        },
        {
          "w": "responsibly",
          "m": "責任をもって"
        },
        {
          "w": "resell",
          "m": "~を再販売する"
        },
        {
          "w": "insulation",
          "m": "断熱材"
        },
        {
          "w": "rewards card",
          "m": "ポイントカード、会員カード"
        },
        {
          "w": "enclose",
          "m": "~を同封する"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "記事の目的は何か。",
          "correct": "記事の主題は冒頭に来る。文書1の【1】で、Monroe Apparel が3月1日から全8店舗で古着の受け付けを始めると伝え、【2】で持ち込んだ客がクレジットを受け取る仕組みを説明している。【6】でも、マーケティング責任者がこれを This program と呼んでいる。店が始める新しい取り組みを a new store program と言い換えている。よって、(D)が正解。 describe「~を説明する」",
          "choices": [
            {
              "label": "A",
              "jp": "店の開店を知らせるため",
              "why": "【1】に出てくるのは、今ある8店舗で古着の受け付けを始めるという話。新しい店が開くのではない。"
            },
            {
              "label": "B",
              "jp": "新しい衣料ブランドを紹介するため",
              "why": "【4】の own label は Monroe の自社ブランドで、新しいブランドではない。上乗せの対象として出てくるだけ。"
            },
            {
              "label": "C",
              "jp": "建設計画について報じるため",
              "why": "【8】の buildings は、古い布が断熱材として使われる先。建設計画の記事ではない。"
            },
            {
              "label": "D",
              "jp": "店の新しいプログラムを説明するため"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "記事の第1段落・6行目の \"label\" に最も意味が近いのは",
          "correct": "\"label\" は【4】の Items from any brand will be accepted, but those from Monroe's own label will earn an additional $2 each にある。前半で any brand(どのブランドでも)と言い、but で対比して Monroe's own label(Monroe 自身の label)と続けているので、label は brand と同じ意味で使われている。衣料品の業界では、label は「ブランド」を表す。よって、(D)が正解。 own label「自社ブランド」",
          "choices": [
            {
              "label": "A",
              "jp": "値段",
              "why": "値段の話は【3】の金額に出てくるが、label は any brand と対比されており、値段の意味ではない。"
            },
            {
              "label": "B",
              "jp": "札、タグ",
              "why": "label の日本語の「ラベル」から、服に付いた札を思い浮かべると選んでしまう。Monroe 自身の札から来た品物というのでは意味が通らない。"
            },
            {
              "label": "C",
              "jp": "看板、標識",
              "why": "label にも sign にも「表示」の意味はあるが、ここでは品物がどこの製品かを表している。"
            },
            {
              "label": "D",
              "jp": "ブランド"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "記事によると、再販売できない品物はどうなるか。",
          "correct": "文書1の【8】に Items that cannot be resold will be sent to a company that turns old fabric into insulation for buildings「再販売できない品物は、古い布を建物の断熱材に作り変える会社に送られる」とある。insulation for buildings を a building material(建築資材)と言い換えている。よって、(C)が正解。 turn A into B「A を B に変える」 material「材料」",
          "choices": [
            {
              "label": "A",
              "jp": "安い値段で売られる。",
              "why": "【7】の安い値段で売られるのは、クリーニングして再販売できる品物のほう。再販売できない品物の行き先ではない。"
            },
            {
              "label": "B",
              "jp": "慈善団体に寄付される。",
              "why": "charity の話は本文にない。送り先は【8】の、断熱材を作る会社である。"
            },
            {
              "label": "C",
              "jp": "建築資材に作り変えられる。"
            },
            {
              "label": "D",
              "jp": "客に返される。",
              "why": "品物を客に返すという話はない。客は【2】のとおり、引き換えにクレジットを受け取っている。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Meyer さんは、いくらのクレジットを受け取っているべきだったと考えられるか。",
          "correct": "2つの文書を組み合わせて計算する。文書2の【12】で、Meyer さんが持ち込んだのはズボン2本、セーター1着、コート1着。文書1の【3】の金額に当てはめると、ズボン4ドル×2=8ドル、セーター8ドル、コート15ドルで、合計31ドル。さらに【4】で、Monroe 自社ブランドの品物は1点につき2ドルが上乗せされる。文書2の【13】によると、コートとズボン1本が Monroe Apparel で買ったものなので、2ドル×2=4ドルが加わる。31+4=35ドルとなる。【15】で受け取ったのは31ドルなので、上乗せ分が抜けていたことになる。よって、(D)が正解。 additional「追加の」",
          "choices": [
            {
              "label": "A",
              "jp": "27ドル",
              "why": "ズボンを1本分しか数えないと4+8+15=27ドルになる。【12】のとおり、ズボンは two pairs(2本)である。"
            },
            {
              "label": "B",
              "jp": "31ドル",
              "why": "31ドルは【15】で実際に受け取った金額で、【3】の基本の金額だけを足したもの。【4】の自社ブランドの上乗せが入っていない。Meyer さんが【16】で誤りだと言っている金額である。"
            },
            {
              "label": "C",
              "jp": "33ドル",
              "why": "上乗せを1点分(2ドル)しか足していない。【13】のとおり、Monroe の品物はコートとズボン1本の2点である。"
            },
            {
              "label": "D",
              "jp": "35ドル"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Meyer さんのセーターについて何が示唆されているか。",
          "correct": "文書2の【19】【20】で、Meyer さんは店の古着の新しいコーナーで、自分のセーターがもう並んでいるのを見たと書いている。文書1の【7】には、集めた衣類は will be ... sold at lower prices in a special section of each store「各店舗の特設コーナーで安い値段で売られる」とある。2つを合わせると、セーターは安い値段で売りに出されていることになる。sold at lower prices を offered at a reduced price と言い換えている。よって、(C)が正解。 reduced「下げられた」",
          "choices": [
            {
              "label": "A",
              "jp": "15ドルのクレジットになった。",
              "why": "【3】で15ドルなのはコートかジャケット。セーターは8ドルである。"
            },
            {
              "label": "B",
              "jp": "もともと Monroe Apparel で買ったものである。",
              "why": "【13】で Monroe Apparel で買ったと書かれているのは、コートとズボン1本。セーターは入っていない。"
            },
            {
              "label": "C",
              "jp": "値下げした価格で売りに出されている。"
            },
            {
              "label": "D",
              "jp": "断熱材に作り変えられた。",
              "why": "【8】で断熱材になるのは再販売できない品物。セーターは【20】のとおり売り場に並んでいるので、再販売されている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nMerritt Landscaping\nSeasonal Crew Members\n\n【1】Merritt Landscaping has served homeowners and businesses in the Tucson area for more than 20 years. 【2】We are looking for seasonal crew members to maintain lawns, plant trees and flowers, and build garden walls and paths.\n\n【3】Season: April 1 to October 31\n【4】Hours: Monday to Friday, 7:00 A.M. to 3:30 P.M., with occasional Saturdays\n【5】Pay: $19 per hour ($25 per hour for Saturday work)\n\n【6】Crew members who hold a valid driver's license and agree to drive one of our trucks receive an additional $2 per hour. 【7】Experience with mowers and other garden machinery is preferred but not required.\n\n【8】Crew members who stay through the end of the season will receive a $600 bonus. 【9】Those who complete two full seasons may be invited to become crew leaders, who earn $23 per hour.\n\n【10】To apply, e-mail Ms. Teresa Munoz at tmunoz@merrittlandscaping.com.\n\n[DOCUMENT 2]\nTo: Teresa Munoz <tmunoz@merrittlandscaping.com>\nFrom: Jamal Musa <jmusa@tucsoncc.edu>\nDate: March 6\nSubject: Seasonal crew member position\nAttachment: Musa_resume.pdf; reference.pdf\n\nDear Ms. Munoz,\n\n【11】I am writing to apply for a seasonal crew member position. 【12】I am in the second year of a horticulture program at Tucson Community College, where I am learning about plant care and garden design. 【13】Last summer, I worked for my uncle's lawn care business, so I am comfortable using mowers and trimmers. 【14】I also have a driver's license, and I would be glad to drive one of your trucks.\n\n【15】My classes end on May 9, and I would be available to work full-time from the following Monday. 【16】However, I must return to school on August 25. 【17】I understand that this may affect my eligibility for some benefits, but I hope you will still consider my application. 【18】I would also be available for Saturday work throughout the summer.\n\n【19】I have attached my résumé and a letter of reference from my program director.\n\nSincerely,\n\nJamal Musa",
      "bodyJp": "[文書1]\nMerritt Landscaping\n期間限定の作業員\n\n【1】Merritt Landscaping は、20年以上にわたり Tucson 地域の個人宅や企業にサービスを提供してきました。【2】芝生の手入れ、木や花の植え付け、庭の塀や小道づくりを行う、期間限定の作業員を募集しています。\n\n【3】期間: 4月1日から10月31日まで\n【4】勤務時間: 月曜日から金曜日、午前7時から午後3時30分。ときどき土曜日の勤務あり\n【5】給与: 時給19ドル(土曜日の勤務は時給25ドル)\n\n【6】有効な運転免許を持ち、当社のトラックを運転することに同意した作業員には、時給がさらに2ドル加算されます。【7】芝刈り機などの園芸機械の経験があれば望ましいですが、必須ではありません。\n\n【8】期間の終わりまで勤めた作業員には、600ドルの賞与を支給します。【9】2期を通して勤めた方は、時給23ドルの班長に誘われることがあります。\n\n【10】応募は、Teresa Munoz(tmunoz@merrittlandscaping.com)まで E メールでお送りください。\n\n[文書2]\n宛先: Teresa Munoz <tmunoz@merrittlandscaping.com>\n差出人: Jamal Musa <jmusa@tucsoncc.edu>\n日付: 3月6日\n件名: 期間限定の作業員の職\n添付: Musa_resume.pdf; reference.pdf\n\nMunoz 様\n\n【11】期間限定の作業員の職に応募いたします。【12】私は Tucson Community College の園芸学のプログラムの2年生で、植物の手入れや庭のデザインを学んでいます。【13】昨年の夏はおじの芝生管理の会社で働いたので、芝刈り機や刈り込み機の扱いには慣れています。【14】運転免許も持っていますので、喜んで御社のトラックを運転いたします。\n\n【15】授業は5月9日に終わり、その次の月曜日からフルタイムで働けます。【16】ただし、8月25日には学校に戻らなければなりません。【17】そのために一部の手当を受ける資格に影響が出るかもしれないことは承知していますが、それでも応募をご検討いただければ幸いです。【18】夏の間は、土曜日の勤務もできます。\n\n【19】履歴書と、プログラムの責任者からの推薦状を添付しました。\n\nよろしくお願いいたします。\n\nJamal Musa",
      "gloss": [
        {
          "w": "landscaping",
          "m": "造園"
        },
        {
          "w": "crew",
          "m": "作業班、作業員"
        },
        {
          "w": "maintain",
          "m": "~を手入れする、維持する"
        },
        {
          "w": "occasional",
          "m": "ときどきの"
        },
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "preferred",
          "m": "望ましい"
        },
        {
          "w": "horticulture",
          "m": "園芸学"
        },
        {
          "w": "eligibility",
          "m": "資格、適格性"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "Merritt Landscaping について何が示されているか。",
          "correct": "文書1の【1】に Merritt Landscaping has served homeowners and businesses in the Tucson area for more than 20 years「20年以上にわたり Tucson 地域の個人宅や企業にサービスを提供してきた」とある。more than 20 years を over two decades と言い換えている。decade は「10年」なので、two decades は20年。よって、(C)が正解。 decade「10年間」 operate「営業する」",
          "choices": [
            {
              "label": "A",
              "jp": "企業の客だけを相手にしている。",
              "why": "【1】のとおり、客は homeowners and businesses(個人宅と企業)の両方である。"
            },
            {
              "label": "B",
              "jp": "1年中忙しい。",
              "why": "【3】のとおり、作業員を雇う期間は4月1日から10月31日まで。1年中忙しいとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "20年を超えて営業している。"
            },
            {
              "label": "D",
              "jp": "全作業員に運転を求めている。",
              "why": "【6】のとおり、運転は免許を持ち、同意した人だけが引き受けるもの。全員の条件ではない。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Musa さんは誰だと考えられるか。",
          "correct": "文書2の【12】に I am in the second year of a horticulture program at Tucson Community College「Tucson Community College の園芸学のプログラムの2年生だ」とある。【15】で授業が終わる日、【16】で学校に戻る日も書いており、Musa さんは学生である。差出人のメールアドレスが tucsoncc.edu(大学のアドレス)であることも合う。よって、(A)が正解。 student「学生」",
          "choices": [
            {
              "label": "A",
              "jp": "学生"
            },
            {
              "label": "B",
              "jp": "プログラムの責任者",
              "why": "【19】の program director は、Musa さんに推薦状を書いた人。Musa さん本人ではない。"
            },
            {
              "label": "C",
              "jp": "会社の経営者",
              "why": "【13】の lawn care business を経営しているのは Musa さんのおじ。Musa さんはそこで働いただけである。"
            },
            {
              "label": "D",
              "jp": "班長",
              "why": "crew leader は文書1の【9】で、2期を勤めた人が誘われる立場。Musa さんはこれから応募する人である。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Musa さんが600ドルを受け取らないと考えられるのはなぜか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【8】に Crew members who stay through the end of the season will receive a $600 bonus「期間の終わりまで勤めた作業員には600ドルの賞与」とあり、期間は【3】のとおり10月31日まで。一方、文書2の【16】で Musa さんは I must return to school on August 25「8月25日には学校に戻らなければならない」と書いている。10月31日より前に辞めるので、賞与の条件を満たさない。【17】の affect my eligibility for some benefits も、このことを指している。よって、(C)が正解。 eligibility「資格」 benefit「手当」",
          "choices": [
            {
              "label": "A",
              "jp": "運転免許を持っていない。",
              "why": "【14】で I also have a driver's license と書いており、免許は持っている。運転免許は【6】の時給の上乗せの条件で、600ドルとは関係がない。"
            },
            {
              "label": "B",
              "jp": "土曜日に働けない。",
              "why": "【18】で、夏の間は土曜日も働けると書いている。"
            },
            {
              "label": "C",
              "jp": "期間が終わる前に働くのをやめる。"
            },
            {
              "label": "D",
              "jp": "2期を勤め終えていない。",
              "why": "2期を勤めるのは【9】の班長に誘われる条件。600ドルの賞与の条件は、1期を終わりまで勤めることである。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Musa さんは、平日に時給いくらを得ると考えられるか。",
          "correct": "2つの文書を組み合わせて計算する。文書1の【5】で、基本の時給は19ドル。【6】に、有効な運転免許を持ち、トラックの運転に同意した作業員には additional $2 per hour「時給がさらに2ドル」とある。文書2の【14】で Musa さんは、運転免許を持っていて、トラックを喜んで運転すると書いているので、2ドルが加わる。19+2=21ドルとなる。よって、(B)が正解。 per hour「1時間につき」",
          "choices": [
            {
              "label": "A",
              "jp": "19ドル",
              "why": "【5】の基本の時給だけで、【6】の運転の上乗せが入っていない。Musa さんは【14】で運転を引き受けると書いている。"
            },
            {
              "label": "B",
              "jp": "21ドル"
            },
            {
              "label": "C",
              "jp": "23ドル",
              "why": "23ドルは【9】の班長の時給。班長になるには2期を勤める必要がある。"
            },
            {
              "label": "D",
              "jp": "25ドル",
              "why": "25ドルは【5】の土曜日の時給。設問は平日の時給を聞いている。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Musa さんは E メールに何を添えて送ったか。",
          "correct": "文書2の【19】に I have attached my résumé and a letter of reference from my program director「履歴書と、プログラムの責任者からの推薦状を添付した」とある。件名の下の Attachment 欄にも reference.pdf がある。a letter of reference を A letter of recommendation と言い換えている。よって、(B)が正解。 reference「推薦状、照会先」 recommendation「推薦」",
          "choices": [
            {
              "label": "A",
              "jp": "自分の作業の写真",
              "why": "写真を送ったという話はない。添付は【19】のとおり履歴書と推薦状である。"
            },
            {
              "label": "B",
              "jp": "推薦状"
            },
            {
              "label": "C",
              "jp": "運転免許証の写し",
              "why": "【14】で運転免許を持っていると書いているだけで、写しは添付していない。"
            },
            {
              "label": "D",
              "jp": "授業の時間割",
              "why": "【15】【16】で授業が終わる日と戻る日を書いているが、時間割は送っていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nBulk Item Collection\n\nhttps://www.madisonpublicworks.gov/bulk\nHome | Trash and Recycling | Streets | Contact Us\n\n【1】Residents of Madison may schedule the collection of large household items, such as furniture, mattresses, and appliances. 【2】Items must be placed at the curb by 7:00 A.M. on the collection day. 【3】Requests must be made at least three business days in advance.\n\n| 【4】Zone | Collection day |\n| North | Monday |\n| East | Tuesday |\n| South | Wednesday |\n| West | Thursday |\n\nFees\n【5】Up to three items: $20\n【6】Each additional item: $6\n【7】Refrigerators and air conditioners: $25 each (not counted toward the three-item limit)\n\n【8】Fees are charged when a request is submitted. 【9】Changes to a request can be made by e-mail until noon on the business day before collection. 【10】Items that are not listed on the request will not be collected.\n\n[DOCUMENT 2]\nTo: bulkcollection@madisonpublicworks.gov\nFrom: Olivia Nyberg <onyberg@quickmail.com>\n【11】Date: Thursday, May 14\nSubject: Request 20-4471\n\nHello,\n\n【12】On Monday, I submitted a request to have several items collected from my home at 82 Spring Street. 【13】The pickup is scheduled for next week on our regular collection day. 【14】At the time, I listed a sofa, two chairs, and a small refrigerator. 【15】Since then, my neighbor has offered to take the chairs, so they will no longer need to be collected. 【16】On the other hand, I have just replaced my old desk, and I would like to add it to the request.\n\n【17】Could you also tell me whether my fee will change? 【18】I believe I may have been charged for the chairs as additional items.\n\nThank you,\n\nOlivia Nyberg\n\n[DOCUMENT 3]\nCity of Madison Public Works\nPayment Receipt\n\nRequest number: 20-4471\n【19】Date paid: May 11\nName: Olivia Nyberg\n【20】Collection date: May 20\n【21】Items: sofa, chair (2), refrigerator\n\n| 【22】Collection fee | $20.00 |\n| 【23】Refrigerator fee | $25.00 |\n| 【24】Total | $45.00 |\n\n【25】Paid by credit card",
      "bodyJp": "[文書1]\n粗大ごみの収集\n\nhttps://www.madisonpublicworks.gov/bulk\nホーム | ごみとリサイクル | 道路 | お問い合わせ\n\n【1】Madison の住民は、家具、マットレス、家電などの大型の家庭用品の収集を申し込むことができます。【2】品物は、収集日の午前7時までに道路脇に出しておかなければなりません。【3】申し込みは、少なくとも3営業日前までに行う必要があります。\n\n| 【4】地区 | 収集日 |\n| 北 | 月曜日 |\n| 東 | 火曜日 |\n| 南 | 水曜日 |\n| 西 | 木曜日 |\n\n料金\n【5】3点まで: 20ドル\n【6】それを超える品物1点ごと: 6ドル\n【7】冷蔵庫とエアコン: 1台につき25ドル(3点の枠には数えません)\n\n【8】料金は申し込みの際にいただきます。【9】申し込みの変更は、収集の前の営業日の正午まで E メールで受け付けます。【10】申し込みに記載されていない品物は収集しません。\n\n[文書2]\n宛先: bulkcollection@madisonpublicworks.gov\n差出人: Olivia Nyberg <onyberg@quickmail.com>\n【11】日付: 5月14日(木)\n件名: 申し込み番号 20-4471\n\nこんにちは。\n\n【12】月曜日に、Spring Street 82番地の自宅から品物をいくつか収集してもらう申し込みをしました。【13】収集は来週の、この地区の通常の収集日に予定されています。【14】その時点では、ソファ1台、椅子2脚、小型の冷蔵庫1台を記載しました。【15】その後、近所の人が椅子を引き取ると言ってくれたので、椅子の収集はもう必要ありません。【16】一方で、古い机を買い替えたばかりなので、それを申し込みに加えたいと思います。\n\n【17】料金が変わるかどうかも教えていただけますか。【18】椅子の分を、追加の品物として請求されたかもしれないと思っています。\n\nよろしくお願いします。\n\nOlivia Nyberg\n\n[文書3]\nMadison 市 公共事業部\n支払い領収書\n\n申し込み番号: 20-4471\n【19】支払日: 5月11日\n氏名: Olivia Nyberg\n【20】収集日: 5月20日\n【21】品物: ソファ、椅子(2)、冷蔵庫\n\n| 【22】収集料金 | 20.00ドル |\n| 【23】冷蔵庫料金 | 25.00ドル |\n| 【24】合計 | 45.00ドル |\n\n【25】クレジットカードで支払い済み",
      "gloss": [
        {
          "w": "bulk item",
          "m": "粗大ごみ"
        },
        {
          "w": "appliance",
          "m": "家電製品"
        },
        {
          "w": "curb",
          "m": "(歩道の)縁石、道路脇"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "additional",
          "m": "追加の"
        },
        {
          "w": "count toward ~",
          "m": "~に数えられる"
        },
        {
          "w": "submit",
          "m": "~を提出する"
        },
        {
          "w": "pickup",
          "m": "収集、引き取り"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "Web ページによると、粗大ごみの収集について正しいことは何か。",
          "correct": "文書1の【2】に Items must be placed at the curb by 7:00 A.M. on the collection day「品物は収集日の午前7時までに道路脇に出しておかなければならない」とある。朝7時までに家の外に出すことを、Items must be outside early in the morning と言い換えている。よって、(D)が正解。 curb「道路脇」",
          "choices": [
            {
              "label": "A",
              "jp": "当日に申し込める。",
              "why": "【3】のとおり、申し込みは at least three business days in advance(少なくとも3営業日前)に行う必要がある。"
            },
            {
              "label": "B",
              "jp": "週末にしか利用できない。",
              "why": "【4】の表のとおり、収集日は月曜日から木曜日。週末の収集はない。"
            },
            {
              "label": "C",
              "jp": "料金は品物が収集されたあとに払う。",
              "why": "【8】に Fees are charged when a request is submitted とあり、料金は申し込みのときに払う。"
            },
            {
              "label": "D",
              "jp": "品物は朝早くに外に出しておかなければならない。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Nyberg さんはどの地区に住んでいると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【13】で、収集は来週の on our regular collection day(この地区の通常の収集日)に予定されているとある。文書3の領収書の【20】で、収集日は May 20。メールの日付は【11】の Thursday, May 14 なので、5月14日が木曜日なら、5月20日はその6日後の水曜日になる。文書1の【4】の表で、水曜日が収集日なのは South(南)の地区。よって、(C)が正解。 zone「地区」",
          "choices": [
            {
              "label": "A",
              "jp": "北",
              "why": "North の収集日は月曜日。【12】の On Monday は Nyberg さんが申し込みをした曜日で、収集日ではない。"
            },
            {
              "label": "B",
              "jp": "東",
              "why": "East の収集日は火曜日。【20】の5月20日は、5月14日(木)から数えて水曜日である。"
            },
            {
              "label": "C",
              "jp": "南"
            },
            {
              "label": "D",
              "jp": "西",
              "why": "West の収集日は木曜日。【11】の Thursday はメールを書いた曜日で、収集日ではない。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "椅子の収集はなぜもう必要ないのか。",
          "correct": "文書2の【15】に Since then, my neighbor has offered to take the chairs, so they will no longer need to be collected「その後、近所の人が椅子を引き取ると言ってくれたので、もう収集の必要はない」とある。my neighbor を Someone else と言い換えている。よって、(B)が正解。 offer to do「~しようと申し出る」",
          "choices": [
            {
              "label": "A",
              "jp": "修理される。",
              "why": "椅子を修理するという話はない。【16】の replaced は、机を買い替えたという話である。"
            },
            {
              "label": "B",
              "jp": "ほかの人が引き取る。"
            },
            {
              "label": "C",
              "jp": "小さすぎる。",
              "why": "【14】の small は冷蔵庫について言っていること。椅子の大きさの話ではない。"
            },
            {
              "label": "D",
              "jp": "インターネットで売れた。",
              "why": "椅子を売ったという話はない。【15】のとおり、近所の人が引き取ると申し出た。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "変更後、Nyberg さんの料金の合計はいくらになると考えられるか。",
          "correct": "3つの文書を組み合わせて計算する。文書1の【5】【7】によると、品物3点までが20ドル、冷蔵庫は1台25ドルで3点の枠には数えない。文書3の【22】【23】【24】のとおり、最初の申し込み(ソファ、椅子2脚、冷蔵庫)では、ソファと椅子2脚の3点で20ドル、冷蔵庫25ドル、合計45ドルだった。文書2の【15】【16】で、椅子2脚を取り消して机1台を加えると、冷蔵庫以外はソファと机の2点になり、3点までの20ドルに収まる。冷蔵庫25ドルと合わせて、合計は45ドルのまま変わらない。【18】で Nyberg さんは椅子が追加料金になっていたかもしれないと心配しているが、【22】の収集料金は20ドルだけで、追加の品物の料金は払っていない。よって、(B)が正解。 count toward ~「~に数えられる」",
          "choices": [
            {
              "label": "A",
              "jp": "20ドル",
              "why": "冷蔵庫の25ドルを入れていない。【7】のとおり、冷蔵庫は3点の枠とは別に料金がかかる。"
            },
            {
              "label": "B",
              "jp": "45ドル"
            },
            {
              "label": "C",
              "jp": "51ドル",
              "why": "机を【6】の追加の品物(6ドル)として足した金額。椅子2脚を外すと、ソファと机の2点だけなので、3点までの20ドルに収まる。"
            },
            {
              "label": "D",
              "jp": "57ドル",
              "why": "57ドルは20+6+6+25で、椅子2脚を【6】の追加の品物として数えた金額。【18】で Nyberg さんが心配している計算だが、【24】の合計は45ドルで、椅子は3点までの枠に入っていた。しかも【15】で椅子は取り消している。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "領収書に示されていることは何か。",
          "correct": "文書3の領収書の最後の【25】に Paid by credit card「クレジットカードで支払い済み」とある。credit card を card と短く言っている。よって、(A)が正解。 payment「支払い」",
          "choices": [
            {
              "label": "A",
              "jp": "支払いはカードで行われた。"
            },
            {
              "label": "B",
              "jp": "収集料金は25ドルだった。",
              "why": "【22】の Collection fee は20ドル。25ドルは【23】の冷蔵庫の料金である。"
            },
            {
              "label": "C",
              "jp": "机が品物として記載されている。",
              "why": "【21】の品物はソファ、椅子2脚、冷蔵庫。机は文書2の【16】で後から加えたいと頼んでいるもので、領収書には載っていない。"
            },
            {
              "label": "D",
              "jp": "料金は5月14日に支払われた。",
              "why": "【19】の Date paid は May 11。5月14日は文書2のメールの日付である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nNorthside Community Center\nSummer Art Classes for Young People\n\n【1】This summer, local artists will lead weekly classes in our newly renovated art studio. 【2】Each course runs for six weeks, from July 7 to August 14. 【3】All materials are provided.\n\n| Course | Ages | Day and time | Fee |\n| 【4】Drawing Basics | 6-8 | Tuesdays, 10:00-11:30 A.M. | $60 |\n| 【5】Clay Animals | 6-8 | Thursdays, 10:00-11:30 A.M. | $75 |\n| 【6】Painting with Color | 9-12 | Tuesdays, 1:00-2:30 P.M. | $70 |\n| 【7】Comic Book Art | 9-12 | Thursdays, 1:00-2:30 P.M. | $65 |\n\n【8】Children must be within the age range on the first day of the course. 【9】Families registering more than one child receive $10 off each additional child's fee. 【10】Center members receive a further 10 percent discount on the total.\n\n【11】Registration opens on June 2. 【12】Forms can be picked up at the front desk or downloaded from www.northsidecc.org/art.\n\n[DOCUMENT 2]\nNorthside Community Center\nSummer Art Classes: Registration Form\n\nPlease print clearly. Use one line for each child.\n\n【13】Parent or guardian: Kenji Nakano\nPhone: 555-0162\n【14】Center member: Yes\n\n| Child's name | Age | Course |\n| 【15】Emma Nakano | 10 | Painting with Color |\n| 【16】Leo Nakano | 8 | Clay Animals |\n\nComments (optional): 【17】Leo will turn 9 on July 3. 【18】He would much rather paint with his sister than make clay animals. 【19】Is it possible to move him to her group?\n\n【20】For office use only: Received June 4\n\n[DOCUMENT 3]\nTo: Kenji Nakano <knakano@quickmail.com>\nFrom: Anita Mukherjee <amukherjee@northsidecc.org>\nDate: June 6\nSubject: Art class registration\n\nDear Mr. Nakano,\n\n【21】Thank you for registering Emma and Leo for our summer art classes. 【22】I have checked Leo's date of birth, and he will be old enough for the older group by the time classes begin. 【23】I have therefore moved him to the course his sister is taking, as you requested. 【24】Please note that this course costs less than the one he was originally registered for, so your total has been reduced.\n\n【25】Because both children will now attend class at the same time, you will need to make only one trip to the center each week. 【26】Parents are welcome to wait in our lounge on the second floor, where free coffee is available during class hours.\n\n【27】If you have any other questions, please call me at 555-0188.\n\nBest regards,\n\nAnita Mukherjee\nYouth Programs Coordinator",
      "bodyJp": "[文書1]\nNorthside コミュニティセンター\n子どものための夏の美術教室\n\n【1】この夏、地元の芸術家たちが、改装したばかりの美術室で毎週の教室を開きます。【2】どのコースも7月7日から8月14日までの6週間です。【3】材料はすべてこちらで用意します。\n\n| コース | 年齢 | 曜日と時間 | 料金 |\n| 【4】基礎のデッサン | 6-8歳 | 火曜日 午前10時-11時30分 | 60ドル |\n| 【5】粘土の動物 | 6-8歳 | 木曜日 午前10時-11時30分 | 75ドル |\n| 【6】色で描く絵画 | 9-12歳 | 火曜日 午後1時-2時30分 | 70ドル |\n| 【7】マンガのアート | 9-12歳 | 木曜日 午後1時-2時30分 | 65ドル |\n\n【8】お子さんは、コースの初日の時点で対象の年齢に入っていなければなりません。【9】2人以上のお子さんを申し込むご家庭は、2人目以降のお子さんの料金がそれぞれ10ドル引きになります。【10】センターの会員の方は、合計からさらに10パーセント割引になります。\n\n【11】申し込みの受け付けは6月2日に始まります。【12】申込書はフロントで受け取るか、www.northsidecc.org/art からダウンロードできます。\n\n[文書2]\nNorthside コミュニティセンター\n夏の美術教室: 申込書\n\nはっきりした文字でご記入ください。お子さん1人につき1行をお使いください。\n\n【13】保護者: Kenji Nakano\n電話: 555-0162\n【14】センター会員: はい\n\n| 子どもの名前 | 年齢 | コース |\n| 【15】Emma Nakano | 10 | 色で描く絵画 |\n| 【16】Leo Nakano | 8 | 粘土の動物 |\n\nコメント(任意): 【17】Leo は7月3日に9歳になります。【18】Leo は粘土の動物を作るより、姉と一緒に絵を描きたがっています。【19】姉のグループに移すことはできますか。\n\n【20】事務局記入欄: 6月4日受付\n\n[文書3]\n宛先: Kenji Nakano <knakano@quickmail.com>\n差出人: Anita Mukherjee <amukherjee@northsidecc.org>\n日付: 6月6日\n件名: 美術教室の申し込み\n\nNakano 様\n\n【21】Emma さんと Leo さんを夏の美術教室にお申し込みいただき、ありがとうございます。【22】Leo さんの生年月日を確認したところ、教室が始まるまでに年上のグループに入れる年齢になります。【23】そのため、ご希望どおり、Leo さんをお姉さんが受けるコースに移しました。【24】このコースは、最初に申し込まれたコースより料金が安いので、合計金額が下がっていますのでご承知おきください。\n\n【25】お子さん2人が同じ時間に授業を受けることになったので、センターへ来ていただくのは毎週1回で済みます。【26】保護者の方は2階のラウンジでお待ちいただけます。授業の時間中は、無料のコーヒーをご用意しています。\n\n【27】ほかにご質問があれば、555-0188 の私までお電話ください。\n\nよろしくお願いいたします。\n\nAnita Mukherjee\n青少年プログラム担当",
      "gloss": [
        {
          "w": "renovate",
          "m": "~を改装する"
        },
        {
          "w": "materials",
          "m": "材料、用具"
        },
        {
          "w": "age range",
          "m": "対象年齢の幅"
        },
        {
          "w": "register",
          "m": "~を登録する、申し込む"
        },
        {
          "w": "additional",
          "m": "追加の、2人目以降の"
        },
        {
          "w": "guardian",
          "m": "保護者、後見人"
        },
        {
          "w": "would rather do",
          "m": "むしろ~したい"
        },
        {
          "w": "coordinator",
          "m": "担当者、まとめ役"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "美術教室について何が示されているか。",
          "correct": "文書1の【3】に All materials are provided「材料はすべて用意される」とある。【4】から【7】の表の料金を払えば、材料を別に買う必要はないということ。materials を Supplies(用品)、provided を included in the fee と言い換えている。よって、(B)が正解。 supplies「用品」",
          "choices": [
            {
              "label": "A",
              "jp": "週に2回集まる。",
              "why": "【1】のとおり、教室は weekly(毎週1回)。表でも各コースの曜日は1つだけである。"
            },
            {
              "label": "B",
              "jp": "用品は料金に含まれている。"
            },
            {
              "label": "C",
              "jp": "新しい建物で開かれる。",
              "why": "【1】の newly renovated は「改装したばかりの」で、新しく建てたのではない。それも建物全体ではなく美術室の話。new という語だけで選ぶと外す。"
            },
            {
              "label": "D",
              "jp": "センターの職員が教える。",
              "why": "【1】のとおり、教えるのは local artists(地元の芸術家)。センターの職員ではない。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "申込書のコメントを書いたのは誰だと考えられるか。",
          "correct": "文書2は保護者が書く申込書で、【13】の Parent or guardian(保護者)の欄に Kenji Nakano とある。コメント欄の【18】では Leo について He would much rather paint with his sister と、子どもを3人称で語っており、子ども本人ではなく保護者が書いたものだと分かる。文書3で、センターは Kenji さんに Mr. Nakano と呼びかけ、Emma と Leo の申し込みの礼を述べているので、Kenji さんは2人の父親だと考えられる。よって、(B)が正解。 guardian「保護者」",
          "choices": [
            {
              "label": "A",
              "jp": "美術の講師",
              "why": "講師は文書1の【1】の地元の芸術家。申込書を書く立場ではない。"
            },
            {
              "label": "B",
              "jp": "子どもたちの父親"
            },
            {
              "label": "C",
              "jp": "Emma Nakano",
              "why": "コメントの【18】は his sister(彼の姉)と書いており、Emma を3人称で指している。Emma が書いたものではない。"
            },
            {
              "label": "D",
              "jp": "センターの職員",
              "why": "センターの職員が書くのは【20】の For office use only の欄。コメントはコースを移してほしいという保護者の頼みである。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Leo Nakano はなぜコースを変えることができたのか。",
          "correct": "3つの文書を組み合わせる問題。文書1の【8】で、子どもはコースの初日の時点で対象年齢に入っていなければならない。年上の Painting with Color は【6】のとおり9-12歳で、【2】のとおり初日は7月7日。文書2の【17】で、Leo は July 3 に9歳になる。文書3の【22】でも、教室が始まるまでに年上のグループに入れる年齢になると確認されている。7月3日に9歳になれば、7月7日の初日には9歳なので条件に合う。よって、(D)が正解。 turn nine「9歳になる」",
          "choices": [
            {
              "label": "A",
              "jp": "父親がセンターの会員である。",
              "why": "【14】のとおり会員だが、会員の特典は【10】の10パーセント割引。コースを移せるかどうかとは関係がない。"
            },
            {
              "label": "B",
              "jp": "選んだコースがすでに満員だった。",
              "why": "満員だったという話はない。【23】のとおり、移したのは保護者の希望(as you requested)による。"
            },
            {
              "label": "C",
              "jp": "父親が追加の料金を払った。",
              "why": "【24】のとおり、新しいコースのほうが安く、合計は下がっている。追加料金は払っていない。"
            },
            {
              "label": "D",
              "jp": "初回の授業の前に9歳になる。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Nakano さんが払う合計はいくらになると考えられるか。",
          "correct": "3つの文書を組み合わせて計算する。文書3の【23】で、Leo は姉と同じ Painting with Color に移った。文書1の【6】の表で、このコースは70ドルなので、2人分で140ドル。【9】で2人目以降の子どもは10ドル引きになるので、140−10=130ドル。さらに【10】でセンターの会員は合計から10パーセント割引になり、文書2の【14】で Nakano さんは会員(Yes)なので、130ドルの10パーセントの13ドルを引いて117ドルとなる。よって、(A)が正解。 further「さらなる」",
          "choices": [
            {
              "label": "A",
              "jp": "117.00ドル"
            },
            {
              "label": "B",
              "jp": "121.50ドル",
              "why": "Leo を最初の Clay Animals(75ドル)のまま計算した金額。70+75−10=135ドルの10パーセント引きである。【23】で Leo のコースは移されている。"
            },
            {
              "label": "C",
              "jp": "126.00ドル",
              "why": "先に140ドルから10パーセントを引き(126ドル)、2人目の10ドル引きを忘れた金額。【9】の割引が抜けている。"
            },
            {
              "label": "D",
              "jp": "130.00ドル",
              "why": "2人目の10ドル引きまでの金額。文書2の【14】で Nakano さんは会員なので、【10】の10パーセント割引が入っていない。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Mukherjee さんは Nakano さんに何をするよう勧めているか。",
          "correct": "文書3の【26】に Parents are welcome to wait in our lounge on the second floor「保護者は2階のラウンジで待ってもらってかまわない」とあり、授業の間は無料のコーヒーもあると添えている。【25】で2人が同じ時間に授業を受けると述べたあとなので、送ってきた保護者に、その間センターで待つことを勧めている。wait in our lounge を Wait at the center during class と言い換えている。よって、(A)が正解。 be welcome to do「自由に~してよい」",
          "choices": [
            {
              "label": "A",
              "jp": "授業の間センターで待つ"
            },
            {
              "label": "B",
              "jp": "フロントで材料を受け取る",
              "why": "文書1の【12】でフロントで受け取れるのは申込書。材料は【3】のとおり用意されている。"
            },
            {
              "label": "C",
              "jp": "子どもたちにコーヒーを持って来る",
              "why": "【26】のコーヒーは、ラウンジで待つ保護者に無料で出されるもの。持って来るものではない。"
            },
            {
              "label": "D",
              "jp": "変更を確かめるため彼女に電話する",
              "why": "【27】の電話は、ほかに質問があれば、というもの。【23】で変更はもう済んでおり、確認の電話を求めてはいない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nTo: Rachel Norris <rnorris@quickmail.com>\nFrom: Brian Mitchell <bmitchell@novatalent.com>\nDate: October 2\nSubject: Interview at Metric Engineering\nAttachment: interview_schedule.pdf\n\nDear Ms. Norris,\n\n【1】Congratulations! 【2】Metric Engineering would like to invite you to a second interview for the project coordinator position on Thursday, October 8. 【3】The attached schedule shows the entire day. 【4】Please arrive at the reception desk on the third floor at least ten minutes before your first meeting.\n\n【5】You will meet several people, including the engineer who would be your direct supervisor. 【6】She is especially interested in your experience with scheduling software, so you may want to bring examples of plans you have prepared. 【7】During the skills test, you will be given a laptop, so there is no need to bring your own.\n\n【8】Lunch will be provided. 【9】If you have any dietary needs, please let me know by Monday so that I can inform the company.\n\n【10】I will call you after the interview. Good luck!\n\nBest regards,\n\nBrian Mitchell\nSenior Consultant, Nova Talent Partners\n\n[DOCUMENT 2]\nMetric Engineering\nInterview Schedule: Rachel Norris\nThursday, October 8\n\n| Time | Activity | With |\n| 【11】9:00-9:45 A.M. | Company introduction and tour | Ms. Fatima Noor, Human Resources |\n| 【12】10:00-11:00 A.M. | Interview | Ms. Kavita Narayan, Engineering Manager |\n| 【13】11:15 A.M.-12:00 P.M. | Skills test (scheduling software) | |\n| 【14】12:00-1:00 P.M. | Lunch | Project team |\n| 【15】1:15-1:45 P.M. | Final meeting | Mr. Oscar Medford, Director of Operations |\n\n[DOCUMENT 3]\nRachel Norris (8:32 A.M.)\n【16】Brian, my train has stopped because of a signal problem. 【17】They say we won't be moving for about 40 minutes.\n\nBrian Mitchell (8:35 A.M.)\n【18】Sorry to hear that. I'll call the company and let them know.\n\nBrian Mitchell (8:51 A.M.)\n【19】They'll skip the first part and give you a short introduction over lunch instead. 【20】Just go straight to your meeting with the engineering manager.\n\nRachel Norris (8:52 A.M.)\n【21】Thank you! Should I still bring the plans I printed?\n\nBrian Mitchell (8:53 A.M.)\n【22】Yes. She's looking forward to seeing them.",
      "bodyJp": "[文書1]\n宛先: Rachel Norris <rnorris@quickmail.com>\n差出人: Brian Mitchell <bmitchell@novatalent.com>\n日付: 10月2日\n件名: Metric Engineering での面接\n添付: interview_schedule.pdf\n\nNorris 様\n\n【1】おめでとうございます! 【2】Metric Engineering が、プロジェクトコーディネーター職の2次面接に、10月8日(木)にお越しいただきたいとのことです。【3】添付の予定表に、1日の流れがすべて載っています。【4】最初の面談の少なくとも10分前までに、3階の受付にお越しください。\n\n【5】何人かの方と会っていただきますが、その中には、直属の上司となる技術者の方もいます。【6】その方は、特にあなたの予定管理ソフトの経験に関心をお持ちなので、ご自分で作成した計画の例をお持ちになるとよいでしょう。【7】技能テストの間はノートパソコンが渡されるので、ご自分のものを持って来る必要はありません。\n\n【8】昼食が出ます。【9】食事について配慮が必要なことがあれば、会社に伝えられるよう、月曜日までに私にお知らせください。\n\n【10】面接のあと、お電話します。がんばってください!\n\nよろしくお願いいたします。\n\nBrian Mitchell\nNova Talent Partners、シニアコンサルタント\n\n[文書2]\nMetric Engineering\n面接の予定: Rachel Norris\n10月8日(木)\n\n| 時間 | 内容 | 相手 |\n| 【11】午前9:00-9:45 | 会社の紹介と見学 | Fatima Noor 氏、人事部 |\n| 【12】午前10:00-11:00 | 面接 | Kavita Narayan 氏、技術部長 |\n| 【13】午前11:15-午後12:00 | 技能テスト(予定管理ソフト) | |\n| 【14】午後12:00-1:00 | 昼食 | プロジェクトチーム |\n| 【15】午後1:15-1:45 | 最終面談 | Oscar Medford 氏、業務担当役員 |\n\n[文書3]\nRachel Norris (午前8時32分)\n【16】Brian さん、信号の故障で電車が止まってしまいました。【17】40分ほど動かないそうです。\n\nBrian Mitchell (午前8時35分)\n【18】それは大変ですね。会社に電話して伝えておきます。\n\nBrian Mitchell (午前8時51分)\n【19】最初の部分は飛ばして、代わりに昼食のときに短い紹介をしてくれるそうです。【20】技術部長との面接に直接向かってください。\n\nRachel Norris (午前8時52分)\n【21】ありがとうございます! 印刷した計画は、やはり持って行ったほうがいいですか。\n\nBrian Mitchell (午前8時53分)\n【22】はい。彼女はそれを見るのを楽しみにしていますよ。",
      "gloss": [
        {
          "w": "direct supervisor",
          "m": "直属の上司"
        },
        {
          "w": "scheduling software",
          "m": "予定管理ソフト"
        },
        {
          "w": "skills test",
          "m": "技能テスト"
        },
        {
          "w": "dietary needs",
          "m": "食事に関する配慮(アレルギーなど)"
        },
        {
          "w": "inform",
          "m": "~に知らせる"
        },
        {
          "w": "tour",
          "m": "見学"
        },
        {
          "w": "signal problem",
          "m": "信号の故障"
        },
        {
          "w": "skip",
          "m": "~を飛ばす、省く"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "Norris さんは月曜日までに何をするよう求められているか。",
          "correct": "文書1の【9】に If you have any dietary needs, please let me know by Monday「食事について配慮が必要なことがあれば、月曜日までに知らせてほしい」とある。【8】で昼食が出ると述べたあとの文で、アレルギーなど食べられない物を前もって伝えるということ。dietary needs を food requirements と言い換えている。よって、(C)が正解。 dietary「食事の」 requirement「必要条件」",
          "choices": [
            {
              "label": "A",
              "jp": "借りたノートパソコンを返す",
              "why": "【7】のノートパソコンは、技能テストのときに会社が渡すもの。月曜日までに返すものではない。"
            },
            {
              "label": "B",
              "jp": "計画の例を送る",
              "why": "【6】の計画の例は、面接の日に持って行くとよいもの。月曜日までに送れとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "食事に関する必要事項を知らせる"
            },
            {
              "label": "D",
              "jp": "到着時刻を確かめる",
              "why": "【4】は当日、最初の面談の10分前までに受付に行くようにという指示。月曜日までの連絡とは関係がない。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Narayan さんは誰だと考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【12】で、Narayan さんは Engineering Manager(技術部長)で、面接を担当する。文書3の【20】で Mitchell さんは「技術部長との面接に直接向かって」と言い、【21】で計画を持って行くべきかと聞かれると、【22】で She's looking forward to seeing them「彼女はそれを見るのを楽しみにしている」と答えている。文書1の【5】【6】によると、計画の例に関心を持っているのは the engineer who would be your direct supervisor(直属の上司となる技術者)である。つまり Narayan さんは、Norris さんが採用されたら上司になる人。よって、(C)が正解。 supervisor「上司」 possible「可能性のある」",
          "choices": [
            {
              "label": "A",
              "jp": "人材紹介会社のコンサルタント",
              "why": "人材紹介会社 Nova Talent Partners のコンサルタントは、文書1の署名にある Mitchell さんである。"
            },
            {
              "label": "B",
              "jp": "人事部の社員",
              "why": "【11】で Human Resources(人事部)なのは Noor さん。Narayan さんは技術部長である。"
            },
            {
              "label": "C",
              "jp": "Norris さんの将来の上司になり得る人"
            },
            {
              "label": "D",
              "jp": "業務担当役員",
              "why": "【15】で Director of Operations なのは Medford さん。最終面談の相手である。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "予定表によると、Norris さんは技能テストのすぐあとに何をするか。",
          "correct": "文書2の予定表で、技能テストは【13】の11:15 A.M.-12:00 P.M.。そのすぐあとの【14】は 12:00-1:00 P.M. の Lunch で、相手は Project team(プロジェクトチーム)である。チームの人たちと昼食をとることを、Have lunch with a group of employees と言い換えている。よって、(A)が正解。 immediately after ~「~のすぐあとに」",
          "choices": [
            {
              "label": "A",
              "jp": "社員のグループと昼食をとる"
            },
            {
              "label": "B",
              "jp": "会社を見学する",
              "why": "見学は【11】の9:00からの予定で、技能テストより前。しかも文書3の【19】で、この部分は飛ばすことになった。"
            },
            {
              "label": "C",
              "jp": "業務担当役員と会う",
              "why": "役員との最終面談は【15】の1:15から。間に昼食があるので、すぐあとではない。"
            },
            {
              "label": "D",
              "jp": "受付で記帳する",
              "why": "受付に行くのは文書1の【4】のとおり、最初の面談の前。技能テストのあとではない。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Norris さんの予定された最初の面接は、何時だと考えられるか。",
          "correct": "3つの文書を組み合わせる問題。予定表で面接 (Interview) は1つだけだが、予定が変わっていないかを確かめる。文書2の予定表では、最初は【11】の9:00からの会社の紹介と見学で、人事部の Noor さんと会う予定だった。ところが文書3の【16】【17】で、Norris さんの電車は8時32分の時点で40分ほど止まると分かる。【19】で Mitchell さんは、最初の部分は飛ばして紹介は昼食のときにすると伝え、【20】で技術部長との面接に直接向かうよう言っている。予定表の【12】で、技術部長の Narayan さんとの面接は10:00から。よって、(B)が正解。 skip「~を飛ばす」",
          "choices": [
            {
              "label": "A",
              "jp": "午前9時",
              "why": "9時は【11】で、もともと人事部の Noor さんと会う予定だった時刻。【19】でこの部分は飛ばすことになった。"
            },
            {
              "label": "B",
              "jp": "午前10時"
            },
            {
              "label": "C",
              "jp": "午前11時15分",
              "why": "11時15分は【13】の技能テストの開始時刻。その前に【12】の10時からの面接がある。"
            },
            {
              "label": "D",
              "jp": "午後12時",
              "why": "12時は【14】の昼食で、【19】で紹介もここに回された。だが、その前に10時の面接で技術部長と会っている。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Norris さんの電車について何が示されているか。",
          "correct": "文書3の【16】に my train has stopped because of a signal problem「信号の故障で電車が止まった」とあり、【17】で40分ほど動かないと書いている。信号の故障を a technical problem(技術的な問題)、止まって遅れることを was delayed と言い換えている。よって、(A)が正解。 delay「~を遅らせる」 technical「技術的な」",
          "choices": [
            {
              "label": "A",
              "jp": "技術的な問題で遅れた。"
            },
            {
              "label": "B",
              "jp": "間違った駅に行った。",
              "why": "間違った駅に行ったという話はない。電車は【16】で途中で止まっている。"
            },
            {
              "label": "C",
              "jp": "40分早く着いた。",
              "why": "【17】の40分は、電車が動かない時間。早く着いたのではない。"
            },
            {
              "label": "D",
              "jp": "運休になった。",
              "why": "【17】は40分ほど動かないということで、そのあとは動く。運休になったとは書かれていない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_18;
