/**
 * TOEIC(R) L&R 形式 リーディング模試 12 -- 自動生成データ
 * (scripts/assemble-toeic-reading.cjs)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-reading.cjs "<scratch dir>" 12
 *
 * Reading (Part 5-7, 101-200) のみ。Listening は含まない。
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 * 問題・本文はすべてオリジナルで、実試験の転載ではない。
 * スタイル仕様: docs/toeic-style-spec.md
 */
import type { ToeicTest } from './toeic-types';

export const TOEIC_TEST_12: ToeicTest = {
  "id": "toeic-test-12",
  "title": "TOEIC(R) L&R 形式 リーディング模試 12",
  "part1": [],
  "part2": [],
  "part3": [],
  "part4": [],
  "part5": [
    {
      "no": 101,
      "sentence": "Berry Bikes offers free ------- on every bicycle sold this month.",
      "choices": [
        {
          "label": "A",
          "text": "adjusted"
        },
        {
          "label": "B",
          "text": "adjustments"
        },
        {
          "label": "C",
          "text": "adjustable"
        },
        {
          "label": "D",
          "text": "adjust"
        }
      ],
      "answer": "B",
      "tag": "品詞",
      "note": "free のあとで、offers の目的語の中心になる名詞が入る。adjustments「調整」。adjust は動詞、adjustable は形容詞、adjusted は過去分詞で、目的語の中心になれない。"
    },
    {
      "no": 102,
      "sentence": "Ms. Arai asked the supplier to send the coffee samples directly to ------- office.",
      "choices": [
        {
          "label": "A",
          "text": "she"
        },
        {
          "label": "B",
          "text": "herself"
        },
        {
          "label": "C",
          "text": "her"
        },
        {
          "label": "D",
          "text": "hers"
        }
      ],
      "answer": "C",
      "tag": "代名詞・限定詞",
      "note": "名詞 office の前なので所有格の her。she は主格、hers は「彼女のもの」で後ろに名詞を取れない。herself は名詞の前に置けない。"
    },
    {
      "no": 103,
      "sentence": "The garden room is too ------- for weddings with more than eighty guests.",
      "choices": [
        {
          "label": "A",
          "text": "warm"
        },
        {
          "label": "B",
          "text": "quiet"
        },
        {
          "label": "C",
          "text": "bright"
        },
        {
          "label": "D",
          "text": "small"
        }
      ],
      "answer": "D",
      "tag": "語彙",
      "note": "4つとも too のあとに入る形容詞。決め手は文の後ろ半分の「80人を超える結婚式には」。人数が多くて入りきらないので small。warm, bright, quiet は人数の多さとつながらない。"
    },
    {
      "no": 104,
      "sentence": "The bicycle shop will offer free tire inspections ------- the month of May.",
      "choices": [
        {
          "label": "A",
          "text": "among"
        },
        {
          "label": "B",
          "text": "throughout"
        },
        {
          "label": "C",
          "text": "beneath"
        },
        {
          "label": "D",
          "text": "between"
        }
      ],
      "answer": "B",
      "tag": "前置詞",
      "note": "the month of May という期間の前。「5月のあいだずっと」の throughout。between は2つのもの、among は3つ以上の集まり、beneath は「下に」で、期間には使えない。"
    },
    {
      "no": 105,
      "sentence": "New members ------- a key card on their first day at the co-working space.",
      "choices": [
        {
          "label": "A",
          "text": "receives"
        },
        {
          "label": "B",
          "text": "receiving"
        },
        {
          "label": "C",
          "text": "receive"
        },
        {
          "label": "D",
          "text": "to receive"
        }
      ],
      "answer": "C",
      "tag": "動詞形",
      "note": "主語 New members は複数で、文に述語動詞が無い。複数の主語に合う receive。receives は単数の主語用。receiving と to receive は述語動詞になれない。"
    },
    {
      "no": 106,
      "sentence": "The new roasting machine heats the beans much more ------- than the old one.",
      "choices": [
        {
          "label": "A",
          "text": "quick"
        },
        {
          "label": "B",
          "text": "quickness"
        },
        {
          "label": "C",
          "text": "quickly"
        },
        {
          "label": "D",
          "text": "quicken"
        }
      ],
      "answer": "C",
      "tag": "品詞",
      "note": "heats the beans という動詞句を修飾するので副詞の quickly。quick は形容詞、quickness は名詞、quicken は動詞。"
    },
    {
      "no": 107,
      "sentence": "Members who forget their key cards can ------- a temporary card at reception.",
      "choices": [
        {
          "label": "A",
          "text": "lend"
        },
        {
          "label": "B",
          "text": "design"
        },
        {
          "label": "C",
          "text": "return"
        },
        {
          "label": "D",
          "text": "request"
        }
      ],
      "answer": "D",
      "tag": "語彙",
      "note": "カードを忘れた会員が受付ですることは、仮のカードを「頼む」こと。request。return は返す、lend は貸す側の動作、design は作る側の動作で、忘れた人の行動にならない。"
    },
    {
      "no": 108,
      "sentence": "------- the café is small, it roasts more than forty kinds of coffee.",
      "choices": [
        {
          "label": "A",
          "text": "Although"
        },
        {
          "label": "B",
          "text": "Once"
        },
        {
          "label": "C",
          "text": "Because"
        },
        {
          "label": "D",
          "text": "Unless"
        }
      ],
      "answer": "A",
      "tag": "接続詞",
      "note": "「店は小さい」と「40種類以上を焙煎する」は反対の向き。「〜だけれども」の Although。Because は理由にならない。Unless「〜でない限り」、Once「いったん〜すると」も意味が通らない。"
    },
    {
      "no": 109,
      "sentence": "The bicycle shop received several ------- about its new opening hours.",
      "choices": [
        {
          "label": "A",
          "text": "complain"
        },
        {
          "label": "B",
          "text": "complained"
        },
        {
          "label": "C",
          "text": "complaints"
        },
        {
          "label": "D",
          "text": "complaining"
        }
      ],
      "answer": "C",
      "tag": "品詞",
      "note": "several のあとで received の目的語になる名詞の複数形 complaints。complain は動詞、complained は過去形、complaining は動名詞か分詞で、several と合わない。"
    },
    {
      "no": 110,
      "sentence": "The tractor exhibition was moved indoors ------- the heavy rain.",
      "choices": [
        {
          "label": "A",
          "text": "according to"
        },
        {
          "label": "B",
          "text": "in spite of"
        },
        {
          "label": "C",
          "text": "because of"
        },
        {
          "label": "D",
          "text": "instead of"
        }
      ],
      "answer": "C",
      "tag": "前置詞",
      "note": "屋内に移した理由が大雨なので because of。in spite of は「〜にもかかわらず」で逆。instead of は「〜の代わりに」、according to は「〜によれば」で、雨とつながらない。"
    },
    {
      "no": 111,
      "sentence": "Mr. Bakker was too ------- to attend the opening, so his assistant gave his speech.",
      "choices": [
        {
          "label": "A",
          "text": "ready"
        },
        {
          "label": "B",
          "text": "glad"
        },
        {
          "label": "C",
          "text": "busy"
        },
        {
          "label": "D",
          "text": "eager"
        }
      ],
      "answer": "C",
      "tag": "語彙",
      "note": "後半の「だから助手が代わりにスピーチをした」から、出られなかった理由が要る。忙しすぎて出られない busy。eager, glad, ready は出たい・出られる側の語で、代わりを立てる理由にならない。"
    },
    {
      "no": 112,
      "sentence": "Ms. Burns and Mr. Amato planned the new banquet menu by -------.",
      "choices": [
        {
          "label": "A",
          "text": "themselves"
        },
        {
          "label": "B",
          "text": "them"
        },
        {
          "label": "C",
          "text": "their"
        },
        {
          "label": "D",
          "text": "they"
        }
      ],
      "answer": "A",
      "tag": "代名詞・限定詞",
      "note": "by のあとに再帰代名詞を置くと「自分たちだけで」。主語の2人を受ける themselves。them では誰か別の人たちになる。their は後ろに名詞が要り、they は主格。"
    },
    {
      "no": 113,
      "sentence": "The co-working space has a ------- lounge where members can relax between meetings.",
      "choices": [
        {
          "label": "A",
          "text": "comfortable"
        },
        {
          "label": "B",
          "text": "comfort"
        },
        {
          "label": "C",
          "text": "comfortably"
        },
        {
          "label": "D",
          "text": "comforted"
        }
      ],
      "answer": "A",
      "tag": "品詞",
      "note": "冠詞 a と名詞 lounge のあいだなので形容詞の comfortable。comfort は名詞、comfortably は副詞。comforted は「慰められた」で部屋の説明にならない。"
    },
    {
      "no": 114,
      "sentence": "The roastery sells its coffee ------- online and does not supply any stores.",
      "choices": [
        {
          "label": "A",
          "text": "even"
        },
        {
          "label": "B",
          "text": "also"
        },
        {
          "label": "C",
          "text": "only"
        },
        {
          "label": "D",
          "text": "again"
        }
      ],
      "answer": "C",
      "tag": "語彙",
      "note": "4つとも online の前に置ける。決め手は後ろ半分の「どの店にも卸していない」。売り先はネットだけなので only。also はほかでも売っていることになり、後ろと矛盾する。even, again も意味が通らない。"
    },
    {
      "no": 115,
      "sentence": "The list of approved suppliers ------- updated by the purchasing team every month.",
      "choices": [
        {
          "label": "A",
          "text": "have"
        },
        {
          "label": "B",
          "text": "be"
        },
        {
          "label": "C",
          "text": "is"
        },
        {
          "label": "D",
          "text": "are"
        }
      ],
      "answer": "C",
      "tag": "動詞形",
      "note": "主語の中心は The list (単数)。直前の suppliers につられて are を選ばない。updated by と続くので受け身の is。have では受け身にならず、be は主語のあとに単独で置けない。"
    },
    {
      "no": 116,
      "sentence": "Customers who rent tractors from Acre Farm Supply must return them ------- three days of pickup.",
      "choices": [
        {
          "label": "A",
          "text": "within"
        },
        {
          "label": "B",
          "text": "across"
        },
        {
          "label": "C",
          "text": "among"
        },
        {
          "label": "D",
          "text": "beyond"
        }
      ],
      "answer": "A",
      "tag": "前置詞",
      "note": "three days of pickup と期限を言うので「〜以内に」の within。across は場所を横切る、among は集まりの中、beyond は「〜を越えて」で、返却の期限にならない。"
    },
    {
      "no": 117,
      "sentence": "Guests may bring their own wine to the reception ------- they pay a small service fee.",
      "choices": [
        {
          "label": "A",
          "text": "so that"
        },
        {
          "label": "B",
          "text": "as long as"
        },
        {
          "label": "C",
          "text": "whereas"
        },
        {
          "label": "D",
          "text": "even though"
        }
      ],
      "answer": "B",
      "tag": "接続詞",
      "note": "後半の「少額の料金を払う」は、ワインの持ち込みを許す条件。「〜しさえすれば」の as long as。even though「〜なのに」、so that「〜するために」、whereas「一方で」では条件にならない。"
    },
    {
      "no": 118,
      "sentence": "The bicycle helmets were sold at a ------- price because their boxes had been damaged in shipping.",
      "choices": [
        {
          "label": "A",
          "text": "reduced"
        },
        {
          "label": "B",
          "text": "fixed"
        },
        {
          "label": "C",
          "text": "regular"
        },
        {
          "label": "D",
          "text": "competitive"
        }
      ],
      "answer": "A",
      "tag": "語彙",
      "note": "4つとも a ------- price の形になる。決め手は後半の「箱が輸送中に傷んだので」。理由になるのは値下げなので reduced。fixed, regular, competitive は箱の傷みとつながらない。"
    },
    {
      "no": 119,
      "sentence": "The new booking system has ------- shortened the time needed to reserve a meeting room.",
      "choices": [
        {
          "label": "A",
          "text": "significance"
        },
        {
          "label": "B",
          "text": "significantly"
        },
        {
          "label": "C",
          "text": "significant"
        },
        {
          "label": "D",
          "text": "signify"
        }
      ],
      "answer": "B",
      "tag": "品詞",
      "note": "has と shortened のあいだで動詞を修飾するので副詞の significantly。significant は形容詞、significance は名詞、signify は動詞。"
    },
    {
      "no": 120,
      "sentence": "Members ------- desks are near the windows may adjust the blinds at any time.",
      "choices": [
        {
          "label": "A",
          "text": "which"
        },
        {
          "label": "B",
          "text": "whose"
        },
        {
          "label": "C",
          "text": "whom"
        },
        {
          "label": "D",
          "text": "who"
        }
      ],
      "answer": "B",
      "tag": "関係詞",
      "note": "空所のあとに desks are near the windows と主語と動詞がそろっている。「その人の机が」とつなぐ所有格の whose。who と whom は後ろに主語か目的語の欠けが要り、which は人を受けない。"
    },
    {
      "no": 121,
      "sentence": "Couples must pay a nonrefundable deposit to ------- their preferred wedding date at Amber Hall.",
      "choices": [
        {
          "label": "A",
          "text": "celebrate"
        },
        {
          "label": "B",
          "text": "announce"
        },
        {
          "label": "C",
          "text": "predict"
        },
        {
          "label": "D",
          "text": "secure"
        }
      ],
      "answer": "D",
      "tag": "語彙",
      "note": "手付金を払う目的は、希望の日を「確保する」こと。secure。announce「発表する」、celebrate「祝う」、predict「予想する」は、手付金を払う理由にならない。"
    },
    {
      "no": 122,
      "sentence": "------- the recent rise in bean prices, the roastery will keep its current rates until June.",
      "choices": [
        {
          "label": "A",
          "text": "Except"
        },
        {
          "label": "B",
          "text": "Throughout"
        },
        {
          "label": "C",
          "text": "Despite"
        },
        {
          "label": "D",
          "text": "Besides"
        }
      ],
      "answer": "C",
      "tag": "前置詞",
      "note": "豆が値上がりしたのに、今の値段を据え置く。前半と後半が逆の向きなので Despite「〜にもかかわらず」。Besides「〜に加えて」、Throughout「〜のあいだずっと」、Except「〜を除いて」ではつながらない。"
    },
    {
      "no": 123,
      "sentence": "Please ------- our service department immediately of any unusual noise coming from your tractor's engine.",
      "choices": [
        {
          "label": "A",
          "text": "report"
        },
        {
          "label": "B",
          "text": "notify"
        },
        {
          "label": "C",
          "text": "announce"
        },
        {
          "label": "D",
          "text": "mention"
        }
      ],
      "answer": "B",
      "tag": "語彙",
      "note": "4つとも「知らせる」に近い語。決め手は後ろの形で、「人 + of + 事柄」を取れるのは notify だけ。announce, report, mention は知らせる事柄を目的語にするので、部署を目的語にして of を続けられない。"
    },
    {
      "no": 124,
      "sentence": "The co-working space chose its new printers for their ------- and low running costs.",
      "choices": [
        {
          "label": "A",
          "text": "reliable"
        },
        {
          "label": "B",
          "text": "rely"
        },
        {
          "label": "C",
          "text": "reliably"
        },
        {
          "label": "D",
          "text": "reliability"
        }
      ],
      "answer": "D",
      "tag": "品詞",
      "note": "所有格 their のあとで、and の後ろの名詞 costs と並ぶので名詞の reliability。rely は動詞、reliable は形容詞、reliably は副詞。"
    },
    {
      "no": 125,
      "sentence": "Of the three wedding packages, ------- includes live music, so couples must hire a band separately.",
      "choices": [
        {
          "label": "A",
          "text": "none"
        },
        {
          "label": "B",
          "text": "all"
        },
        {
          "label": "C",
          "text": "each"
        },
        {
          "label": "D",
          "text": "both"
        }
      ],
      "answer": "A",
      "tag": "代名詞・限定詞",
      "note": "後半の「だからバンドは別に頼む必要がある」から、どれにも生演奏が入っていない。none。each では全部に入っていることになり、後半と矛盾する。all と both は動詞が include になり、both は2つについての語。"
    },
    {
      "no": 126,
      "sentence": "The opening date for the new showroom remains ------- until the city approves the building permit.",
      "choices": [
        {
          "label": "A",
          "text": "accurate"
        },
        {
          "label": "B",
          "text": "tentative"
        },
        {
          "label": "C",
          "text": "regular"
        },
        {
          "label": "D",
          "text": "mandatory"
        }
      ],
      "answer": "B",
      "tag": "語彙",
      "note": "市の許可が下りるまでは、開店日はまだ決まりきっていない。「仮の」の tentative。accurate「正確な」、regular「定期の」、mandatory「義務の」は、許可を待つ状態を表さない。"
    },
    {
      "no": 127,
      "sentence": "Repairs to the roasting machine ------- by a technician from the manufacturer next Tuesday.",
      "choices": [
        {
          "label": "A",
          "text": "will make"
        },
        {
          "label": "B",
          "text": "have made"
        },
        {
          "label": "C",
          "text": "will be made"
        },
        {
          "label": "D",
          "text": "making"
        }
      ],
      "answer": "C",
      "tag": "動詞形",
      "note": "主語 Repairs は「行われる」側で、後ろに by a technician がある。受け身の will be made。will make と have made は能動で、修理が何かを作ることになる。making は述語動詞になれない。"
    },
    {
      "no": 128,
      "sentence": "The co-working space will extend its evening hours ------- enough members sign up for the new plan.",
      "choices": [
        {
          "label": "A",
          "text": "unless"
        },
        {
          "label": "B",
          "text": "whether"
        },
        {
          "label": "C",
          "text": "although"
        },
        {
          "label": "D",
          "text": "if"
        }
      ],
      "answer": "D",
      "tag": "接続詞",
      "note": "十分な人数が申し込めば、夜の時間を延ばす。条件の if。unless では「申し込まなければ延ばす」と逆になる。whether は or not が要り、although「〜だけれど」では条件にならない。"
    },
    {
      "no": 129,
      "sentence": "Ms. Bui was praised by the owners for her ------- during the venue's busiest wedding season.",
      "choices": [
        {
          "label": "A",
          "text": "diligence"
        },
        {
          "label": "B",
          "text": "incentive"
        },
        {
          "label": "C",
          "text": "proximity"
        },
        {
          "label": "D",
          "text": "tendency"
        }
      ],
      "answer": "A",
      "tag": "語彙",
      "note": "いちばん忙しい時期の働きぶりをほめられた、という文。「勤勉さ」の diligence。tendency「傾向」、proximity「近さ」、incentive「奨励金」は、ほめられる理由にならない。"
    },
    {
      "no": 130,
      "sentence": "To thank long-time customers, the dealer now provides ------- delivery of spare parts within the county.",
      "choices": [
        {
          "label": "A",
          "text": "complimentary"
        },
        {
          "label": "B",
          "text": "occasional"
        },
        {
          "label": "C",
          "text": "partial"
        },
        {
          "label": "D",
          "text": "delayed"
        }
      ],
      "answer": "A",
      "tag": "語彙",
      "note": "4つとも delivery の前に置ける。決め手は文頭の「長年の客へのお礼に」。お礼になるのは無料の配達なので complimentary。delayed「遅れた」、partial「一部の」、occasional「ときどきの」はお礼にならない。"
    }
  ],
  "part6": [
    {
      "no": 1,
      "passageType": "e-mail",
      "passage": "To: Rachel Asante <rasante@mailpoint.com>\nFrom: Liam Byrne <lbyrne@baxterhotel.com>\nDate: October 2\nSubject: Your upcoming stay\n\nDear Ms. Asante,\n\nThank you for booking a room at the Baxter Hotel from October 14 to 17. I am writing to let you know that our fitness center will be §131§ closed during your stay. All of the machines are being replaced with newer models, and the work will take about two weeks. §132§, guests may use Active Life Gym, two blocks away, at no cost. §133§ The gym also offers yoga classes every morning, and hotel guests are §134§ to join them.\n\nWe apologize for any inconvenience.\n\nSincerely,\n\nLiam Byrne\nGuest Services Manager\nBaxter Hotel",
      "intro": "Questions 131-134 refer to the following e-mail.",
      "questions": [
        {
          "no": 131,
          "choices": [
            {
              "label": "A",
              "text": "temporariness"
            },
            {
              "label": "B",
              "text": "temporaries"
            },
            {
              "label": "C",
              "text": "temporary"
            },
            {
              "label": "D",
              "text": "temporarily"
            }
          ],
          "answer": "D",
          "type": "pos",
          "note": "will be と closed のあいだで、過去分詞 closed を修飾するので副詞の temporarily「一時的に」。temporary は形容詞、temporariness と temporaries は名詞。"
        },
        {
          "no": 132,
          "choices": [
            {
              "label": "A",
              "text": "In the meantime"
            },
            {
              "label": "B",
              "text": "In other words"
            },
            {
              "label": "C",
              "text": "On the other hand"
            },
            {
              "label": "D",
              "text": "For instance"
            }
          ],
          "answer": "A",
          "type": "transition",
          "note": "前の文は「工事に2週間かかる」。そのあいだは近くのジムを使える、という流れなので In the meantime「その間」。In other words は言い換え、On the other hand は対比、For instance は例で、前の文とつながらない。"
        },
        {
          "no": 133,
          "choices": [
            {
              "label": "A",
              "text": "Simply show your room key at its front desk."
            },
            {
              "label": "B",
              "text": "Your room has been upgraded at no extra charge."
            },
            {
              "label": "C",
              "text": "The new machines were made by a famous company."
            },
            {
              "label": "D",
              "text": "Breakfast is served in our lobby from 6:30 A.M."
            }
          ],
          "answer": "A",
          "type": "sentence",
          "note": "直前はジムを無料で使えるという話、直後は The gym also offers と「ジムはほかにも」と続く。its が直前のジムを受け、使い方を言う文が入る。新しい機械の作り手の話は machines という語だけが同じで、流れが戻ってしまう。朝食と部屋の格上げは、ジムの話とつながらない。"
        },
        {
          "no": 134,
          "choices": [
            {
              "label": "A",
              "text": "likely"
            },
            {
              "label": "B",
              "text": "proud"
            },
            {
              "label": "C",
              "text": "welcome"
            },
            {
              "label": "D",
              "text": "eager"
            }
          ],
          "answer": "C",
          "type": "vocab",
          "note": "ジムのヨガ教室に、ホテルの客も「参加してよい」。be welcome to do の welcome。eager は客の気持ちを決めつけることになり、likely「〜しそうだ」、proud「誇りに思う」も案内の文に合わない。"
        }
      ],
      "range": "131-134"
    },
    {
      "no": 2,
      "passageType": "notice",
      "passage": "Notice to Customers\n\nStarting on June 1, the Apex Car Rental counter at Tampa Airport will move from the arrivals hall to the new parking garage. The new location is more §135§ for drivers because it connects directly to the highway. Customers who have already reserved a vehicle for June do not need to take any action. Free shuttle buses §136§ between the terminal and the garage every ten minutes. Please allow extra time when you §137§ your vehicle at the end of your trip. §138§ Our staff will be happy to answer any questions about the move.\n\nApex Car Rental",
      "intro": "Questions 135-138 refer to the following notice.",
      "questions": [
        {
          "no": 135,
          "choices": [
            {
              "label": "A",
              "text": "convene"
            },
            {
              "label": "B",
              "text": "conveniently"
            },
            {
              "label": "C",
              "text": "convenient"
            },
            {
              "label": "D",
              "text": "convenience"
            }
          ],
          "answer": "C",
          "type": "pos",
          "note": "is more のあとで主語 The new location の様子を言う形容詞の convenient。convenience は名詞、conveniently は副詞、convene は動詞。"
        },
        {
          "no": 136,
          "choices": [
            {
              "label": "A",
              "text": "will run"
            },
            {
              "label": "B",
              "text": "have run"
            },
            {
              "label": "C",
              "text": "running"
            },
            {
              "label": "D",
              "text": "were run"
            }
          ],
          "answer": "A",
          "type": "verb",
          "note": "6月1日から始まる移転の案内なので、シャトルが走るのはこれから。will run。have run と were run は過去のこと、running は述語動詞になれない。"
        },
        {
          "no": 137,
          "choices": [
            {
              "label": "A",
              "text": "rent"
            },
            {
              "label": "B",
              "text": "return"
            },
            {
              "label": "C",
              "text": "wash"
            },
            {
              "label": "D",
              "text": "reserve"
            }
          ],
          "answer": "B",
          "type": "vocab",
          "note": "at the end of your trip「旅の終わりに」車をどうするか。返すので return。rent と reserve は旅の前、wash は客がすることではない。"
        },
        {
          "no": 138,
          "choices": [
            {
              "label": "A",
              "text": "The arrivals hall will be repainted next year."
            },
            {
              "label": "B",
              "text": "Our downtown office is open until 9:00 P.M."
            },
            {
              "label": "C",
              "text": "Shuttle tickets may be purchased from the driver."
            },
            {
              "label": "D",
              "text": "Simply follow the signs marked \"Rental Return\" near the airport."
            }
          ],
          "answer": "D",
          "type": "sentence",
          "note": "直前は「車を返すときは時間に余裕を」。返却の場所への行き方を言う文が続く。シャトルの切符の文は shuttle という語だけ同じで、本文の Free shuttle buses と矛盾する。到着ロビーの塗り替えと町の営業所は、移転の案内から外れる。"
        }
      ],
      "range": "135-138"
    },
    {
      "no": 3,
      "passageType": "article",
      "passage": "Catering Firm Opens Second Kitchen\n\nPITTSBURGH (May 9)—Brick Oven Catering has opened a second kitchen on Liberty Avenue. §139§ The company, which prepares food for weddings and business events, had been turning down orders for more than a year. \"We simply did not have enough oven space,\" said owner Sofia Alvarez. The new kitchen is twice the size of the original one. §140§, it has a loading area where three vans can be filled at once. Ms. Alvarez has already hired twelve new cooks. She §141§ a delivery team later this summer. Customers can also place orders more §142§ through the company's new Web site.",
      "intro": "Questions 139-142 refer to the following article.",
      "questions": [
        {
          "no": 139,
          "choices": [
            {
              "label": "A",
              "text": "The firm's chefs won a national award last year."
            },
            {
              "label": "B",
              "text": "Liberty Avenue will be closed to traffic during the work."
            },
            {
              "label": "C",
              "text": "Tickets for the opening event sold out within hours."
            },
            {
              "label": "D",
              "text": "The move follows several years of rising demand."
            }
          ],
          "answer": "D",
          "type": "sentence",
          "note": "直後に「1年以上注文を断っていた」とある。2つめの厨房を開いた理由として、注文が増え続けていたという文が入る。賞の話は理由にならず、開店イベントの切符は opening という語だけが同じ。通りの通行止めは、すでに開いた厨房の話と時期が合わない。"
        },
        {
          "no": 140,
          "choices": [
            {
              "label": "A",
              "text": "In addition"
            },
            {
              "label": "B",
              "text": "However"
            },
            {
              "label": "C",
              "text": "Instead"
            },
            {
              "label": "D",
              "text": "Otherwise"
            }
          ],
          "answer": "A",
          "type": "transition",
          "note": "「広さが2倍」に「バン3台に一度に積める場所がある」を足している。同じ向きの追加なので In addition。However は逆、Otherwise は「そうでなければ」、Instead は「その代わりに」でつながらない。"
        },
        {
          "no": 141,
          "choices": [
            {
              "label": "A",
              "text": "adding"
            },
            {
              "label": "B",
              "text": "has added"
            },
            {
              "label": "C",
              "text": "added"
            },
            {
              "label": "D",
              "text": "will add"
            }
          ],
          "answer": "D",
          "type": "verb",
          "note": "文末に later this summer「この夏の後半に」があるので、これからのこと。will add。added と has added は済んだこと、adding は述語動詞になれない。"
        },
        {
          "no": 142,
          "choices": [
            {
              "label": "A",
              "text": "eased"
            },
            {
              "label": "B",
              "text": "easily"
            },
            {
              "label": "C",
              "text": "ease"
            },
            {
              "label": "D",
              "text": "easy"
            }
          ],
          "answer": "B",
          "type": "pos",
          "note": "more のあとで動詞 place を修飾するので副詞の easily。easy は形容詞、ease は名詞か動詞、eased は過去分詞。"
        }
      ],
      "range": "139-142"
    },
    {
      "no": 4,
      "passageType": "memo",
      "passage": "To: All Sales Associates\nFrom: Daniel Brewer, Store Manager\nDate: February 3\nRe: Delivery scheduling\n\nAs of next Monday, customers who buy large items will choose their delivery time at the register. Until now, our drivers have called each customer the day before. This method has often §143§ in missed calls and late deliveries. With the new system, customers will see the available two-hour windows on a screen and select the most §144§ one. §145§ They will also receive a reminder on the morning of the delivery. §146§, please remind customers to measure their doorways carefully before they buy a sofa or cabinet.\n\nThank you for your help.",
      "intro": "Questions 143-146 refer to the following memo.",
      "questions": [
        {
          "no": 143,
          "choices": [
            {
              "label": "A",
              "text": "caused"
            },
            {
              "label": "B",
              "text": "brought"
            },
            {
              "label": "C",
              "text": "resulted"
            },
            {
              "label": "D",
              "text": "led"
            }
          ],
          "answer": "C",
          "type": "vocab",
          "note": "4つとも「結果を生む」に近い語。決め手は後ろの in。result in で「〜という結果になる」。caused と brought は直後に目的語を置き、led は to を取るので、in とつながらない。"
        },
        {
          "no": 144,
          "choices": [
            {
              "label": "A",
              "text": "suit"
            },
            {
              "label": "B",
              "text": "suitably"
            },
            {
              "label": "C",
              "text": "suitable"
            },
            {
              "label": "D",
              "text": "suitability"
            }
          ],
          "answer": "C",
          "type": "pos",
          "note": "the most と名詞の代わりの one のあいだなので形容詞の suitable。suit は動詞か名詞、suitably は副詞、suitability は名詞。"
        },
        {
          "no": 145,
          "choices": [
            {
              "label": "A",
              "text": "The register near the entrance was replaced last year."
            },
            {
              "label": "B",
              "text": "A confirmation will then be sent to them by text message."
            },
            {
              "label": "C",
              "text": "Our drivers will be given new uniforms next month."
            },
            {
              "label": "D",
              "text": "Many customers have praised the comfort of our sofas."
            }
          ],
          "answer": "B",
          "type": "sentence",
          "note": "直前は客が時間を選ぶ、直後は They will also receive a reminder「当日の朝にも知らせが届く」。also が受けるのは、選んだあとに届く確認の知らせ。運転手の制服とレジの交換は drivers と register という語だけが同じで、話がそれる。ソファの評判も流れに合わない。"
        },
        {
          "no": 146,
          "choices": [
            {
              "label": "A",
              "text": "In addition"
            },
            {
              "label": "B",
              "text": "Even so"
            },
            {
              "label": "C",
              "text": "Instead"
            },
            {
              "label": "D",
              "text": "Otherwise"
            }
          ],
          "answer": "A",
          "type": "transition",
          "note": "新しい仕組みの説明のあとに、販売員へのお願いをもう1つ足している。In addition。Even so「それでも」、Instead「その代わりに」、Otherwise「そうでなければ」は前の文と向きが合わない。"
        }
      ],
      "range": "143-146"
    }
  ],
  "part7single": [
    {
      "no": 1,
      "kind": "single",
      "passageType": "text-message chain",
      "passages": [
        {
          "type": "text-message chain",
          "body": "Maya Barker (9:02 A.M.)\nAre you still at the client's site? The Atkinson family wants to move the kitchen window.\n\nTom Ansari (9:04 A.M.)\nI'm here now. Which wall?\n\nMaya Barker (9:05 A.M.)\nThe east one, so they can see the garden while they cook.\n\nTom Ansari (9:07 A.M.)\nThe builders haven't closed in that wall yet. Only the frame is up.\n\nMaya Barker (9:08 A.M.)\nGood, there's still time. I'll redraw the plan this afternoon.\n\nTom Ansari (9:10 A.M.)\nI'll take some measurements and send you photos of that side.\n\nMaya Barker (9:11 A.M.)\nThat would help. Mr. Atkinson wants the revised drawings by Friday."
        }
      ],
      "intro": "Questions 147-148 refer to the following text-message chain.",
      "questions": [
        {
          "no": 147,
          "question": "For what type of business do the writers most likely work?",
          "choices": [
            {
              "label": "A",
              "text": "A photography studio"
            },
            {
              "label": "B",
              "text": "A garden supply store"
            },
            {
              "label": "C",
              "text": "A construction company"
            },
            {
              "label": "D",
              "text": "A building design firm"
            }
          ],
          "answer": "D",
          "qType": "person",
          "note": "客の家の窓の位置を変えるために図面を描き直し、改訂した drawings を渡す。建物の設計事務所。builders は壁を作っている別の人たち、garden は窓から見たいもの、photos は寸法と一緒に送るもので、どれも2人の仕事ではない。"
        },
        {
          "no": 148,
          "question": "At 9:08 A.M., what does Ms. Barker most likely mean when she writes, \"there's still time\"?",
          "choices": [
            {
              "label": "A",
              "text": "The drawings are not due until next week."
            },
            {
              "label": "B",
              "text": "The builders are working too slowly."
            },
            {
              "label": "C",
              "text": "Mr. Ansari can stay at the site longer."
            },
            {
              "label": "D",
              "text": "The window can still be moved."
            }
          ],
          "answer": "D",
          "qType": "intent",
          "note": "直前に「その壁はまだ閉じていない。骨組みだけ」。壁が仕上がる前なので、窓の位置をまだ変えられる、という意味。期限は今週の金曜で来週ではない。作業の遅さや、現場に長くいられるかの話はしていない。"
        }
      ],
      "range": "147-148"
    },
    {
      "no": 2,
      "kind": "single",
      "passageType": "letter",
      "passages": [
        {
          "type": "letter",
          "heading": "Atlantic Community Bank\n410 Tryon Street, Charlotte, NC 28202",
          "body": "March 3\n\nMr. Victor Bose\n27 Pine Avenue\nCharlotte, NC 28205\n\nDear Mr. Bose,\n\nOur records show that you rent safe deposit box 218 at our Elm Road branch. After forty years in the same building, that branch will close on May 29 and reopen in a larger space at 75 Market Street on June 2. The vault at Market Street has been built to a different design. Every box there will therefore have a new number and a new key.\n\nPlease visit the Elm Road branch before May 22 so that a staff member can record the contents of your box with you. We will then move everything to the new vault, and your replacement key will be available at Market Street from June 2. Your annual rental fee will not change.\n\nIf you have any questions regarding this change, please call me at 704-555-0163.\n\nSincerely,\n\nNora Bryant\nBranch Manager"
        }
      ],
      "intro": "Questions 149-150 refer to the following letter.",
      "questions": [
        {
          "no": 149,
          "question": "What is the purpose of the letter?",
          "choices": [
            {
              "label": "A",
              "text": "To ask a customer to close an account"
            },
            {
              "label": "B",
              "text": "To explain how a move will affect a customer"
            },
            {
              "label": "C",
              "text": "To invite a customer to an opening event"
            },
            {
              "label": "D",
              "text": "To announce a new rental fee"
            }
          ],
          "answer": "B",
          "qType": "purpose",
          "note": "支店の移転で、Bose さんの貸金庫の番号と鍵が変わること、その前にすることを知らせる手紙。料金は変わらないと書いてある。新しい店は開くが、式典への招待はない。口座を閉じる話もない。"
        },
        {
          "no": 150,
          "question": "What is indicated about box 218?",
          "choices": [
            {
              "label": "A",
              "text": "It is now at Market Street."
            },
            {
              "label": "B",
              "text": "Its fee will increase in June."
            },
            {
              "label": "C",
              "text": "It must be emptied by May 22."
            },
            {
              "label": "D",
              "text": "Its number will be changed."
            }
          ],
          "answer": "D",
          "qType": "infer",
          "note": "Every box there will therefore have a new number の there は、1つ前の文の Market Street の金庫。箱が移されるので、218 という番号は変わる。今はまだ Elm Road にある。5月22日までにするのは中身の記録で、空にすることではない。料金は変わらない。"
        }
      ],
      "range": "149-150"
    },
    {
      "no": 3,
      "kind": "single",
      "passageType": "article",
      "passages": [
        {
          "type": "article",
          "heading": "Law Firm Offers Free Advice to New Businesses",
          "body": "SACRAMENTO (September 8)—Barnes & Ayala Law will hold a free legal clinic for small-business owners on the second Saturday of every month, starting in October. Visitors may bring a lease, a supplier contract, or any other agreement and have it reviewed by an experienced attorney for thirty minutes. Appointments are not required, but those who register online will be seen first.\n\nThe idea came from Diana Ayala, who ran a bakery for six years before she studied law and joined the firm. \"Many owners sign their first lease without fully understanding it,\" she said. \"They discover a problem only when the landlord raises the rent.\"\n\nRegistration opens on September 15 at www.barnesayala.com/clinic."
        }
      ],
      "intro": "Questions 151-152 refer to the following article.",
      "questions": [
        {
          "no": 151,
          "question": "Who most likely is Ms. Ayala?",
          "choices": [
            {
              "label": "A",
              "text": "A bakery owner"
            },
            {
              "label": "B",
              "text": "A landlord"
            },
            {
              "label": "C",
              "text": "A supplier"
            },
            {
              "label": "D",
              "text": "A lawyer"
            }
          ],
          "answer": "D",
          "qType": "person",
          "note": "パン屋を6年やったあと、法律を学んで事務所に入った。社名にも Ayala が入っている。今は弁護士。パン屋は昔のこと。landlord と supplier は、相談に来る人が結ぶ契約の相手。"
        },
        {
          "no": 152,
          "question": "What is suggested about the clinic?",
          "choices": [
            {
              "label": "A",
              "text": "It began in September."
            },
            {
              "label": "B",
              "text": "It is held every Saturday."
            },
            {
              "label": "C",
              "text": "Registered visitors will wait less."
            },
            {
              "label": "D",
              "text": "Each review lasts one hour."
            }
          ],
          "answer": "C",
          "qType": "infer",
          "note": "予約は要らないが、ネットで登録した人が先に見てもらえる。登録すれば待つ時間が短い。開くのは毎月第2土曜。1回は30分。9月は登録の受付が始まる月で、相談会は10月から。"
        }
      ],
      "range": "151-152"
    },
    {
      "no": 4,
      "kind": "single",
      "passageType": "memo",
      "passages": [
        {
          "type": "memo",
          "body": "To: All Store Managers\nFrom: Kevin Appiah, Regional Operations\nDate: November 4\nRe: Pickup lockers\n\nAs you know, Best Care Pharmacy installed prescription pickup lockers at six stores this summer. Customers at those locations can collect their orders at any hour by entering a code sent to their phones. The results have been encouraging, and lockers will be added to the remaining fourteen stores by the end of January.\n\nA technician will contact each of you to schedule the installation. Each unit needs a space near the entrance about two meters wide, so please identify a suitable location before the technician's visit. Note that medicines requiring refrigeration cannot be placed in the lockers. Those must still be handed to customers at the counter by a pharmacist.\n\nKevin Appiah"
        }
      ],
      "intro": "Questions 153-154 refer to the following memo.",
      "questions": [
        {
          "no": 153,
          "question": "What is one purpose of the memo?",
          "choices": [
            {
              "label": "A",
              "text": "To prepare managers for an installation"
            },
            {
              "label": "B",
              "text": "To report a problem with a code system"
            },
            {
              "label": "C",
              "text": "To announce a store opening"
            },
            {
              "label": "D",
              "text": "To request feedback from customers"
            }
          ],
          "answer": "A",
          "qType": "purpose",
          "note": "残り14店にもロッカーを入れるので、技術者から連絡が来ること、入口近くに場所を決めておくことを店長に伝えている。新しい店の開店ではない。コードの仕組みは問題なく、結果は上々と書いてある。"
        },
        {
          "no": 154,
          "question": "According to the memo, what must be given out by a pharmacist?",
          "choices": [
            {
              "label": "A",
              "text": "Items that are too large for a locker"
            },
            {
              "label": "B",
              "text": "Codes for opening the lockers"
            },
            {
              "label": "C",
              "text": "Medicines that must be kept cold"
            },
            {
              "label": "D",
              "text": "Orders placed at the first six stores"
            }
          ],
          "answer": "C",
          "qType": "detail",
          "note": "最後の文の Those は、1つ前の文の「冷蔵が必要な薬」。それは今までどおり薬剤師が窓口で渡す。最初の6店の注文はロッカーで受け取れる。コードは電話に届く。2メートルはロッカーを置く場所の幅で、品物の大きさではない。"
        }
      ],
      "range": "153-154"
    },
    {
      "no": 5,
      "kind": "single",
      "passageType": "comment card",
      "passages": [
        {
          "type": "comment card",
          "heading": "Arden Community Theater\nTell us about your evening! Our volunteers read every card.",
          "body": "Name: Lucy Bishop\nPerformance: The Long Weekend, Saturday, April 12\n\nThis was my third visit this season, and the acting was the best yet. As someone who designs costumes for a living, I especially admired the dresses in the second act. However, the seat numbers in the balcony are very hard to read in the dark. I sat in someone else's place until an usher pointed it out. Perhaps they could be painted in a lighter color.\n\nI also tried to buy a program during the intermission, but they had all been sold. I would happily pay a little more if you printed additional copies. And if you ever need help with costumes, I would be glad to volunteer."
        }
      ],
      "intro": "Questions 155-157 refer to the following comment card.",
      "questions": [
        {
          "no": 155,
          "question": "Who most likely is Ms. Bishop?",
          "choices": [
            {
              "label": "A",
              "text": "An usher"
            },
            {
              "label": "B",
              "text": "An actor"
            },
            {
              "label": "C",
              "text": "A clothing designer"
            },
            {
              "label": "D",
              "text": "A theater volunteer"
            }
          ],
          "answer": "C",
          "qType": "person",
          "note": "手書きの部分は客の Bishop さんの言葉で、仕事で衣装をデザインしていると書いている。usher は席を教えてくれた人。volunteers は上の印刷部分の劇場側の人たちで、Bishop さんは「手伝ってもよい」と言っているだけ。"
        },
        {
          "no": 156,
          "question": "What problem does Ms. Bishop mention?",
          "choices": [
            {
              "label": "A",
              "text": "An usher gave her the wrong seat."
            },
            {
              "label": "B",
              "text": "Some costumes were damaged."
            },
            {
              "label": "C",
              "text": "Some numbers were difficult to see."
            },
            {
              "label": "D",
              "text": "The program was too expensive."
            }
          ],
          "answer": "C",
          "qType": "detail",
          "note": "2階席の座席番号が暗くて読みにくい。案内係は間違いを教えてくれた側で、間違えさせたのではない。衣装はほめている。パンフレットは高いのではなく売り切れで、もっと払ってもよいと言っている。"
        },
        {
          "no": 157,
          "question": "What does Ms. Bishop offer to do?",
          "choices": [
            {
              "label": "A",
              "text": "Paint the seat numbers"
            },
            {
              "label": "B",
              "text": "Pay for extra programs"
            },
            {
              "label": "C",
              "text": "Attend another show this season"
            },
            {
              "label": "D",
              "text": "Help with the theater's costumes"
            }
          ],
          "answer": "D",
          "qType": "detail",
          "note": "最後の文で、衣装の手伝いを申し出ている。番号の塗り直しは劇場にしてほしいこと。パンフレットは増刷すれば少し高くても買う、という話で、代金を出すとは言っていない。今季3回目の観劇だが、次に来る話はない。"
        }
      ],
      "range": "155-157"
    },
    {
      "no": 6,
      "kind": "single",
      "passageType": "product information",
      "passages": [
        {
          "type": "product information",
          "heading": "Baking Trade Monthly\nNew on the Market",
          "body": "Avanti Machines has released the DX-40, a dough divider designed for small bakeries. The machine cuts a single batch of dough into forty equal pieces in less than a minute. — [1] — Its steel bowl can be removed without tools, which makes cleaning considerably faster than with earlier models.\n\nThe DX-40 is about the size of a kitchen chair and runs on a standard wall outlet. — [2] — Bakers who tested it for this magazine said the pieces were more consistent than those they had cut by hand. One owner reported that the machine saves her staff nearly an hour every morning. — [3] —\n\nThe DX-40 sells for $3,900 and comes with a two-year warranty. Readers who order before July 31 will receive a second bowl at no cost. — [4] — Additional details are available at www.avantimachines.com/dx40."
        }
      ],
      "intro": "Questions 158-160 refer to the following product information.",
      "questions": [
        {
          "no": 158,
          "question": "What is indicated about the DX-40?",
          "choices": [
            {
              "label": "A",
              "text": "It takes an hour to divide a batch."
            },
            {
              "label": "B",
              "text": "It is easier to clean than older machines."
            },
            {
              "label": "C",
              "text": "It was designed for large factories."
            },
            {
              "label": "D",
              "text": "It comes with a one-year warranty."
            }
          ],
          "answer": "B",
          "qType": "infer",
          "note": "ボウルが道具なしで外れ、前の型より掃除がずっと速い。小さなパン屋向けで、保証は2年。1時間は、ある店で毎朝浮いた時間で、1回分を分けるのは1分もかからない。"
        },
        {
          "no": 159,
          "question": "The word \"standard\" in paragraph 2, line 1, is closest in meaning to",
          "choices": [
            {
              "label": "A",
              "text": "excellent"
            },
            {
              "label": "B",
              "text": "ordinary"
            },
            {
              "label": "C",
              "text": "official"
            },
            {
              "label": "D",
              "text": "required"
            }
          ],
          "answer": "B",
          "qType": "synonym",
          "note": "a standard wall outlet は、どこにでもある普通の壁のコンセント。特別な工事が要らない、という意味なので ordinary。excellent「優れた」、official「公式の」、required「必須の」は合わない。"
        },
        {
          "no": 160,
          "question": "In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n\"Her employees now use that time to prepare cakes and pastries.\"",
          "choices": [
            {
              "label": "A",
              "text": "[1]"
            },
            {
              "label": "B",
              "text": "[2]"
            },
            {
              "label": "C",
              "text": "[3]"
            },
            {
              "label": "D",
              "text": "[4]"
            }
          ],
          "answer": "C",
          "qType": "insert",
          "note": "Her と that time が受けるものが要る。直前に「ある店主の店で毎朝1時間近く浮いた」とある位置。その1時間の使い道を言う文になる。ほかの位置の前には、女性の店主も浮いた時間も出てこない。"
        }
      ],
      "range": "158-160"
    },
    {
      "no": 7,
      "kind": "single",
      "passageType": "receipt",
      "passages": [
        {
          "type": "receipt",
          "heading": "Allied Camera Rental\n88 Bloor Street West, Toronto, ON M5S 1M5",
          "body": "Receipt No. 40217\nDate: August 21\nCustomer: Bear Creek Films (contact: Rosa Alonso)\nRental period: August 22-26 (5 days)\n\n| Item | Days | Amount |\n| Cinema camera kit | 5 | $1,250.00 |\n| Wireless microphone set (2) | 5 | $300.00 |\n| LED light panel (3) | 5 | $450.00 |\n| Subtotal | | $2,000.00 |\n| Weekly rate discount (10%) | | -$200.00 |\n| HST (13%) | | $234.00 |\n| Total | | $2,034.00 |\n| Deposit paid July 30 | | -$500.00 |\n| Balance paid by card | | $1,534.00 |\n\nNotes: Rentals of five days or more are charged at the weekly rate. All equipment is due back by 6:00 P.M. on August 26. Ms. Alonso asked for a spare camera battery, but none were in stock."
        }
      ],
      "intro": "Questions 161-163 refer to the following receipt.",
      "questions": [
        {
          "no": 161,
          "question": "Who most likely is Ms. Alonso?",
          "choices": [
            {
              "label": "A",
              "text": "An employee of a film company"
            },
            {
              "label": "B",
              "text": "A rental shop clerk"
            },
            {
              "label": "C",
              "text": "A battery supplier"
            },
            {
              "label": "D",
              "text": "A lighting store owner"
            }
          ],
          "answer": "A",
          "qType": "person",
          "note": "客の欄に Bear Creek Films の担当として名前がある。映像の会社の人。レシートを出したのは貸し出す店の側。電池は在庫が無かった品、照明は借りた機材で、どちらも Alonso さんの仕事ではない。"
        },
        {
          "no": 162,
          "question": "How much was charged before tax?",
          "choices": [
            {
              "label": "A",
              "text": "$1,534.00"
            },
            {
              "label": "B",
              "text": "$1,800.00"
            },
            {
              "label": "C",
              "text": "$2,000.00"
            },
            {
              "label": "D",
              "text": "$2,034.00"
            }
          ],
          "answer": "B",
          "qType": "detail",
          "note": "小計 $2,000 から週料金の割引 $200 を引いた $1,800 に税がかかる (13%で $234)。$2,000 は割引前、$2,034 は税込みの合計、$1,534 は手付金を引いたあとカードで払った額。"
        },
        {
          "no": 163,
          "question": "What is indicated on the receipt?",
          "choices": [
            {
              "label": "A",
              "text": "Part of the cost was paid in advance."
            },
            {
              "label": "B",
              "text": "The discount applies to all rentals."
            },
            {
              "label": "C",
              "text": "A spare battery was included."
            },
            {
              "label": "D",
              "text": "The equipment is due back on August 22."
            }
          ],
          "answer": "A",
          "qType": "infer",
          "note": "7月30日に手付金 $500 を払っている。予備の電池は在庫が無かった。8月22日は借り始めの日で、返すのは26日。割引は5日以上の貸し出しだけ。"
        }
      ],
      "range": "161-163"
    },
    {
      "no": 8,
      "kind": "single",
      "passageType": "online chat discussion",
      "passages": [
        {
          "type": "online chat discussion",
          "body": "Hannah Banerjee [10:02 A.M.]\nThe new phone goes on sale Friday, and we've already had 300 pre-orders online. How many can each store expect?\n\nRaj Agarwal [10:04 A.M.]\nThe warehouse is sending 40 to each location on Thursday. The downtown store is getting 80.\n\nHannah Banerjee [10:05 A.M.]\nWill the pre-orders come out of those?\n\nRaj Agarwal [10:06 A.M.]\nNo, they'll be shipped straight to customers' homes.\n\nLeo Bangura [10:08 A.M.]\nThat's a relief. Last time, people who had pre-ordered picked theirs up in the store, and we had nothing left for walk-ins.\n\nHannah Banerjee [10:09 A.M.]\nWhat about the cases? Customers always want them on the first day.\n\nRaj Agarwal [10:11 A.M.]\nThey're on a separate truck. It may not arrive until Saturday.\n\nLeo Bangura [10:12 A.M.]\nThen I'll put a sign by the counter.\n\nHannah Banerjee [10:14 A.M.]\nGood idea. Let's also offer a discount on cases to anyone who buys a phone this weekend.\n\nRaj Agarwal [10:15 A.M.]\nI'll check with the marketing department about whether we can do that.\n\nLeo Bangura [10:16 A.M.]\nIf we can, I'll add it to the sign."
        }
      ],
      "intro": "Questions 164-167 refer to the following online chat discussion.",
      "questions": [
        {
          "no": 164,
          "question": "Where do the writers most likely work?",
          "choices": [
            {
              "label": "A",
              "text": "At a mobile phone carrier"
            },
            {
              "label": "B",
              "text": "At a sign shop"
            },
            {
              "label": "C",
              "text": "At a shipping company"
            },
            {
              "label": "D",
              "text": "At a marketing agency"
            }
          ],
          "answer": "A",
          "qType": "person",
          "note": "新しい電話の発売、各店への割り当て、店頭の客の話をしている。携帯電話の会社。倉庫やトラックは品物を送る側の話、marketing は相談する社内の別の部署、sign は店に貼る掲示で、どれも書き手の勤め先ではない。"
        },
        {
          "no": 165,
          "question": "What does Mr. Agarwal indicate about the pre-ordered phones?",
          "choices": [
            {
              "label": "A",
              "text": "They will be sent to the downtown store."
            },
            {
              "label": "B",
              "text": "They will not be taken from store supplies."
            },
            {
              "label": "C",
              "text": "They will arrive on Saturday."
            },
            {
              "label": "D",
              "text": "They will be delivered on Thursday."
            }
          ],
          "answer": "B",
          "qType": "detail",
          "note": "10:05 の those は、その前の「各店に40台、中心街の店に80台」。予約分はそこから出すのではなく、客の家へ直接送る。土曜に着くかもしれないのはケース。木曜に届くのは店の分。"
        },
        {
          "no": 166,
          "question": "At 10:08 A.M., what does Mr. Bangura most likely mean when he writes, \"That's a relief\"?",
          "choices": [
            {
              "label": "A",
              "text": "He is glad that the cases will arrive early."
            },
            {
              "label": "B",
              "text": "He no longer has to deliver phones to homes."
            },
            {
              "label": "C",
              "text": "He thinks fewer people have pre-ordered this time."
            },
            {
              "label": "D",
              "text": "He expects to have phones for walk-in customers."
            }
          ],
          "answer": "D",
          "qType": "intent",
          "note": "前回は予約客が店で受け取り、ふらりと来た客に渡す分が無くなった。今回は予約分が家に直接届くので、店の在庫が残る。ケースはむしろ遅れる。予約は300件あり、少ないとは言っていない。家に届けるのは倉庫の仕事。"
        },
        {
          "no": 167,
          "question": "What will Mr. Agarwal most likely do next?",
          "choices": [
            {
              "label": "A",
              "text": "Order more phone cases"
            },
            {
              "label": "B",
              "text": "Contact another department"
            },
            {
              "label": "C",
              "text": "Put up a sign"
            },
            {
              "label": "D",
              "text": "Call the warehouse"
            }
          ],
          "answer": "B",
          "qType": "infer",
          "note": "ケースの割引ができるか、marketing のチームに聞くと言っている。掲示を出すのは Bangura さん。ケースを追加で注文する話や、倉庫に電話する話は出ていない。"
        }
      ],
      "range": "164-167"
    },
    {
      "no": 9,
      "kind": "single",
      "passageType": "notice",
      "passages": [
        {
          "type": "notice",
          "heading": "Attention Anchor Freight Staff and Drivers",
          "body": "Beginning on Monday, July 7, the loading docks at our Columbus distribution center will be repaved. The work will be done in two stages so that the building can stay open. — [1] — From July 7 to 18, Docks 1 through 6 will be closed, and all trucks will use Docks 7 through 12 on the north side. From July 21 to August 1, the opposite will apply.\n\nBecause fewer docks will be available, drivers must book an arrival time through the Dock Planner app at least 24 hours in advance. — [2] — Trucks that arrive without a booking may have to wait until a space becomes available.\n\nStaff who normally park in the north lot should use the overflow lot on Clark Road during the first stage. — [3] — A shuttle van will run between it and the main entrance every fifteen minutes from 5:30 A.M. We expect some delays, particularly in the mornings. — [4] — Questions should be directed to the site manager, Omar Aziz, at extension 214."
        }
      ],
      "intro": "Questions 168-171 refer to the following notice.",
      "questions": [
        {
          "no": 168,
          "question": "What is the purpose of the notice?",
          "choices": [
            {
              "label": "A",
              "text": "To announce the opening of a parking lot"
            },
            {
              "label": "B",
              "text": "To introduce a new site manager"
            },
            {
              "label": "C",
              "text": "To explain a temporary change in operations"
            },
            {
              "label": "D",
              "text": "To ask drivers to try a new app"
            }
          ],
          "answer": "C",
          "qType": "purpose",
          "note": "荷積み場の舗装工事のあいだ、使える場所、予約、駐車場が一時的に変わることを知らせている。Clark Road の駐車場は前からある予備の場所で、新しく開くのではない。Aziz さんは問い合わせ先として名前が出るだけ。アプリは試すのではなく、予約に必ず使う。"
        },
        {
          "no": 169,
          "question": "Where should trucks be unloaded on July 24?",
          "choices": [
            {
              "label": "A",
              "text": "At Docks 1 through 6"
            },
            {
              "label": "B",
              "text": "At Docks 7 through 12"
            },
            {
              "label": "C",
              "text": "In the north lot"
            },
            {
              "label": "D",
              "text": "On Clark Road"
            }
          ],
          "answer": "A",
          "qType": "infer",
          "note": "7月24日は2つめの段階 (7月21日から8月1日)。the opposite「その逆」なので、閉じるのは7から12番、使うのは1から6番。最初の段階の向きのまま読むと7から12番を選んでしまう。north lot と Clark Road は職員の駐車場。"
        },
        {
          "no": 170,
          "question": "What is indicated about the shuttle van?",
          "choices": [
            {
              "label": "A",
              "text": "It will carry drivers to Docks 7 through 12."
            },
            {
              "label": "B",
              "text": "It will run only during the second stage."
            },
            {
              "label": "C",
              "text": "It will begin running at 5:00 A.M."
            },
            {
              "label": "D",
              "text": "It will connect a parking area to the building."
            }
          ],
          "answer": "D",
          "qType": "infer",
          "note": "between it and the main entrance の it は、前の文の Clark Road の予備駐車場。駐車場と建物の入口を結ぶ。走り始めは5時半。使うのは最初の段階で、2つめの段階ではない。運ぶのは職員で、トラックの運転手ではない。"
        },
        {
          "no": 171,
          "question": "In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n\"Those that do will be given priority at the gate.\"",
          "choices": [
            {
              "label": "A",
              "text": "[1]"
            },
            {
              "label": "B",
              "text": "[2]"
            },
            {
              "label": "C",
              "text": "[3]"
            },
            {
              "label": "D",
              "text": "[4]"
            }
          ],
          "answer": "B",
          "qType": "insert",
          "note": "Those that do は「そうする人たち」。直前に「24時間前までに到着時刻を予約すること」があれば、予約した運転手を指す。直後の「予約なしで来たトラックは待つことがある」とも対になる。ほかの位置の前には、do が受ける行動が無い。"
        }
      ],
      "range": "168-171"
    },
    {
      "no": 10,
      "kind": "single",
      "passageType": "form",
      "passages": [
        {
          "type": "form",
          "heading": "Baird Textile Mill\nShift Exchange Request",
          "body": "Employees who wish to exchange shifts must give this form to their supervisor at least three days before the earlier of the two shifts. Both employees must sign. Exchanges between departments are not permitted, and no exchange may result in more than six working days in a row.\n\nEmployee 1: Carmen Acosta\nDepartment: Weaving\nShift given up: Thursday, October 9, 6:00 A.M.-2:00 P.M.\n\nEmployee 2: Marcus Bello\nDepartment: Weaving\nShift given up: Saturday, October 11, 2:00 P.M.-10:00 P.M.\n\nReason for request: I have a dental appointment on Thursday morning. Marcus has agreed to work my shift, and I will take his Saturday shift in return.\n\nSignatures: Carmen Acosta, Marcus Bello\nDate submitted: October 7\n\nFOR SUPERVISOR USE ONLY\nApproved: [X] Yes   [ ] No\nComments: This arrived late. I am approving it only because Marcus told me in person that he is available that morning. Please follow the rule next time. — H. Banks"
        }
      ],
      "intro": "Questions 172-175 refer to the following form.",
      "questions": [
        {
          "no": 172,
          "question": "What is NOT stated as a rule on the form?",
          "choices": [
            {
              "label": "A",
              "text": "It must be submitted in advance."
            },
            {
              "label": "B",
              "text": "It must be checked by human resources."
            },
            {
              "label": "C",
              "text": "Both workers must sign it."
            },
            {
              "label": "D",
              "text": "The workers must be in the same department."
            }
          ],
          "answer": "B",
          "qType": "not",
          "note": "印刷の部分の決まりは、3日前までに上司へ出す、2人とも署名する、部署をまたがない、6日を超えて続けて働かない。人事部の確認はどこにも無い。用紙を受け取るのは supervisor。"
        },
        {
          "no": 173,
          "question": "By what date should the form have been submitted?",
          "choices": [
            {
              "label": "A",
              "text": "October 6"
            },
            {
              "label": "B",
              "text": "October 7"
            },
            {
              "label": "C",
              "text": "October 8"
            },
            {
              "label": "D",
              "text": "October 9"
            }
          ],
          "answer": "A",
          "qType": "infer",
          "note": "期限は「2つのシフトのうち早いほう」の3日前。早いのは10月9日なので6日。遅いほうの11日から数えると8日になる。7日は実際に出した日で、上司も遅れたと書いている。"
        },
        {
          "no": 174,
          "question": "What is suggested about Ms. Acosta?",
          "choices": [
            {
              "label": "A",
              "text": "Her dental appointment is on Saturday."
            },
            {
              "label": "B",
              "text": "She submitted the form before October 6."
            },
            {
              "label": "C",
              "text": "She works in a different department from Mr. Bello."
            },
            {
              "label": "D",
              "text": "She will work on a weekend evening."
            }
          ],
          "answer": "D",
          "qType": "infer",
          "note": "手書きの理由欄で、Bello さんの土曜のシフトを代わりに入ると書いている。そのシフトは午後2時から10時。2人とも Weaving。歯医者は木曜の朝。用紙を出したのは7日。"
        },
        {
          "no": 175,
          "question": "Why was the request approved?",
          "choices": [
            {
              "label": "A",
              "text": "The supervisor needed more staff on Saturday."
            },
            {
              "label": "B",
              "text": "A coworker confirmed his availability."
            },
            {
              "label": "C",
              "text": "It was submitted on time."
            },
            {
              "label": "D",
              "text": "Ms. Acosta brought a note from her dentist."
            }
          ],
          "answer": "B",
          "qType": "detail",
          "note": "上司の手書きの欄に、Bello さんが直接「その朝は空いている」と言ったから認めた、とある。届いたのは遅れていた。土曜の人手や、歯医者からの書類の話はない。"
        }
      ],
      "range": "172-175"
    }
  ],
  "part7multiple": [
    {
      "no": 1,
      "kind": "double",
      "passageType": "advertisement and e-mail",
      "passages": [
        {
          "type": "advertisement",
          "heading": "Blossom Street Flowers\nFresh Flowers for Your Workplace",
          "body": "Brighten your reception area, meeting rooms, and front desk with our weekly office service. Our designers deliver new arrangements every Monday morning and take the old ones away at no extra charge.\n\n| Plan | Arrangements per week | Monthly price |\n| Desk | 2 small | $120 |\n| Lobby | 1 large, 2 small | $260 |\n| Floor | 2 large, 4 small | $480 |\n\nEvery plan includes a free seasonal arrangement for your reception desk in December. Businesses that sign a twelve-month contract receive one month of service free. Extra arrangements for special events are available with three business days' notice, at $35 for each small one and $70 for each large one.\n\nCall 503-555-0128 or visit www.blossomstreetflowers.com/office."
        },
        {
          "type": "e-mail",
          "body": "To: orders@blossomstreetflowers.com\nFrom: Grace Ahn <gahn@arboraccounting.com>\nDate: March 3\nSubject: Our flower service\n\nHello,\n\nOur firm has received flowers from you every week for the past six months, and our clients frequently comment on them. At the moment, we receive one large arrangement for our lobby and two small ones for our meeting rooms. I am writing about two changes.\n\nFirst, we are taking over the floor above ours on April 1, so we will have two reception areas. From that date, we would like to switch to the plan that has twice as many large arrangements as our current one. We are also ready to sign a twelve-month contract this time.\n\nSecond, we are hosting a dinner for our clients on Thursday, March 20. We would like three extra large arrangements for the dining tables, delivered on the morning of the event. Please confirm that this is possible.\n\nThank you,\n\nGrace Ahn\nOffice Manager, Arbor Accounting"
        }
      ],
      "intro": "Questions 176-180 refer to the following advertisement and e-mail.",
      "questions": [
        {
          "no": 176,
          "question": "What does the advertisement indicate about the service?",
          "choices": [
            {
              "label": "A",
              "text": "It is offered only in December."
            },
            {
              "label": "B",
              "text": "Customers design their own arrangements."
            },
            {
              "label": "C",
              "text": "Old arrangements are removed for free."
            },
            {
              "label": "D",
              "text": "Deliveries are made every Friday."
            }
          ],
          "answer": "C",
          "crossRef": false,
          "qType": "detail",
          "note": "古い花は追加料金なしで持ち帰る、とある。届けるのは月曜の朝。作るのは店のデザイナー。12月は無料の季節の花が付く月で、12月だけのサービスではない。"
        },
        {
          "no": 177,
          "question": "What is indicated about Arbor Accounting?",
          "choices": [
            {
              "label": "A",
              "text": "It will host a dinner on April 1."
            },
            {
              "label": "B",
              "text": "It has received complaints about the flowers."
            },
            {
              "label": "C",
              "text": "It has used the service for a year."
            },
            {
              "label": "D",
              "text": "It will soon occupy more space."
            }
          ],
          "answer": "D",
          "crossRef": false,
          "qType": "infer",
          "note": "4月1日から上の階も使う。使ってきたのは半年で、1年ではない。4月1日は広がる日で、夕食会は3月20日。客は花をほめている。"
        },
        {
          "no": 178,
          "question": "How much will Arbor Accounting most likely pay each month after April 1?",
          "choices": [
            {
              "label": "A",
              "text": "$260"
            },
            {
              "label": "B",
              "text": "$480"
            },
            {
              "label": "C",
              "text": "$520"
            },
            {
              "label": "D",
              "text": "$740"
            }
          ],
          "answer": "B",
          "crossRef": true,
          "qType": "infer",
          "note": "メールでは、今は大きい花1つと小さい花2つで、これは Lobby の組。大きい花がその2倍 (2つ) になる組は Floor で月 $480。料金を2倍と読むと $520、今の組と足すと $740 になる。12か月契約で1か月無料になるが、月の料金は変わらない。"
        },
        {
          "no": 179,
          "question": "How much will the extra arrangements for the dinner most likely cost?",
          "choices": [
            {
              "label": "A",
              "text": "$105"
            },
            {
              "label": "B",
              "text": "$140"
            },
            {
              "label": "C",
              "text": "$210"
            },
            {
              "label": "D",
              "text": "$245"
            }
          ],
          "answer": "C",
          "crossRef": true,
          "qType": "infer",
          "note": "メールで頼んだのは大きい花3つ。広告では大きいものは1つ $70 なので $210。小さい花の値段で数えると $105。"
        },
        {
          "no": 180,
          "question": "What does Ms. Ahn ask the shop to do?",
          "choices": [
            {
              "label": "A",
              "text": "Remove some flowers on March 20"
            },
            {
              "label": "B",
              "text": "Confirm a delivery for an event"
            },
            {
              "label": "C",
              "text": "Lower its monthly prices"
            },
            {
              "label": "D",
              "text": "Send a contract by April 1"
            }
          ],
          "answer": "B",
          "crossRef": false,
          "qType": "detail",
          "note": "最後に、夕食会の朝に届けられるか確かめてほしいと書いている。3月20日は届けてほしい日で、片付けの日ではない。契約は結ぶ気があると言っているが、送ってほしいとは書いていない。値下げも頼んでいない。"
        }
      ],
      "range": "176-180"
    },
    {
      "no": 2,
      "kind": "double",
      "passageType": "Web page and online review",
      "passages": [
        {
          "type": "Web page",
          "heading": "Office Cleaning Services",
          "body": "https://www.aceofficecleaning.com/services\nHome | Services | Pricing | Contact\n\nAce Office Cleaning has kept workplaces in the Phoenix area spotless since 2009. All of our employees are fully insured and pass a background check before they are hired.\n\n| Service | Visits | Weekly price per 1,000 sq. ft. |\n| Basic | Once a week | $90 |\n| Standard | Twice a week | $160 |\n| Premium | Every weekday | $350 |\n\nThe Standard and Premium services include window cleaning once a month. Carpet shampooing can be added to any service and is free once a year with Premium. All work is done after 6:00 P.M. so that your daily operations are not interrupted. New customers pay half price for their first week."
        },
        {
          "type": "online review",
          "heading": "Customer Reviews: Ace Office Cleaning",
          "body": "Posted by: Samuel Boyd, Boyd Dental Clinic\nDate: September 14\nRating: 4 out of 5\n\nWe hired Ace when our clinic moved into a 2,000-square-foot space in May. The crew comes twice a week, and our waiting room has never looked better. Patients notice the windows first, so I was pleased that those are cleaned as part of our plan. The only issue was the first evening, when the team arrived at 5:30 while my last patient was still in my chair. The manager apologized and gave us a credit for that visit. I would recommend Ace to any medical office, although I wish carpet cleaning were included at our level of service."
        }
      ],
      "intro": "Questions 181-185 refer to the following web page and online review.",
      "questions": [
        {
          "no": 181,
          "question": "What is indicated about Ace Office Cleaning?",
          "choices": [
            {
              "label": "A",
              "text": "Its workers are checked before hiring."
            },
            {
              "label": "B",
              "text": "It cleans during business hours."
            },
            {
              "label": "C",
              "text": "It shampoos carpets for all customers."
            },
            {
              "label": "D",
              "text": "It began operating in 2019."
            }
          ],
          "answer": "A",
          "crossRef": false,
          "qType": "detail",
          "note": "雇う前に身元の確認を受けている。始めたのは2009年。作業は午後6時以降。じゅうたんの洗浄は追加でき、無料になるのは Premium で年1回だけ。"
        },
        {
          "no": 182,
          "question": "In the review, the word \"issue\" in paragraph 1, line 5, is closest in meaning to",
          "choices": [
            {
              "label": "A",
              "text": "subject"
            },
            {
              "label": "B",
              "text": "edition"
            },
            {
              "label": "C",
              "text": "release"
            },
            {
              "label": "D",
              "text": "problem"
            }
          ],
          "answer": "D",
          "crossRef": false,
          "qType": "synonym",
          "note": "The only issue was the first evening は「困ったのは最初の晩だけ」。早く来すぎた話が続くので problem。edition は雑誌の号、subject は話題、release は発売の意味の issue。"
        },
        {
          "no": 183,
          "question": "Who most likely is Mr. Boyd?",
          "choices": [
            {
              "label": "A",
              "text": "A window cleaner"
            },
            {
              "label": "B",
              "text": "A cleaning crew member"
            },
            {
              "label": "C",
              "text": "A building owner"
            },
            {
              "label": "D",
              "text": "A dentist"
            }
          ],
          "answer": "D",
          "crossRef": false,
          "qType": "person",
          "note": "歯科の名前で投稿し、my last patient was still in my chair「最後の患者がまだ私の椅子にいた」と書いている。患者を診る歯医者。crew と窓の掃除は Ace の側の仕事。建物の持ち主かどうかは書かれていない。"
        },
        {
          "no": 184,
          "question": "How much does Mr. Boyd's clinic most likely pay for a regular week of service?",
          "choices": [
            {
              "label": "A",
              "text": "$160"
            },
            {
              "label": "B",
              "text": "$180"
            },
            {
              "label": "C",
              "text": "$320"
            },
            {
              "label": "D",
              "text": "$700"
            }
          ],
          "answer": "C",
          "crossRef": true,
          "qType": "infer",
          "note": "週2回で窓の掃除も入る組は Standard で、1,000平方フィートあたり週 $160。医院は2,000平方フィートなので $320。広さを掛け忘れると $160、Basic を2回分と考えると $180、Premium だと $700。"
        },
        {
          "no": 185,
          "question": "What is suggested about the clinic's first week of service?",
          "choices": [
            {
              "label": "A",
              "text": "It included carpet shampooing."
            },
            {
              "label": "B",
              "text": "It was charged at a reduced rate."
            },
            {
              "label": "C",
              "text": "It was provided every weekday."
            },
            {
              "label": "D",
              "text": "It began at 6:00 P.M."
            }
          ],
          "answer": "B",
          "crossRef": true,
          "qType": "infer",
          "note": "Web ページに、新しい客は最初の週が半額とある。5月に頼み始めた医院の最初の週も半額で、さらに初日の分は差し引かれた。初日は5時半に来てしまった。毎日来るのは Premium で、医院は週2回。じゅうたんは含まれていないと書いている。"
        }
      ],
      "range": "181-185"
    },
    {
      "no": 3,
      "kind": "triple",
      "passageType": "e-mail, schedule, and text message",
      "passages": [
        {
          "type": "e-mail",
          "body": "To: Spring course participants\nFrom: Teresa Bates <tbates@averycollege.edu>\nDate: March 30\nSubject: Room changes\n\nDear participants,\n\nBecause of construction work in Hollis Hall, all evening courses that were scheduled to meet there will move to the Kerr Library building beginning the week of April 6. The attached schedule shows the new rooms. Courses held in other buildings are not affected.\n\nPlease note that the Kerr Library parking lot is reserved for staff until 6:00 P.M. Participants who arrive before that time should use Lot C, a ten-minute walk away. After 6:00 P.M., anyone may park in the library lot.\n\nIn addition, the Tuesday course in business writing has been shortened by one week, as the instructor will be attending a conference. Participants in that course will receive a refund for the canceled class.\n\nTeresa Bates\nProgram Coordinator"
        },
        {
          "type": "schedule",
          "heading": "Avery College School of Continuing Education\nSpring Evening Courses (from April 6)",
          "body": "| Course | Day | Time | Room |\n| Business Writing | Tuesday | 5:30-7:30 P.M. | Kerr Library 204 |\n| Spreadsheet Basics | Tuesday | 6:30-8:30 P.M. | Morgan Hall 110 |\n| Public Speaking | Wednesday | 6:00-8:00 P.M. | Kerr Library 115 |\n| Introduction to Marketing | Thursday | 5:45-7:45 P.M. | Kerr Library 115 |\n| Project Management | Thursday | 7:00-9:00 P.M. | Kerr Library 310 |\n\nAll courses meet once a week for six weeks. The fee for each course is $240."
        },
        {
          "type": "text message",
          "body": "Carlos Andrade (4:52 P.M.)\nI just left the office, and traffic is heavy, so I'll miss the start of class. Could you save me a seat? Remember, we're in the library now, on the second floor. I won't get there before the staff parking ends anyway, so I'll use the library lot.\n\nMia Becker (4:55 P.M.)\nSure. See you there."
        }
      ],
      "intro": "Questions 186-190 refer to the following e-mail, schedule, and text message.",
      "questions": [
        {
          "no": 186,
          "question": "What is the purpose of the e-mail?",
          "choices": [
            {
              "label": "A",
              "text": "To introduce a new instructor"
            },
            {
              "label": "B",
              "text": "To announce a change of location"
            },
            {
              "label": "C",
              "text": "To explain a new parking fee"
            },
            {
              "label": "D",
              "text": "To ask participants to register early"
            }
          ],
          "answer": "B",
          "crossRef": false,
          "qType": "purpose",
          "note": "工事のため、夜の講座の教室が図書館の建物に移ることを知らせている。講師は旅行で1回休むだけで、新しい人ではない。駐車場は使える時間の話で、料金は出てこない。"
        },
        {
          "no": 187,
          "question": "What does the schedule indicate about Project Management?",
          "choices": [
            {
              "label": "A",
              "text": "It is held in Morgan Hall."
            },
            {
              "label": "B",
              "text": "It costs more than the other courses."
            },
            {
              "label": "C",
              "text": "It ends later than the other courses."
            },
            {
              "label": "D",
              "text": "It meets on Tuesdays."
            }
          ],
          "answer": "C",
          "crossRef": false,
          "qType": "detail",
          "note": "終わりが午後9時で、ほかの講座より遅い。曜日は木曜。Morgan Hall は Spreadsheet Basics の教室。料金はどの講座も $240 で同じ。"
        },
        {
          "no": 188,
          "question": "At what time does Mr. Andrade's class most likely begin?",
          "choices": [
            {
              "label": "A",
              "text": "5:30 P.M."
            },
            {
              "label": "B",
              "text": "5:45 P.M."
            },
            {
              "label": "C",
              "text": "6:00 P.M."
            },
            {
              "label": "D",
              "text": "6:30 P.M."
            }
          ],
          "answer": "A",
          "crossRef": true,
          "qType": "infer",
          "note": "メッセージは火曜の夕方に送られ、教室は図書館の2階。火曜で図書館の2階 (204) は Business Writing で、5時半から。同じ204でも 5時45分は木曜の講座。6時半の講座は火曜だが Morgan Hall。6時は駐車場が開く時刻。"
        },
        {
          "no": 189,
          "question": "How much will Mr. Andrade most likely be refunded?",
          "choices": [
            {
              "label": "A",
              "text": "$0"
            },
            {
              "label": "B",
              "text": "$40"
            },
            {
              "label": "C",
              "text": "$200"
            },
            {
              "label": "D",
              "text": "$240"
            }
          ],
          "answer": "B",
          "crossRef": true,
          "qType": "infer",
          "note": "Andrade さんの講座は火曜の Business Writing で、メールではこれが1週分短くなり、休みの回の分が返される。予定表では6週で $240 なので1回 $40。$240 は全額、$200 は残る5回分。ほかの講座だと考えると $0 になる。"
        },
        {
          "no": 190,
          "question": "What does Mr. Andrade ask Ms. Becker to do?",
          "choices": [
            {
              "label": "A",
              "text": "Park in a different lot"
            },
            {
              "label": "B",
              "text": "Keep a place for him"
            },
            {
              "label": "C",
              "text": "Tell the instructor he is sick"
            },
            {
              "label": "D",
              "text": "Give him a ride to class"
            }
          ],
          "answer": "B",
          "crossRef": false,
          "qType": "detail",
          "note": "Could you save me a seat? と、席を取っておくよう頼んでいる。駐車場の話は自分がどこに停めるかで、頼みごとではない。遅れる理由は渋滞で、病気ではない。"
        }
      ],
      "range": "186-190"
    },
    {
      "no": 4,
      "kind": "triple",
      "passageType": "Web page, form, and e-mail",
      "passages": [
        {
          "type": "Web page",
          "heading": "Canadian Rockies by Rail",
          "body": "https://www.arrowtravel.com/rockies\nHome | Tours | Groups | About Us\n\nSix days and five nights from Vancouver to Banff aboard a scenic train, with two nights in Jasper along the way.\n\n| Departure | Return | Price per person |\n| June 8 | June 13 | $2,150 |\n| July 13 | July 18 | $2,480 |\n| August 17 | August 22 | $2,480 |\n| September 21 | September 26 | $1,990 |\n\nThe price includes rail travel, hotels, breakfasts, and a guided tour of Lake Louise. A single-room supplement of $450 applies to travelers who do not share a room. Book at least 90 days before departure and save $150 per person. A deposit of $500 per person is due at the time of booking, and the balance is due 45 days before departure."
        },
        {
          "type": "form",
          "heading": "Arrow Travel\nTour Booking Form",
          "body": "Name: Helen Ambrose\nPhone: 604-555-0147\nTour: Canadian Rockies by Rail\nDates: [ ] June 8-13   [ ] July 13-18   [ ] August 17-22   [X] September 21-26\nNumber of travelers: 2\nRoom type: [X] Shared   [ ] Single\nDate of booking: June 15\n\nSpecial requests: My husband walks with a cane, so we would like rooms close to an elevator if possible. We will also be celebrating our anniversary on the last night of the trip."
        },
        {
          "type": "e-mail",
          "body": "To: Helen Ambrose <hambrose@shoremail.com>\nFrom: Jacob Adler <jadler@arrowtravel.com>\nDate: June 17\nSubject: Your Rockies booking\n\nDear Ms. Ambrose,\n\nThank you for booking our rail tour. I have received your deposit, and I am pleased to confirm that you qualify for our early booking discount. Your balance will be due on August 7.\n\nI have passed your requests on to our hotel partners. All rooms on the elevator side of the Jasper hotel are already taken, but the hotel has offered you a ground-floor room at no additional cost. On your final night, which you will spend in Banff, the hotel will place a small cake in your room.\n\nPlease note that the Lake Louise tour now begins at 7:30 A.M. rather than 9:00 A.M. If you would prefer a later start, a second group will leave at 10:00 A.M.\n\nBest regards,\n\nJacob Adler"
        }
      ],
      "intro": "Questions 191-195 refer to the following web page, form, and e-mail.",
      "questions": [
        {
          "no": 191,
          "question": "What is included in the price of the tour?",
          "choices": [
            {
              "label": "A",
              "text": "Morning meals"
            },
            {
              "label": "B",
              "text": "A private room"
            },
            {
              "label": "C",
              "text": "Dinners on the train"
            },
            {
              "label": "D",
              "text": "Flights to Vancouver"
            }
          ],
          "answer": "A",
          "crossRef": false,
          "qType": "detail",
          "note": "料金に含まれるのは鉄道、ホテル、朝食、Lake Louise の案内つき見学。夕食は書かれていない。1人部屋は $450 の追加。Vancouver は列車の出発地で、飛行機の話はない。"
        },
        {
          "no": 192,
          "question": "How much will Ms. Ambrose most likely pay for the tour in total?",
          "choices": [
            {
              "label": "A",
              "text": "$3,680"
            },
            {
              "label": "B",
              "text": "$3,980"
            },
            {
              "label": "C",
              "text": "$4,130"
            },
            {
              "label": "D",
              "text": "$4,660"
            }
          ],
          "answer": "A",
          "crossRef": true,
          "qType": "infer",
          "note": "用紙では9月21日の出発、2人、相部屋。9月の料金は1人 $1,990。6月15日の予約は出発の90日以上前なので1人 $150 引き (メールでも割引の対象と確認)。($1,990 - $150) x 2 = $3,680。割引を忘れると $3,980、割引はしても1人部屋の追加を足すと $4,130、8月の料金で計算すると $4,660。"
        },
        {
          "no": 193,
          "question": "On what date will Ms. Ambrose most likely find a cake in her room?",
          "choices": [
            {
              "label": "A",
              "text": "September 21"
            },
            {
              "label": "B",
              "text": "September 24"
            },
            {
              "label": "C",
              "text": "September 25"
            },
            {
              "label": "D",
              "text": "September 26"
            }
          ],
          "answer": "C",
          "crossRef": true,
          "qType": "infer",
          "note": "メールでは、最後の夜にケーキが置かれる。用紙の日程は9月21日から26日で、26日は帰る日。泊まる最後の夜は25日。26日を選ぶと、帰る日を夜と数えてしまう。"
        },
        {
          "no": 194,
          "question": "How much did Ms. Ambrose most likely pay as a deposit?",
          "choices": [
            {
              "label": "A",
              "text": "$450"
            },
            {
              "label": "B",
              "text": "$500"
            },
            {
              "label": "C",
              "text": "$1,000"
            },
            {
              "label": "D",
              "text": "$1,840"
            }
          ],
          "answer": "C",
          "crossRef": true,
          "qType": "infer",
          "note": "Web ページでは手付金は1人 $500。用紙で旅行者は2人なので $1,000。1人分だけだと $500。$450 は1人部屋の追加料金、$1,840 は割引後の1人分の料金。"
        },
        {
          "no": 195,
          "question": "What is indicated about the Lake Louise tour?",
          "choices": [
            {
              "label": "A",
              "text": "It is offered only on the last day."
            },
            {
              "label": "B",
              "text": "It can be joined at two different times."
            },
            {
              "label": "C",
              "text": "It now starts at 9:00 A.M."
            },
            {
              "label": "D",
              "text": "It costs extra for some guests."
            }
          ],
          "answer": "B",
          "crossRef": false,
          "qType": "detail",
          "note": "7時半の組に加えて、10時に出る2つめの組がある。9時は前の開始時刻。料金に含まれていて追加はない。何日目に行くかは書かれていない。"
        }
      ],
      "range": "191-195"
    },
    {
      "no": 5,
      "kind": "triple",
      "passageType": "article, e-mail, and review",
      "passages": [
        {
          "type": "article",
          "heading": "Solar Installer Grows as City Rebate Nears End",
          "body": "FRESNO (October 3)—Arc Solar Installations has hired fifteen new workers to meet the demand created by the city's solar rebate program. Under the program, homeowners receive 20 percent of the cost of a new solar system, up to a maximum of $4,000. However, the rebate applies only to systems that are completed by December 31, when the program ends. A system counts as completed only after it passes a final city inspection.\n\n\"Our phones haven't stopped ringing since August,\" said company founder Amit Bakshi. A typical job now takes approximately six weeks from contract to inspection, compared with three weeks last spring. Mr. Bakshi advises homeowners to sign contracts by mid-November to be safe.\n\nArc Solar began as a two-person business in 2014 and now has crews in four counties."
        },
        {
          "type": "e-mail",
          "body": "To: service@arcsolar.com\nFrom: Olivia Barry <obarry@inboxnow.com>\nDate: January 12\nSubject: City rebate\n\nHello,\n\nI signed my contract with Arc Solar on November 3, and your crew finished installing my panels on December 18. The final inspection took place on January 9. Today I learned that the city has rejected my rebate application.\n\nI chose your company partly because Mr. Baptiste, who visited my home to give me a price estimate, told me that I would qualify. Could someone please explain what happened?\n\nOlivia Barry"
        },
        {
          "type": "review",
          "heading": "Local Business Reviews: Arc Solar Installations",
          "body": "Posted by: Olivia Barry\nDate: February 20\nRating: 4 out of 5\n\nArc Solar's crew was polite and tidy, and my panels have produced more power than promised. I lowered my rating by one star because of a misunderstanding over the city rebate. To its credit, the company admitted that its staff had given me wrong information. It then paid me the full amount the city would have given me for my $24,000 system. I would still recommend Arc, but get any promises in writing."
        }
      ],
      "intro": "Questions 196-200 refer to the following article, e-mail, and review.",
      "questions": [
        {
          "no": 196,
          "question": "What is indicated about Arc Solar?",
          "choices": [
            {
              "label": "A",
              "text": "It has grown since it was founded."
            },
            {
              "label": "B",
              "text": "It began receiving more calls in October."
            },
            {
              "label": "C",
              "text": "It offers free panel cleaning."
            },
            {
              "label": "D",
              "text": "It finishes most jobs in three weeks."
            }
          ],
          "answer": "A",
          "crossRef": false,
          "qType": "infer",
          "note": "2人で始めた会社が、今は4つの郡に作業班を持ち、15人を新しく雇った。電話が増えたのは8月から。3週間は去年の春の話で、今は6週間ほど。掃除のサービスは出てこない。"
        },
        {
          "no": 197,
          "question": "Why was Ms. Barry's rebate application most likely rejected?",
          "choices": [
            {
              "label": "A",
              "text": "Her system passed inspection after the deadline."
            },
            {
              "label": "B",
              "text": "She signed her contract after mid-November."
            },
            {
              "label": "C",
              "text": "Her system cost more than the city allows."
            },
            {
              "label": "D",
              "text": "Her panels were installed in January."
            }
          ],
          "answer": "A",
          "crossRef": true,
          "qType": "infer",
          "note": "記事では、12月31日までに市の最終検査に通ったものだけが完成と数えられる。メールでは検査が1月9日。取り付けは12月18日で間に合っていたが、検査が期限を過ぎた。契約は11月3日で中旬より前。費用には上限が無く、上限があるのは払い戻しの額。"
        },
        {
          "no": 198,
          "question": "Who most likely is Mr. Baptiste?",
          "choices": [
            {
              "label": "A",
              "text": "A member of an installation crew"
            },
            {
              "label": "B",
              "text": "The founder of Arc Solar"
            },
            {
              "label": "C",
              "text": "A city inspector"
            },
            {
              "label": "D",
              "text": "A salesperson for Arc Solar"
            }
          ],
          "answer": "D",
          "crossRef": false,
          "qType": "person",
          "note": "家に来て見積もりを出し、払い戻しを受けられると言った人。Arc Solar の営業の人。検査は市の仕事、取り付けたのは crew。創業者は記事の Bakshi さん。"
        },
        {
          "no": 199,
          "question": "How much did Arc Solar most likely pay Ms. Barry?",
          "choices": [
            {
              "label": "A",
              "text": "$2,400"
            },
            {
              "label": "B",
              "text": "$4,000"
            },
            {
              "label": "C",
              "text": "$4,800"
            },
            {
              "label": "D",
              "text": "$24,000"
            }
          ],
          "answer": "B",
          "crossRef": true,
          "qType": "infer",
          "note": "レビューでは、市が出したはずの額を全部払ってくれた。記事では費用の20%で上限 $4,000。$24,000 の20%は $4,800 だが、上限で $4,000 になる。$2,400 は10%で計算した額、$24,000 は装置の値段。"
        },
        {
          "no": 200,
          "question": "What does Ms. Barry advise readers to do?",
          "choices": [
            {
              "label": "A",
              "text": "Get written confirmation of promises"
            },
            {
              "label": "B",
              "text": "Choose a company with several crews"
            },
            {
              "label": "C",
              "text": "Apply for a rebate before installation"
            },
            {
              "label": "D",
              "text": "Sign contracts by mid-November"
            }
          ],
          "answer": "A",
          "crossRef": false,
          "qType": "detail",
          "note": "最後の文で、約束は書面でもらうように勧めている。11月中旬までの契約を勧めているのは記事の Bakshi さん。作業班の数は記事にある会社の説明。"
        }
      ],
      "range": "196-200"
    }
  ],
  "answerKey": [
    {
      "no": 101,
      "answer": "B",
      "tag": "品詞"
    },
    {
      "no": 102,
      "answer": "C",
      "tag": "代名詞・限定詞"
    },
    {
      "no": 103,
      "answer": "D",
      "tag": "語彙"
    },
    {
      "no": 104,
      "answer": "B",
      "tag": "前置詞"
    },
    {
      "no": 105,
      "answer": "C",
      "tag": "動詞形"
    },
    {
      "no": 106,
      "answer": "C",
      "tag": "品詞"
    },
    {
      "no": 107,
      "answer": "D",
      "tag": "語彙"
    },
    {
      "no": 108,
      "answer": "A",
      "tag": "接続詞"
    },
    {
      "no": 109,
      "answer": "C",
      "tag": "品詞"
    },
    {
      "no": 110,
      "answer": "C",
      "tag": "前置詞"
    },
    {
      "no": 111,
      "answer": "C",
      "tag": "語彙"
    },
    {
      "no": 112,
      "answer": "A",
      "tag": "代名詞・限定詞"
    },
    {
      "no": 113,
      "answer": "A",
      "tag": "品詞"
    },
    {
      "no": 114,
      "answer": "C",
      "tag": "語彙"
    },
    {
      "no": 115,
      "answer": "C",
      "tag": "動詞形"
    },
    {
      "no": 116,
      "answer": "A",
      "tag": "前置詞"
    },
    {
      "no": 117,
      "answer": "B",
      "tag": "接続詞"
    },
    {
      "no": 118,
      "answer": "A",
      "tag": "語彙"
    },
    {
      "no": 119,
      "answer": "B",
      "tag": "品詞"
    },
    {
      "no": 120,
      "answer": "B",
      "tag": "関係詞"
    },
    {
      "no": 121,
      "answer": "D",
      "tag": "語彙"
    },
    {
      "no": 122,
      "answer": "C",
      "tag": "前置詞"
    },
    {
      "no": 123,
      "answer": "B",
      "tag": "語彙"
    },
    {
      "no": 124,
      "answer": "D",
      "tag": "品詞"
    },
    {
      "no": 125,
      "answer": "A",
      "tag": "代名詞・限定詞"
    },
    {
      "no": 126,
      "answer": "B",
      "tag": "語彙"
    },
    {
      "no": 127,
      "answer": "C",
      "tag": "動詞形"
    },
    {
      "no": 128,
      "answer": "D",
      "tag": "接続詞"
    },
    {
      "no": 129,
      "answer": "A",
      "tag": "語彙"
    },
    {
      "no": 130,
      "answer": "A",
      "tag": "語彙"
    },
    {
      "no": 131,
      "answer": "D",
      "tag": "Part6"
    },
    {
      "no": 132,
      "answer": "A",
      "tag": "Part6"
    },
    {
      "no": 133,
      "answer": "A",
      "tag": "Part6"
    },
    {
      "no": 134,
      "answer": "C",
      "tag": "Part6"
    },
    {
      "no": 135,
      "answer": "C",
      "tag": "Part6"
    },
    {
      "no": 136,
      "answer": "A",
      "tag": "Part6"
    },
    {
      "no": 137,
      "answer": "B",
      "tag": "Part6"
    },
    {
      "no": 138,
      "answer": "D",
      "tag": "Part6"
    },
    {
      "no": 139,
      "answer": "D",
      "tag": "Part6"
    },
    {
      "no": 140,
      "answer": "A",
      "tag": "Part6"
    },
    {
      "no": 141,
      "answer": "D",
      "tag": "Part6"
    },
    {
      "no": 142,
      "answer": "B",
      "tag": "Part6"
    },
    {
      "no": 143,
      "answer": "C",
      "tag": "Part6"
    },
    {
      "no": 144,
      "answer": "C",
      "tag": "Part6"
    },
    {
      "no": 145,
      "answer": "B",
      "tag": "Part6"
    },
    {
      "no": 146,
      "answer": "A",
      "tag": "Part6"
    },
    {
      "no": 147,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 148,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 149,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 150,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 151,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 152,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 153,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 154,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 155,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 156,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 157,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 158,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 159,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 160,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 161,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 162,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 163,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 164,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 165,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 166,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 167,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 168,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 169,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 170,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 171,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 172,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 173,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 174,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 175,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 176,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 177,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 178,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 179,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 180,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 181,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 182,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 183,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 184,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 185,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 186,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 187,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 188,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 189,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 190,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 191,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 192,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 193,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 194,
      "answer": "C",
      "tag": "Part7"
    },
    {
      "no": 195,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 196,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 197,
      "answer": "A",
      "tag": "Part7"
    },
    {
      "no": 198,
      "answer": "D",
      "tag": "Part7"
    },
    {
      "no": 199,
      "answer": "B",
      "tag": "Part7"
    },
    {
      "no": 200,
      "answer": "A",
      "tag": "Part7"
    }
  ]
};

export default TOEIC_TEST_12;
