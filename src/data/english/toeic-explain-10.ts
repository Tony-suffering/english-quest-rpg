/**
 * TOEIC(R) L&R 形式 模試 10 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 10
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_10: ToeicExplain = {
  "id": "toeic-test-10",
  "sets": [
    {
      "key": "p1-1-3",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "slice",
          "m": "〜を薄く切る"
        },
        {
          "w": "cutting board",
          "m": "まな板",
          "star": "★Part 1 では board だけで言われることも多い。"
        },
        {
          "w": "vegetable",
          "m": "野菜",
          "star": "★carrot「にんじん」を一段広い語で言い換えるのは Part 1 の定番。"
        },
        {
          "w": "pot",
          "m": "鍋"
        },
        {
          "w": "sink",
          "m": "流し台"
        },
        {
          "w": "put on",
          "m": "〜を身に着ける(動作)",
          "star": "★着ている状態は wear / be wearing。put on は着ける動作そのもの。"
        },
        {
          "w": "platform",
          "m": "(駅の)ホーム"
        },
        {
          "w": "rolling suitcase",
          "m": "キャスター付きのスーツケース"
        },
        {
          "w": "canopy",
          "m": "ひさし、屋根"
        },
        {
          "w": "step onto",
          "m": "〜に乗り込む"
        },
        {
          "w": "wrench",
          "m": "レンチ、スパナ"
        },
        {
          "w": "tighten",
          "m": "〜を締める"
        },
        {
          "w": "work on",
          "m": "〜の作業をする、〜を修理する",
          "star": "★具体的な動作をまとめて言う広い表現で、Part 1 の正解に多い。"
        },
        {
          "w": "stool",
          "m": "(背もたれのない)いす、スツール"
        },
        {
          "w": "hang",
          "m": "〜を掛ける、つるす"
        }
      ],
      "questions": [
        {
          "no": 1,
          "correct": "写真では、レストランの厨房で調理人がステンレスの台の上のまな板でにんじんを切っている。後ろの棚には鍋が置かれ、横のオーブンは扉が閉まっている。にんじんを vegetables と一段広い語で言い換え、切る動作を cutting と表した(C)が写真と一致する。よって、(C)が正解。slice「〜を薄く切る」、cutting board「まな板」",
          "choices": [
            {
              "label": "A",
              "jp": "男性は流し台で鍋を洗っている。",
              "why": "鍋は後ろの棚に置かれているだけで、洗う動作は行われていない。流し台(sink)も見当たらない。"
            },
            {
              "label": "B",
              "jp": "男性はオーブンの扉を開けている。",
              "why": "オーブンは写っているが扉は閉まったままで、男性は開けていない。"
            },
            {
              "label": "C",
              "jp": "男性はまな板の上で野菜を切っている。"
            },
            {
              "label": "D",
              "jp": "男性は手袋をはめているところだ。",
              "why": "手袋(gloves)は写っていない。put on は着ける動作を表すが、男性は野菜を切っている。"
            }
          ]
        },
        {
          "no": 2,
          "correct": "写真では、屋外の駅のホームで男女がキャスター付きのスーツケースを持って立ち、人のいない線路の先を見ている。後ろのひさしの下には誰も座っていないベンチがある。電車を待っている様子を waiting on a train platform とまとめた(C)が写真と一致する。よって、(C)が正解。platform「(駅の)ホーム」、rolling suitcase「キャスター付きのスーツケース」",
          "choices": [
            {
              "label": "A",
              "jp": "彼らはベンチに並んで座っている。",
              "why": "ベンチは後ろにあるが空いていて、2人は立っている。sitting の動作が写真と合わない。"
            },
            {
              "label": "B",
              "jp": "彼らは電車に乗り込んでいる。",
              "why": "線路に電車は写っておらず、乗り込む動作も行われていない。"
            },
            {
              "label": "C",
              "jp": "彼らは駅のホームで待っている。"
            },
            {
              "label": "D",
              "jp": "彼らは券売機で切符を買っている。",
              "why": "券売機(machine)は写っていない。切符を買う動作も見当たらない。"
            }
          ]
        },
        {
          "no": 3,
          "correct": "写真では、自転車店で女性が台に固定した自転車の横にひざをつき、レンチで後輪を締めている。壁にはタイヤが掛かり、作業台の横にスツールがある。具体的な締める動作を working on a bicycle wheel と広く言い換えた(D)が写真と一致する。よって、(D)が正解。wrench「レンチ」、work on「〜の作業をする」",
          "choices": [
            {
              "label": "A",
              "jp": "女性は屋外で自転車に乗っている。",
              "why": "作業は屋内の店で行われており、女性は自転車に乗っていない。riding も outside も写真と合わない。"
            },
            {
              "label": "B",
              "jp": "女性は壁にタイヤを掛けている。",
              "why": "タイヤはすでに壁に掛かっているが、女性が掛けている最中ではない。写っている物を使った動作のすり替え。"
            },
            {
              "label": "C",
              "jp": "女性はスツールに座っている。",
              "why": "スツールは写っているが空いていて、女性はひざをついている。"
            },
            {
              "label": "D",
              "jp": "女性は自転車の車輪の作業をしている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p1-4-6",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "be seated",
          "m": "座っている(状態)",
          "star": "★sit down は座る動作、be seated は座っている状態。Part 1 で状態を言う定番。"
        },
        {
          "w": "gather around",
          "m": "〜の周りに集まる"
        },
        {
          "w": "coffee mug",
          "m": "マグカップ"
        },
        {
          "w": "hang a picture",
          "m": "絵を掛ける"
        },
        {
          "w": "make a delivery",
          "m": "配達する"
        },
        {
          "w": "lift",
          "m": "〜を持ち上げる"
        },
        {
          "w": "cardboard box",
          "m": "段ボール箱"
        },
        {
          "w": "van",
          "m": "バン、小型トラック"
        },
        {
          "w": "hand truck",
          "m": "台車",
          "star": "★二輪の手押し台車。dolly とも言う。loaded は「荷を積んだ」。"
        },
        {
          "w": "clipboard",
          "m": "クリップボード"
        },
        {
          "w": "ladder",
          "m": "はしご"
        },
        {
          "w": "upside down",
          "m": "逆さまに"
        },
        {
          "w": "stack",
          "m": "〜を積み重ねる"
        },
        {
          "w": "place",
          "m": "〜を置く"
        },
        {
          "w": "tablecloth",
          "m": "テーブルクロス"
        },
        {
          "w": "spread",
          "m": "〜を広げる"
        }
      ],
      "questions": [
        {
          "no": 4,
          "correct": "写真では、3人の会社員が机の周りに集まり、女性1人がノートパソコンの前に座って、男性ともう1人の女性がその後ろに立って画面を見ている。座っている女性の状態を is seated で表した(A)が写真と一致する。よって、(A)が正解。be seated「座っている」、gather around「〜の周りに集まる」",
          "choices": [
            {
              "label": "A",
              "jp": "女性がノートパソコンの前に座っている。"
            },
            {
              "label": "B",
              "jp": "3人全員が座っている。",
              "why": "座っているのは1人だけで、後ろの2人は立っている。All three が写真と合わない。"
            },
            {
              "label": "C",
              "jp": "何人かがマグカップで飲み物を飲んでいる。",
              "why": "マグカップは机にあるが、飲んでいる人はいない。写っている物を使った動作のすり替え。"
            },
            {
              "label": "D",
              "jp": "男性が壁に絵を掛けている。",
              "why": "壁に絵(picture)は見当たらず、男性は立って画面を見ている。"
            }
          ]
        },
        {
          "no": 5,
          "correct": "写真では、街の歩道で配達の男性が後部扉の開いたバンの荷台から段ボール箱を持ち上げている。近くでは女性がクリップボードに書き込み、バンの横には空の台車が置かれている。この動作をそのまま lifting a box out of a van と表した(D)が写真と一致する。よって、(D)が正解。lift「〜を持ち上げる」、van「バン、小型トラック」",
          "choices": [
            {
              "label": "A",
              "jp": "男性ははしごを登っている。",
              "why": "はしご(ladder)は写っていない。男性は荷台から箱を持ち上げている。"
            },
            {
              "label": "B",
              "jp": "男性は荷物を積んだ台車を押している。",
              "why": "台車はバンの横に置かれているだけで空。押す動作も荷物(loaded)も写真と合わない。"
            },
            {
              "label": "C",
              "jp": "男性はクリップボードに書き込んでいる。",
              "why": "クリップボードに書いているのは近くの女性で、男性ではない。主語のすり替えに注意。"
            },
            {
              "label": "D",
              "jp": "男性はバンから箱を持ち上げている。"
            }
          ]
        },
        {
          "no": 6,
          "correct": "写真は開店前の人のいないレストランの客席。いすはクロスの掛かっていないテーブルの上に逆さに載せられ、バーカウンターにはグラスが並び、天井から照明が下がっている。人のいない写真なので物の状態を完了形の受け身で表す。いすがテーブルの上に載せてある様子を have been placed on top of the tables と表した(B)が写真と一致する。よって、(B)が正解。upside down「逆さまに」",
          "choices": [
            {
              "label": "A",
              "jp": "いすが部屋の隅に積み重ねられている。",
              "why": "いすはテーブルの上に載せられていて、隅(corner)に積まれてはいない。置かれた状態が違う。"
            },
            {
              "label": "B",
              "jp": "いすがテーブルの上に置かれている。"
            },
            {
              "label": "C",
              "jp": "テーブルにテーブルクロスが広げられている。",
              "why": "テーブルには何も掛かっておらず、テーブルクロス(tablecloth)は見当たらない。"
            },
            {
              "label": "D",
              "jp": "いくつかのランプが床に置かれている。",
              "why": "照明は天井から下がっていて、床には置かれていない。lamps に惑わされないよう注意。"
            }
          ]
        }
      ]
    },
    {
      "key": "p2-7-11",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "lead",
          "m": "〜を担当する、〜を進行する"
        },
        {
          "w": "training session",
          "m": "研修、講習会"
        },
        {
          "w": "human resources",
          "m": "人事部",
          "star": "★HR と略す。部署名は from ~「〜の(所属の)」で添えられることが多い。"
        },
        {
          "w": "printer cartridge",
          "m": "プリンターのカートリッジ、インク"
        },
        {
          "w": "get a chance to do",
          "m": "〜する機会がある",
          "star": "★Did you get a chance to ~? は「もう〜した?」の丁寧な聞き方。"
        },
        {
          "w": "review",
          "m": "〜に目を通す、〜を検討する"
        },
        {
          "w": "budget proposal",
          "m": "予算案"
        },
        {
          "w": "stay under budget",
          "m": "予算内に収める"
        },
        {
          "w": "Why don't we ~?",
          "m": "〜しませんか",
          "star": "★理由ではなく提案。Because で返す選択肢はひっかけ。"
        },
        {
          "w": "order lunch",
          "m": "昼食を(出前で)注文する"
        },
        {
          "w": "parking permit",
          "m": "駐車許可証"
        },
        {
          "w": "lot",
          "m": "(駐車場などの)区画、用地",
          "star": "★parking lot「駐車場」の lot。"
        }
      ],
      "questions": [
        {
          "no": 7,
          "questionJp": "今日の午後の研修は誰が担当しますか。",
          "correct": "Who で始まる疑問文で、研修の担当者を尋ねている。(A)は Ms. Nakamura from human resources.「人事部の Nakamura さんです」と、人名に所属部署を添えて担当者を直接答えている。Who に人名で応じる最も基本的な応答。よって、(A)が正解。Who's は Who is の短縮形。lead「〜を担当する」、human resources「人事部」",
          "choices": [
            {
              "label": "A",
              "jp": "人事部の Nakamura さんです。"
            },
            {
              "label": "B",
              "jp": "大会議室でです。",
              "why": "場所を答えており、Where への応答になっている。training session から開催場所を連想しないよう注意。"
            },
            {
              "label": "C",
              "jp": "はい、2時に始まります。",
              "why": "Who の疑問文に Yes で答えていて応答にならない。開始時刻も聞かれていない。"
            }
          ]
        },
        {
          "no": 8,
          "questionJp": "この新しいプリンターのカートリッジはどこに置けばいいですか。",
          "correct": "Where で始まる疑問文で、カートリッジの置き場所を尋ねている。(B)は場所そのものは言わず、Mr. Lewis knows where they go.「Lewis さんがどこにしまうか知っています」と、知っている人を教えて間接的に応じている。Part 2 では、このように答えを知る人に振る応答が正解になりやすい。they は these new printer cartridges を指す。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "1分間に約40ページです。",
              "why": "printer から連想される印刷速度を答えた引っかけ。置き場所の情報が含まれていない。"
            },
            {
              "label": "B",
              "jp": "Lewis さんがどこにしまうか知っています。"
            },
            {
              "label": "C",
              "jp": "会議は早めに終わりました。",
              "why": "会議の話は問いかけと関係がなく、応答にならない。"
            }
          ]
        },
        {
          "no": 9,
          "questionJp": "予算案に目を通す時間はありましたか。",
          "correct": "Did you ~ で始まる Yes/No 疑問文で、予算案を確認したかを尋ねている。(B)は Yes/No を言わずに、I'm reading it now.「今読んでいるところです」と、まだ途中であることを伝えて間接的に応じている。it は the budget proposal を指す。よって、(B)が正解。get a chance to do「〜する機会がある」、review「〜に目を通す」",
          "choices": [
            {
              "label": "A",
              "jp": "雨が降る見込みがあります。",
              "why": "問いかけの chance を「見込み」の意味で繰り返した引っかけ。予算案とは無関係。"
            },
            {
              "label": "B",
              "jp": "今読んでいるところです。"
            },
            {
              "label": "C",
              "jp": "昨年は予算内に収めました。",
              "why": "budget を繰り返しただけで、予算案を見たかどうかに答えていない。"
            }
          ]
        },
        {
          "no": 10,
          "questionJp": "チーム全員の分の昼食を注文しませんか。",
          "correct": "Why don't we ~? は理由を尋ねる疑問文ではなく、「〜しませんか」と提案する定型表現。(A)は Good idea.「いい考えですね」と提案に賛成しており、直接の応答として過不足がない。よって、(A)が正解。Why で始まっていても理由を答えるとは限らない点に注意。order「〜を注文する」",
          "choices": [
            {
              "label": "A",
              "jp": "いい考えですね。"
            },
            {
              "label": "B",
              "jp": "店が閉まっていたからです。",
              "why": "Why を理由の質問と取って Because で答えた引っかけ。提案への応答にならない。"
            },
            {
              "label": "C",
              "jp": "6人用のテーブルをお願いします。",
              "why": "lunch から連想したレストランでの席の依頼。昼食を取り寄せる提案とずれている。"
            }
          ]
        },
        {
          "no": 11,
          "questionJp": "新しい駐車許可証はいつ用意できますか。",
          "correct": "When で始まる疑問文で、駐車許可証が用意できる時期を尋ねている。(C)は The permits?「許可証ですか」と相手の語を聞き返して確認したうえで、By Friday.「金曜までに」と時期を答えている。聞き返しから入る応答も Part 2 では自然な正解になる。よって、(C)が正解。parking permit「駐車許可証」",
          "choices": [
            {
              "label": "A",
              "jp": "建物の裏の駐車場です。",
              "why": "場所を答えており、Where への応答。parking から駐車場を連想しないよう注意。"
            },
            {
              "label": "B",
              "jp": "ええ、問題ありません。",
              "why": "依頼を引き受ける決まり文句。When の疑問文には応答にならず、何も頼まれていない。"
            },
            {
              "label": "C",
              "jp": "許可証ですか。金曜までにはできます。"
            }
          ]
        }
      ]
    },
    {
      "key": "p2-12-16",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "present",
          "m": "〜を発表する"
        },
        {
          "w": "sales figures",
          "m": "売上高、売上の数字"
        },
        {
          "w": "drawer",
          "m": "引き出し"
        },
        {
          "w": "president",
          "m": "社長"
        },
        {
          "w": "front entrance",
          "m": "正面玄関"
        },
        {
          "w": "How did ~ go?",
          "m": "〜はどうでしたか",
          "star": "★出来や結果を尋ねる定型。go は「進む、運ぶ」で、「行く」ではない。"
        },
        {
          "w": "attend",
          "m": "〜に出席する"
        },
        {
          "w": "supplier",
          "m": "供給業者、仕入れ先"
        },
        {
          "w": "supply",
          "m": "〜を供給する"
        },
        {
          "w": "be supposed to do",
          "m": "〜することになっている"
        },
        {
          "w": "delivery truck",
          "m": "配送トラック"
        },
        {
          "w": "loading dock",
          "m": "荷積み場、搬入口"
        }
      ],
      "questions": [
        {
          "no": 12,
          "questionJp": "Brooks さんは今日、売上の数字を発表するのではないのですか。",
          "correct": "Isn't ~? で始まる否定疑問文で、Brooks さんの発表が今日かどうかを確かめている。(C)は No と否定したうえで、that's on Thursday「それは木曜日です」と正しい日を伝えて直接答えている。that は売上の発表を指す。否定疑問文でも、発表が今日でなければ No で答える。よって、(C)が正解。sales figures「売上高」",
          "choices": [
            {
              "label": "A",
              "jp": "それらは一番上の引き出しにあります。",
              "why": "They が何を指すか不明で、発表の日を答えていない。figures を書類と取ると選びやすい。"
            },
            {
              "label": "B",
              "jp": "それは社長室の隣です。",
              "why": "presenting と似た音の president を使った引っかけ。場所を答えている。"
            },
            {
              "label": "C",
              "jp": "いいえ、それは木曜日です。"
            }
          ]
        },
        {
          "no": 13,
          "questionJp": "今朝はなぜ正面玄関が閉まっているのですか。",
          "correct": "Why で始まる疑問文で、正面玄関が閉まっている理由を尋ねている。(A)は The floors are being cleaned.「床の清掃中です」と、進行形の受け身で理由を直接述べている。Because を使わずに理由を答える応答も多い。よって、(A)が正解。front entrance「正面玄関」",
          "choices": [
            {
              "label": "A",
              "jp": "床が清掃されているところです。"
            },
            {
              "label": "B",
              "jp": "はい、喜んで。",
              "why": "依頼を引き受ける言い方で、Why の疑問文には応答にならない。"
            },
            {
              "label": "C",
              "jp": "今朝の9時ごろです。",
              "why": "時刻を答えており When への応答。問いかけの this morning を繰り返した引っかけ。"
            }
          ]
        },
        {
          "no": 14,
          "questionJp": "顧客との打ち合わせはどうでしたか。",
          "correct": "How did ~ go? で、打ち合わせの出来を尋ねている。(B)は I wasn't able to attend.「出席できませんでした」と、自分は出ていないので分からないことを伝えて間接的に応じている。答えを知らない理由を示す応答は Part 2 の典型的な正解。よって、(B)が正解。attend「〜に出席する」",
          "choices": [
            {
              "label": "A",
              "jp": "タクシーで行きます。",
              "why": "問いかけの go を「行く」の意味で繰り返し、移動手段を答えた引っかけ。"
            },
            {
              "label": "B",
              "jp": "出席できませんでした。"
            },
            {
              "label": "C",
              "jp": "Bayside ホテルでです。",
              "why": "場所を答えており Where への応答。出来は聞かれていない。"
            }
          ]
        },
        {
          "no": 15,
          "questionJp": "以前この業者と仕事をしたことがありますよね。",
          "correct": "文末に right? を付けた付加疑問で、この業者との取引経験があるかを確かめている。(C)は Yes と肯定したうえで、for about three years「3年ほど」と期間を足しており、直接の応答として自然。よって、(C)が正解。You've は You have の短縮形。supplier「供給業者」",
          "choices": [
            {
              "label": "A",
              "jp": "それは先週供給されました。",
              "why": "supplier と似た音の supplied を使った引っかけ。取引経験に答えていない。"
            },
            {
              "label": "B",
              "jp": "あと数ページだけです。",
              "why": "問いかけと関係がなく、応答にならない。"
            },
            {
              "label": "C",
              "jp": "はい、3年ほどです。"
            }
          ]
        },
        {
          "no": 16,
          "questionJp": "配送トラックは何時に着くことになっていますか。",
          "correct": "What time で始まる疑問文で、配送トラックの到着時刻を尋ねている。(A)は時刻を言わず、Didn't you get the e-mail?「メールを受け取りませんでしたか」と、時刻はメールで知らせたはずだと問い返して間接的に応じている。よって、(A)が正解。be supposed to do「〜することになっている」",
          "choices": [
            {
              "label": "A",
              "jp": "メールを受け取りませんでしたか。"
            },
            {
              "label": "B",
              "jp": "家具を満載したトラックです。",
              "why": "truck を繰り返して積み荷を言っただけで、到着時刻を答えていない。"
            },
            {
              "label": "C",
              "jp": "はい、搬入口でです。",
              "why": "What time の疑問文に Yes で答えていて応答にならない。内容も場所。"
            }
          ]
        }
      ]
    },
    {
      "key": "p2-17-21",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "updated",
          "m": "更新された、最新の"
        },
        {
          "w": "client list",
          "m": "顧客リスト"
        },
        {
          "w": "give me a minute",
          "m": "少し待ってください"
        },
        {
          "w": "extra",
          "m": "追加の、予備の"
        },
        {
          "w": "workshop",
          "m": "研修会、講習会"
        },
        {
          "w": "copy machine",
          "m": "コピー機"
        },
        {
          "w": "repair company",
          "m": "修理業者"
        },
        {
          "w": "trade show",
          "m": "見本市、展示会"
        },
        {
          "w": "convention center",
          "m": "コンベンションセンター、会議場"
        },
        {
          "w": "cancel",
          "m": "〜を中止する"
        },
        {
          "w": "appointment",
          "m": "(面会・診察の)予約",
          "star": "★人と会う約束や診察の予約。ホテルや店の予約は reservation。"
        },
        {
          "w": "prefer",
          "m": "〜のほうを好む"
        }
      ],
      "questions": [
        {
          "no": 17,
          "questionJp": "最新の顧客リストを送ってもらえますか。",
          "correct": "Could you ~? で始まる依頼の疑問文で、顧客リストを送ってほしいと頼んでいる。(B)は Sure「いいですよ」と引き受け、give me a minute「少し待ってください」と添えている。依頼を承諾する直接の応答。よって、(B)が正解。updated「最新の」、client list「顧客リスト」",
          "choices": [
            {
              "label": "A",
              "jp": "彼が昨日それを更新しました。",
              "why": "He が誰か不明で、依頼に応じるかどうかを答えていない。updated の繰り返しに注意。"
            },
            {
              "label": "B",
              "jp": "いいですよ、少し待ってください。"
            },
            {
              "label": "C",
              "jp": "長いリストでした。",
              "why": "list を繰り返しただけで、送るかどうかに答えていない。"
            }
          ]
        },
        {
          "no": 18,
          "questionJp": "研修会用の予備のいすはどこにありますか。",
          "correct": "Where で始まる疑問文で、予備のいすの在りかを尋ねている。(B)は場所を言う代わりに、I can get you some.「私がいくつか持ってきますよ」と申し出て間接的に応じている。some は some extra chairs を指す。場所の質問に行動の申し出で返す型。よって、(B)が正解。extra「予備の」",
          "choices": [
            {
              "label": "A",
              "jp": "はい、30人ほどです。",
              "why": "Where の疑問文に Yes で答えていて応答にならない。人数から連想しないよう注意。"
            },
            {
              "label": "B",
              "jp": "私がいくつか持ってきますよ。"
            },
            {
              "label": "C",
              "jp": "とても役に立つ研修会だったと思います。",
              "why": "workshop を繰り返した過去の感想で、これから使ういすの話とかみ合わない。"
            }
          ]
        },
        {
          "no": 19,
          "questionJp": "3階のコピー機がまた動かなくなっています。",
          "correct": "疑問文ではなく、コピー機がまた故障しているという報告の平叙文。(B)は I'll call the repair company.「修理業者に電話します」と、問題への対応を申し出ており、報告への応答として自然。よって、(B)が正解。isn't working は機械が「動かない、故障している」の意味。repair company「修理業者」",
          "choices": [
            {
              "label": "A",
              "jp": "それぞれ2部ずつお願いします。",
              "why": "copy から連想した部数の注文で、故障の報告への応答にならない。"
            },
            {
              "label": "B",
              "jp": "修理業者に電話します。"
            },
            {
              "label": "C",
              "jp": "ええ、喜んで。",
              "why": "依頼を引き受ける決まり文句だが、何も頼まれていない。"
            }
          ]
        },
        {
          "no": 20,
          "questionJp": "シカゴの見本市には誰が行きますか。",
          "correct": "Who で始まる疑問文で、見本市に行く人を尋ねている。(A)は人名を挙げず、The trip was canceled.「出張は中止になりました」と、行く人がいないことを伝えて質問の前提を崩している。前提を否定する応答は Part 2 の典型的な正解。よって、(A)が正解。trade show「見本市」",
          "choices": [
            {
              "label": "A",
              "jp": "出張は中止になりました。"
            },
            {
              "label": "B",
              "jp": "コンベンションセンターでです。",
              "why": "会場の場所を答えており、Where への応答。"
            },
            {
              "label": "C",
              "jp": "はい、私も行きます。",
              "why": "Who の疑問文に Yes で答えていて応答にならない。"
            }
          ]
        },
        {
          "no": 21,
          "questionJp": "予約は午前と午後のどちらがよろしいですか。",
          "correct": "A or B の形で、午前と午後のどちらの予約がよいかを選ばせる選択疑問文。(B)は Mornings are better for me.「私は午前のほうが都合がいいです」と、一方を選んで直接答えている。よって、(B)が正解。prefer「〜のほうを好む」、appointment「予約」",
          "choices": [
            {
              "label": "A",
              "jp": "歯医者の予約です。",
              "why": "appointment を繰り返して予約の相手を言っただけで、時間帯を選んでいない。"
            },
            {
              "label": "B",
              "jp": "私は午前のほうが都合がいいです。"
            },
            {
              "label": "C",
              "jp": "軽い昼食だけでいいです。",
              "why": "afternoon から連想される昼食の話で、問いかけと関係がない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p2-22-26",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "post",
          "m": "〜を掲示する、〜を載せる"
        },
        {
          "w": "bulletin board",
          "m": "掲示板"
        },
        {
          "w": "on schedule",
          "m": "予定どおりに"
        },
        {
          "w": "book",
          "m": "〜を予約する",
          "star": "★名詞の「本」と同じ綴り。Part 2 では品詞をずらした引っかけになる。"
        },
        {
          "w": "agenda",
          "m": "議題、会議の予定表"
        },
        {
          "w": "renovation",
          "m": "改装、改修"
        },
        {
          "w": "building manager",
          "m": "ビルの管理人"
        },
        {
          "w": "take the stairs",
          "m": "階段を使う"
        },
        {
          "w": "cafeteria",
          "m": "社員食堂"
        },
        {
          "w": "offer",
          "m": "〜を提供する、〜を申し出る"
        },
        {
          "w": "quarterly",
          "m": "四半期の",
          "star": "★quarter は「4分の1」。四半期ごと=年4回。"
        },
        {
          "w": "due",
          "m": "期限が来て、締め切りで"
        }
      ],
      "questions": [
        {
          "no": 22,
          "questionJp": "なぜプロジェクトの予定表はまだ掲示されていないのですか。",
          "correct": "Why で始まる疑問文で、予定表がまだ掲示されていない理由を尋ねている。(C)は理由を述べず、Isn't it on the website?「ウェブサイトに載っていませんか」と問い返し、すでに公開されているのではと間接的に応じている。it は the project schedule を指す。よって、(C)が正解。post「〜を掲示する」",
          "choices": [
            {
              "label": "A",
              "jp": "掲示板にです。",
              "why": "掲示する場所を答えており、Where への応答。posted から連想しないよう注意。"
            },
            {
              "label": "B",
              "jp": "はい、予定どおりです。",
              "why": "Why の疑問文に Yes で答えている。schedule を「予定どおり」の意味で使った引っかけ。"
            },
            {
              "label": "C",
              "jp": "ウェブサイトに載っていませんか。"
            }
          ]
        },
        {
          "no": 23,
          "questionJp": "火曜日の会議室を予約しておきましょうか。",
          "correct": "Would you like me to ~? は「〜しましょうか」と申し出る定型表現で、会議室を予約しようかと持ちかけている。(A)は Yes で申し出を受け、that would be helpful「そうしてもらえると助かります」と添えており、直接の応答として自然。that は予約することを指す。よって、(A)が正解。book「〜を予約する」",
          "choices": [
            {
              "label": "A",
              "jp": "はい、そうしてもらえると助かります。"
            },
            {
              "label": "B",
              "jp": "それは本当にいい本です。",
              "why": "「予約する」の book を名詞の「本」の意味で使った引っかけ。"
            },
            {
              "label": "C",
              "jp": "長い会議の議題です。",
              "why": "meeting から連想した議題の話で、申し出に答えていない。"
            }
          ]
        },
        {
          "no": 24,
          "questionJp": "ロビーの改装にはどのくらいかかりますか。",
          "correct": "How long で始まる疑問文で、ロビーの改装にかかる期間を尋ねている。(A)は自分では答えず、Check with the building manager.「ビルの管理人に確認してください」と、知っている人に振って間接的に応じている。よって、(A)が正解。renovation「改装」、check with「〜に確認する」",
          "choices": [
            {
              "label": "A",
              "jp": "ビルの管理人に確認してください。"
            },
            {
              "label": "B",
              "jp": "今日は階段を使いました。",
              "why": "問いかけの take と同じ動詞の過去形 took を使っただけで、期間に答えていない。"
            },
            {
              "label": "C",
              "jp": "受付の近くです。",
              "why": "場所を答えており、Where への応答。lobby から連想しないよう注意。"
            }
          ]
        },
        {
          "no": 25,
          "questionJp": "社員食堂で新しいメニューが出ていると聞きました。",
          "correct": "疑問文ではなく、社員食堂の新メニューについての話題を振る平叙文。(C)は Have you tried anything yet?「もう何か食べてみましたか」と問い返して、話題を受けて会話をつないでいる。平叙文には、このように質問で返す応答が多い。よって、(C)が正解。cafeteria「社員食堂」",
          "choices": [
            {
              "label": "A",
              "jp": "スープをお願いします。",
              "why": "menu から連想した店での注文の言葉で、話題の場面と合わない。"
            },
            {
              "label": "B",
              "jp": "彼らは私に仕事を申し出てくれました。",
              "why": "They が誰か不明で、offer を別の意味で繰り返しただけ。"
            },
            {
              "label": "C",
              "jp": "もう何か食べてみましたか。"
            }
          ]
        },
        {
          "no": 26,
          "questionJp": "四半期報告書の締め切りは月曜日ですよね。",
          "correct": "文末に isn't it? を付けた付加疑問で、四半期報告書の締め切りが月曜日かどうかを確かめている。(B)は Actually「実は」と訂正の合図を置いて、it's due Wednesday「締め切りは水曜日です」と正しい日を答えている。よって、(B)が正解。Actually は相手の思い込みを正すときの前置き。due「締め切りで」",
          "choices": [
            {
              "label": "A",
              "jp": "Gomez さんがそれを報告しました。",
              "why": "report と同じ音を含む reported を使った引っかけ。締め切りに答えていない。"
            },
            {
              "label": "B",
              "jp": "実は、締め切りは水曜日です。"
            },
            {
              "label": "C",
              "jp": "年に4回です。",
              "why": "quarterly から連想した回数で、締め切りの日に答えていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p2-27-31",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "invite",
          "m": "〜を誘う、招く"
        },
        {
          "w": "planning committee",
          "m": "企画委員会"
        },
        {
          "w": "commute",
          "m": "通勤"
        },
        {
          "w": "floor plan",
          "m": "間取り図、平面図"
        },
        {
          "w": "these days",
          "m": "最近は"
        },
        {
          "w": "airport",
          "m": "空港"
        },
        {
          "w": "handout",
          "m": "配布資料",
          "star": "★会議や講義で配る資料。プリントは和製英語的で、英語では handout。"
        },
        {
          "w": "Why not do ~?",
          "m": "〜したらどうですか",
          "star": "★提案の決まり文句。Why don't we ~? と同じく理由は聞いていない。"
        },
        {
          "w": "receptionist",
          "m": "受付係"
        },
        {
          "w": "front desk",
          "m": "受付、フロント"
        },
        {
          "w": "pharmacy",
          "m": "薬局"
        },
        {
          "w": "prescription",
          "m": "処方せん"
        },
        {
          "w": "hold the line",
          "m": "(電話を)切らずに待つ"
        }
      ],
      "questions": [
        {
          "no": 27,
          "questionJp": "Patel さんを企画委員会に誘いましょう。",
          "correct": "Let's ~ で始まる提案の文で、Patel さんを委員会に誘おうと持ちかけている。(C)は賛否を直接言わず、He's very busy these days.「彼は最近とても忙しいですよ」と、誘っても難しいことを遠回しに伝えている。He は Mr. Patel を指す。よって、(C)が正解。planning committee「企画委員会」",
          "choices": [
            {
              "label": "A",
              "jp": "通勤に1時間かかります。",
              "why": "committee と似た音の commute を使った引っかけ。提案に答えていない。"
            },
            {
              "label": "B",
              "jp": "事務所の間取り図です。",
              "why": "planning から連想した plan を含む語で、提案への応答にならない。"
            },
            {
              "label": "C",
              "jp": "彼は最近とても忙しいですよ。"
            }
          ]
        },
        {
          "no": 28,
          "questionJp": "どのバスが空港に行きますか。",
          "correct": "Which で始まる疑問文で、空港行きのバスがどれかを尋ねている。(C)は The number twelve, I think.「12番だと思います」と、番号でバスを特定して直接答えている。I think を添えて確信の度合いを和らげる言い方も自然。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "車で40分ほどです。",
              "why": "所要時間を答えており、How long への応答。airport までの距離から連想しないよう注意。"
            },
            {
              "label": "B",
              "jp": "はい、一緒に行きます。",
              "why": "Which の疑問文に Yes で答えていて応答にならない。"
            },
            {
              "label": "C",
              "jp": "12番だと思います。"
            }
          ]
        },
        {
          "no": 29,
          "questionJp": "配布資料は印刷しましょうか、それともメールで送りましょうか。",
          "correct": "A or B の形で、印刷するかメールで送るかを選ばせる選択疑問文。(A)はどちらか一方を選ばず、Why not do both?「両方やったらどうですか」と第三の案を問い返す形で示しており、間接的な応答として成り立つ。よって、(A)が正解。handout「配布資料」",
          "choices": [
            {
              "label": "A",
              "jp": "両方やったらどうですか。"
            },
            {
              "label": "B",
              "jp": "紙とペンがもっと必要です。",
              "why": "print から連想した文房具の話で、どちらにするかに答えていない。"
            },
            {
              "label": "C",
              "jp": "それらは私の机の上にあります。",
              "why": "They が何を指すかはっきりせず、置き場所を答えていて選択に応じていない。"
            }
          ]
        },
        {
          "no": 30,
          "questionJp": "新しい受付係はいつからここで働き始めますか。",
          "correct": "When で始まる疑問文で、新しい受付係が働き始める時期を尋ねている。(A)は I haven't heard anything.「何も聞いていません」と、自分は知らないことを伝えて間接的に応じている。「分からない」系の応答は Part 2 で正解になりやすい。よって、(A)が正解。receptionist「受付係」",
          "choices": [
            {
              "label": "A",
              "jp": "何も聞いていません。"
            },
            {
              "label": "B",
              "jp": "彼女は受付に座ります。",
              "why": "働く場所を答えており、Where への応答。receptionist から連想しないよう注意。"
            },
            {
              "label": "C",
              "jp": "報告書を仕上げました。",
              "why": "問いかけと関係がなく、応答にならない。"
            }
          ]
        },
        {
          "no": 31,
          "questionJp": "ホテルの近くに薬局はありますか。",
          "correct": "Is there ~? で始まる Yes/No 疑問文で、ホテルの近くに薬局があるかを尋ねている。(C)は Yes を言わずに、There's one on Main Street.「Main 通りに1軒あります」と場所を示して、あることを伝えている。one は a pharmacy を指す。よって、(C)が正解。pharmacy「薬局」",
          "choices": [
            {
              "label": "A",
              "jp": "風邪の処方せんです。",
              "why": "pharmacy から連想した処方せんの話で、薬局の有無に答えていない。"
            },
            {
              "label": "B",
              "jp": "電話を切らずにお待ちください。",
              "why": "hotel と似た音の hold を使った引っかけ。電話での決まり文句で応答にならない。"
            },
            {
              "label": "C",
              "jp": "Main 通りに1軒あります。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-32-34",
      "bodyEn": "Man: Hi, 【1】I reserved a midsize car for this afternoon. The name's Dixon. 【2】I just landed, and my flight was about an hour late.\nWoman: No problem, Mr. Dixon. I see your reservation here. 【3】Unfortunately, we've run out of midsize cars, so I'll give you a larger vehicle at the same price.\nMan: That's fine, but 【4】is it far to the parking area? I've got two heavy suitcases.\nWoman: It's across the street. 【5】But if you wait by the door, a shuttle will take you there in about five minutes.\nMan: Great. 【6】I'll do that.",
      "bodyJp": "男性: こんにちは、【1】今日の午後の分で中型車を予約しています。名前はDixonです。【2】今着いたところなんですが、飛行機が1時間ほど遅れまして。\n女性: 問題ございません、Dixonさん。こちらにご予約がございます。【3】あいにく中型車が出払っておりまして、同じ料金で大きめのお車をご用意いたします。\n男性: それで構いません。ただ、【4】駐車場までは遠いですか。重いスーツケースが2つあるんです。\n女性: 通りの向かい側です。ですが、【5】ドアのそばでお待ちいただければ、5分ほどでシャトルがそちらまでお連れします。\n男性: よかった。【6】そうします。",
      "gloss": [
        {
          "w": "reserve",
          "m": "〜を予約する"
        },
        {
          "w": "midsize",
          "m": "中型の"
        },
        {
          "w": "land",
          "m": "(飛行機が・乗客が)着陸する、到着する",
          "star": "★I just landed で「今飛行機で着いたところ」。空港からそのまま来たことを示すだけで、場所は空港の窓口とは限らない。"
        },
        {
          "w": "reservation",
          "m": "予約"
        },
        {
          "w": "unfortunately",
          "m": "あいにく、残念ながら"
        },
        {
          "w": "run out of",
          "m": "〜を切らす、〜がなくなる"
        },
        {
          "w": "vehicle",
          "m": "乗り物、車両",
          "star": "★car の上位語。選択肢では具体名詞をこうした一段広い語に置き換えるのが定番。"
        },
        {
          "w": "at the same price",
          "m": "同じ料金で"
        },
        {
          "w": "parking area",
          "m": "駐車場"
        },
        {
          "w": "suitcase",
          "m": "スーツケース"
        },
        {
          "w": "across the street",
          "m": "通りの向かい側に"
        },
        {
          "w": "shuttle",
          "m": "シャトルバス、送迎車"
        },
        {
          "w": "check-in desk",
          "m": "搭乗手続きカウンター"
        },
        {
          "w": "rental",
          "m": "賃貸の、レンタルの"
        },
        {
          "w": "lack",
          "m": "不足、欠如"
        }
      ],
      "questions": [
        {
          "no": 32,
          "questionJp": "話し手たちはどこにいると考えられるか。",
          "correct": "【1】で男性が I reserved a midsize car for this afternoon と中型車の予約を伝え、【3】で女性が中型車が出払っているので同じ料金で大きめの車を用意すると答えている。車を予約して受け取りに来た客と、車を貸し出す側の会話なので、レンタカーの窓口だと判断できる。場所名は会話に出ないため、やり取りの中身から逆算する。よって、(D)が正解。reserve「〜を予約する」、midsize「中型の」。",
          "choices": [
            {
              "label": "A",
              "jp": "航空会社の搭乗手続きカウンター",
              "why": "【2】の I just landed や my flight から空港を連想させる誤答。飛行機はもう着いた後で、男性はこれから搭乗する客ではない。"
            },
            {
              "label": "B",
              "jp": "ホテルのフロント",
              "why": "予約(reservation)という語からホテルを連想しないよう注意。予約しているのは部屋ではなく車である。"
            },
            {
              "label": "C",
              "jp": "鉄道の駅",
              "why": "電車や駅に関する言及はない。shuttle(送迎車)も駐車場までの移動手段にすぎない。"
            },
            {
              "label": "D",
              "jp": "レンタカーのカウンター"
            }
          ]
        },
        {
          "no": 33,
          "questionJp": "女性はどんな問題を述べているか。",
          "correct": "【3】で女性が Unfortunately, we've run out of midsize cars と述べている。予約された中型車が出払ってしまい用意できないことを、選択肢では A lack of a certain vehicle「ある車種の不足」と一段広く言い換えている。Unfortunately は問題を切り出す合図になりやすい。よって、(D)が正解。run out of「〜を切らす」、lack「不足」。",
          "choices": [
            {
              "label": "A",
              "jp": "レンタル料金の値上がり",
              "why": "【3】で女性は at the same price と述べており、大きめの車でも料金は変わらない。値上がりとは逆の内容。"
            },
            {
              "label": "B",
              "jp": "飛行機の遅延",
              "why": "【2】で飛行機が遅れたと言ったのは男性で、女性が挙げた問題ではない。発言者のすり替えに注意。"
            },
            {
              "label": "C",
              "jp": "予約が見つからないこと",
              "why": "女性は I see your reservation here と予約を確認できている。予約は問題なく存在する。"
            },
            {
              "label": "D",
              "jp": "ある車種の不足"
            }
          ]
        },
        {
          "no": 34,
          "questionJp": "男性は次に何をすると考えられるか。",
          "correct": "【4】で男性が駐車場までの距離を尋ね、重いスーツケースが2つあると不安を伝えている。それに対して【5】で女性が if you wait by the door, a shuttle will take you there と送迎を案内し、【6】で男性が I'll do that と応じている。that は「ドアのそばでシャトルを待つこと」を指す。よって、(B)が正解。shuttle「シャトルバス」、wait by「〜のそばで待つ」。",
          "choices": [
            {
              "label": "A",
              "jp": "通りを歩いて渡る",
              "why": "across the street は駐車場の場所を説明しただけ。男性は荷物が重いのでシャトルを選んでおり、歩いて行くとは言っていない。"
            },
            {
              "label": "B",
              "jp": "シャトルを待つ"
            },
            {
              "label": "C",
              "jp": "スーツケースを運ぶ",
              "why": "【4】の two heavy suitcases を流用した誤答。荷物を運ぶ手間を避けるためにシャトルを使う流れである。"
            },
            {
              "label": "D",
              "jp": "タクシーを呼ぶ",
              "why": "タクシーへの言及はない。移動手段として出てくるのは女性が案内したシャトルだけ。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-35-37",
      "bodyEn": "Man: Good morning. 【1】I'm from Fairway Moving. 【2】We're scheduled to pack up your office today for the move to the new building.\nWoman 1: Yes, welcome, I'm Ms. Grant, the office manager. Most of the boxes are ready, but 【3】the filing cabinets are still full.\nMan: That's OK. 【4】We can move them as they are, as long as the drawers are locked.\nWoman 1: Hmm, I'm not sure who has the keys. Linda, do you know?\nWoman 2: 【5】Mr. Cohen in accounting has them. 【6】I'll go get them from his desk right now.",
      "bodyJp": "男性: おはようございます。【1】Fairway Movingの者です。【2】本日、新しいビルへの移転に向けて御社の事務所の荷造りをすることになっています。\n女性1: はい、お待ちしていました。事務所の責任者のGrantです。箱はほとんど準備できているんですが、【3】書類棚がまだいっぱいなんです。\n男性: 大丈夫です。【4】引き出しに鍵がかかっていれば、そのままの状態でお運びできます。\n女性1: うーん、誰が鍵を持っているのか分からなくて。Linda、知ってる？\n女性2: 【5】経理のCohenさんが持っています。【6】今すぐ彼の机まで取りに行ってきます。",
      "gloss": [
        {
          "w": "moving",
          "m": "引っ越し(業)"
        },
        {
          "w": "be scheduled to do",
          "m": "〜する予定になっている"
        },
        {
          "w": "pack up",
          "m": "〜を荷造りする、梱包する"
        },
        {
          "w": "office manager",
          "m": "事務所の責任者、総務担当者"
        },
        {
          "w": "filing cabinet",
          "m": "書類棚、ファイルキャビネット"
        },
        {
          "w": "full",
          "m": "(中身が)いっぱいの"
        },
        {
          "w": "as they are",
          "m": "そのままの状態で"
        },
        {
          "w": "as long as",
          "m": "〜である限り、〜でありさえすれば",
          "star": "★条件を表す接続詞。as long as the drawers are locked で「引き出しに鍵がかかっていれば」。ここが36の根拠になる。"
        },
        {
          "w": "drawer",
          "m": "引き出し"
        },
        {
          "w": "lock",
          "m": "〜に鍵をかける"
        },
        {
          "w": "accounting",
          "m": "経理(部)"
        },
        {
          "w": "go get",
          "m": "取りに行く"
        },
        {
          "w": "building manager",
          "m": "ビルの管理人"
        },
        {
          "w": "office supply",
          "m": "事務用品"
        },
        {
          "w": "empty",
          "m": "〜を空にする"
        },
        {
          "w": "collect",
          "m": "〜を集める、取ってくる"
        }
      ],
      "questions": [
        {
          "no": 35,
          "questionJp": "男性は誰だと考えられるか。",
          "correct": "【1】で男性が I'm from Fairway Moving と社名を名乗り、【2】で We're scheduled to pack up your office today for the move と、移転のために事務所の荷造りに来たと述べている。社名の Moving と作業内容から、引っ越し業者の作業員だと判断できる。続く書類棚の運び方の説明もこれを裏付ける。よって、(A)が正解。pack up「〜を荷造りする」、move「移転」。",
          "choices": [
            {
              "label": "A",
              "jp": "引っ越し会社の作業員"
            },
            {
              "label": "B",
              "jp": "ビルの管理人",
              "why": "【2】の the new building から連想させる誤答。男性は移転先へ荷物を運ぶ側で、建物を管理しているとは述べていない。"
            },
            {
              "label": "C",
              "jp": "事務用品店の店員",
              "why": "office という語の繰り返しから連想させる誤答。事務用品を販売・納品する話は出てこない。"
            },
            {
              "label": "D",
              "jp": "修理技術者",
              "why": "何かを修理する話は会話に出てこない。書類棚も運び方が話題になっているだけ。"
            }
          ]
        },
        {
          "no": 36,
          "questionJp": "男性は書類棚について何と言っているか。",
          "correct": "【3】で女性1が書類棚の中身がまだ入ったままだと伝えると、【4】で男性が We can move them as they are, as long as the drawers are locked と答えている。中身が入ったままでも、引き出しに鍵がかかっていれば運べる、つまり鍵をかけておく必要があるということ。選択肢では the drawers are locked を They should be locked と言い換えている。よって、(D)が正解。as long as「〜でありさえすれば」、drawer「引き出し」。",
          "choices": [
            {
              "label": "A",
              "jp": "中身を出さなければならない。",
              "why": "【4】で男性は as they are(そのままで)運べると言っており、中身を出す必要はない。【3】の full を受けて選ばせる逆の内容。"
            },
            {
              "label": "B",
              "jp": "取り替えられる予定だ。",
              "why": "書類棚を新しくする話は出てこない。運ぶ方法が話題になっているだけ。"
            },
            {
              "label": "C",
              "jp": "重すぎる。",
              "why": "中身が入っていれば重そうだと連想させる誤答。男性は重さについて何も述べていない。"
            },
            {
              "label": "D",
              "jp": "鍵をかけておくべきだ。"
            }
          ]
        },
        {
          "no": 37,
          "questionJp": "Lindaは次に何をすると考えられるか。",
          "correct": "女性1が Linda, do you know? と鍵の持ち主を尋ね、答えた女性2が Linda である。【5】で Mr. Cohen in accounting has them と鍵の所在を伝え、【6】で I'll go get them from his desk right now と言っている。them は keys を指すので、鍵を取りに行くことが分かる。go get を選択肢では Collect と言い換えている。よって、(B)が正解。go get「取りに行く」、collect「〜を取ってくる」。",
          "choices": [
            {
              "label": "A",
              "jp": "同僚に電話する",
              "why": "【5】の Mr. Cohen は同僚だが、Linda は電話ではなく【6】で彼の机まで取りに行くと言っている。"
            },
            {
              "label": "B",
              "jp": "鍵を取ってくる"
            },
            {
              "label": "C",
              "jp": "引き出しに鍵をかける",
              "why": "鍵をかけるのは鍵が手元に届いた後の話で、Linda が次にすることとしては述べられていない。"
            },
            {
              "label": "D",
              "jp": "箱に荷物を詰める",
              "why": "女性1が Most of the boxes are ready と言っており、箱はほぼ準備済み。Linda の行動ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-38-40",
      "bodyEn": "Man: Fernwood Pharmacy, this is Ken speaking. How can I help you?\nWoman: Hi, this is Ms. Ellis. 【1】I'm calling to refill my allergy medicine. 【2】My prescription number is 4-0-2-7.\nMan: Let me check. I'm sorry, but 【3】that prescription has no refills left. 【4】We'll need to contact your doctor for approval first.\nWoman: Oh, I see, but 【5】I'm leaving on a business trip on Thursday, so I'd like to pick it up before then.\nMan: I'll send the request to your doctor's office this morning. Usually they reply within a day. 【6】We'll text you when it's ready.",
      "bodyJp": "男性: Fernwood薬局のKenです。どのようなご用件でしょうか。\n女性: もしもし、Ellisと申します。【1】アレルギーの薬を補充していただきたくてお電話しました。【2】処方箋番号は4027です。\n男性: 確認いたします。申し訳ございませんが、【3】その処方箋は補充の回数が残っていません。【4】まずお医者様に連絡して承認をいただく必要があります。\n女性: そうですか。でも、【5】木曜日に出張に出るので、それまでに受け取りたいんです。\n男性: 今朝のうちにお医者様の医院に依頼を送ります。たいてい1日以内に返事が来ます。【6】準備ができたら携帯にメッセージでお知らせします。",
      "gloss": [
        {
          "w": "pharmacy",
          "m": "薬局"
        },
        {
          "w": "refill",
          "m": "(処方薬を)補充する、補充分",
          "star": "★動詞では「同じ処方の薬をもう一度出してもらう」、名詞では「補充できる回数」。no refills left で「補充の残り回数がない」。"
        },
        {
          "w": "allergy medicine",
          "m": "アレルギーの薬"
        },
        {
          "w": "prescription",
          "m": "処方箋、処方薬"
        },
        {
          "w": "contact",
          "m": "〜に連絡する"
        },
        {
          "w": "approval",
          "m": "承認"
        },
        {
          "w": "business trip",
          "m": "出張"
        },
        {
          "w": "pick up",
          "m": "〜を受け取る"
        },
        {
          "w": "request",
          "m": "依頼"
        },
        {
          "w": "reply",
          "m": "返事をする"
        },
        {
          "w": "text",
          "m": "〜に携帯メッセージを送る",
          "star": "★動詞の text は「ショートメッセージを送る」。By text message と言い換えられる。"
        },
        {
          "w": "book an appointment",
          "m": "予約を入れる"
        },
        {
          "w": "lack of stock",
          "m": "在庫切れ"
        },
        {
          "w": "incorrect",
          "m": "間違った"
        }
      ],
      "questions": [
        {
          "no": 38,
          "questionJp": "女性はなぜ電話しているのか。",
          "correct": "【1】で女性が I'm calling to refill my allergy medicine と用件を述べ、【2】で処方箋番号を伝えている。my allergy medicine を選択肢では a prescription と言い換えている。I'm calling to ... は電話の目的を述べる決まった言い方なので、ここを聞き取れば答えが出る。よって、(B)が正解。refill「(処方薬を)補充する」、prescription「処方箋、処方薬」。",
          "choices": [
            {
              "label": "A",
              "jp": "診察の予約を取るため",
              "why": "doctor という語を流用した誤答。【4】で医師に連絡するのは薬局側で、女性が診察を予約したいとは言っていない。"
            },
            {
              "label": "B",
              "jp": "処方薬を補充してもらうため"
            },
            {
              "label": "C",
              "jp": "商品の値段を尋ねるため",
              "why": "値段についての言及はない。"
            },
            {
              "label": "D",
              "jp": "配送先の住所を変更するため",
              "why": "女性は受け取りに行くつもりで、配送や住所の話は出てこない。"
            }
          ]
        },
        {
          "no": 39,
          "questionJp": "男性はどんな問題を述べているか。",
          "correct": "【3】で男性が that prescription has no refills left と述べ、【4】で We'll need to contact your doctor for approval first と続けている。補充の残り回数がないため、先に医師の承認を得なければならないということ。これを選択肢では A need for approval とまとめている。よって、(D)が正解。approval「承認」、no ... left「〜が残っていない」。",
          "choices": [
            {
              "label": "A",
              "jp": "在庫の不足",
              "why": "【3】の no refills left は補充の回数が残っていないという意味で、薬の在庫が切れているわけではない。"
            },
            {
              "label": "B",
              "jp": "医院が閉まっていること",
              "why": "男性は今朝のうちに医院へ依頼を送ると言っており、閉まっているとは述べていない。"
            },
            {
              "label": "C",
              "jp": "番号の誤り",
              "why": "【2】の処方箋番号で男性は記録を確認できている。番号が間違っていたという話はない。"
            },
            {
              "label": "D",
              "jp": "承認が必要なこと"
            }
          ]
        },
        {
          "no": 40,
          "questionJp": "女性は薬の準備ができたことをどのように知らされるか。",
          "correct": "【5】で女性が木曜日に出張に出る前に受け取りたいと伝えると、男性は医院への依頼の段取りを説明し、最後に【6】で We'll text you when it's ready と述べている。動詞の text「携帯にメッセージを送る」を、選択肢では By text message と言い換えている。よって、(A)が正解。text「〜に携帯メッセージを送る」、be ready「準備ができる」。",
          "choices": [
            {
              "label": "A",
              "jp": "携帯メッセージで"
            },
            {
              "label": "B",
              "jp": "電話で",
              "why": "この会話自体が電話なので選ばせる誤答。連絡手段として男性が挙げたのは【6】の text である。"
            },
            {
              "label": "C",
              "jp": "Eメールで",
              "why": "Eメールへの言及はない。"
            },
            {
              "label": "D",
              "jp": "手紙で",
              "why": "手紙への言及はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-41-43",
      "bodyEn": "Woman: Hi, Mr. Adams. 【1】Are you using the company car on Wednesday? 【2】I've got to visit a client across town that afternoon.\nMan: Yes, I booked it for the whole day. 【3】I'm meeting customers at three different stores.\nWoman: Oh, that's a problem. 【4】My client's office is too far to reach by train.\nMan: Well, one of my stores is near there. 【5】I could drop you off around one and pick you up on my way back.\nWoman: That works for me. 【6】I'll text you the address right now.",
      "bodyJp": "女性: こんにちは、Adamsさん。【1】水曜日に社用車を使いますか。【2】その日の午後、町の反対側のお客様を訪ねないといけないんです。\n男性: ええ、丸1日予約しています。【3】3つの店舗でお客さんと会うんです。\n女性: ああ、それは困りましたね。【4】お客様の事務所は電車では行けないほど遠いんです。\n男性: そうだ、僕が回る店の1つがその近くにあります。【5】1時ごろにあなたを降ろして、帰りに拾っていけますよ。\n女性: それで大丈夫です。【6】今すぐ住所をメッセージで送りますね。",
      "gloss": [
        {
          "w": "company car",
          "m": "社用車"
        },
        {
          "w": "have got to do",
          "m": "〜しなければならない"
        },
        {
          "w": "across town",
          "m": "町の反対側の、町の向こうの"
        },
        {
          "w": "book",
          "m": "〜を予約する"
        },
        {
          "w": "the whole day",
          "m": "丸1日"
        },
        {
          "w": "drop off",
          "m": "(車で人を)降ろす",
          "star": "★drop A off で「Aを車で送って降ろす」。pick A up「Aを車で迎えに行く」と対で使われる。"
        },
        {
          "w": "pick up",
          "m": "(車で人を)拾う、迎えに行く"
        },
        {
          "w": "on one's way back",
          "m": "帰り道に"
        },
        {
          "w": "work for",
          "m": "(人)にとって都合がよい"
        },
        {
          "w": "vehicle",
          "m": "車両、乗り物"
        },
        {
          "w": "several",
          "m": "いくつかの"
        },
        {
          "w": "job applicant",
          "m": "求職者、応募者"
        },
        {
          "w": "training session",
          "m": "研修会"
        }
      ],
      "questions": [
        {
          "no": 41,
          "questionJp": "話し手たちは主に何について話しているか。",
          "correct": "【1】で女性が Are you using the company car on Wednesday? と尋ね、【2】で自分も客先に行く必要があると伝えている。男性は1日予約済みだが、【5】で女性を途中で降ろして帰りに拾うと提案し、1台の社用車を2人で使う形にまとまる。company car を選択肢では a vehicle と一般化して言い換えている。主題は冒頭の問いかけと、会話全体の着地点を合わせて確認する。よって、(C)が正解。company car「社用車」、vehicle「車両」。",
          "choices": [
            {
              "label": "A",
              "jp": "新しい店舗を開くこと",
              "why": "【3】の stores は男性が客と会う訪問先で、新店の開店の話ではない。本文の語を再利用した誤答。"
            },
            {
              "label": "B",
              "jp": "運転手を雇うこと",
              "why": "男性が女性を乗せていくのは同僚としての提案で、運転手の採用は話題にされていない。"
            },
            {
              "label": "C",
              "jp": "車を共有すること"
            },
            {
              "label": "D",
              "jp": "事務所を移転すること",
              "why": "【4】の My client's office は訪問先で、移転の話は出てこない。"
            }
          ]
        },
        {
          "no": 42,
          "questionJp": "男性は水曜日に何をすると言っているか。",
          "correct": "社用車を丸1日予約していると述べた後、【3】で男性が I'm meeting customers at three different stores と予定を説明している。3つの異なる店舗で客と会うことを、選択肢では Visit several stores と言い換えている。three を several とぼかすのは典型的な言い換え。よって、(A)が正解。several「いくつかの」、different「異なる、別々の」。",
          "choices": [
            {
              "label": "A",
              "jp": "いくつかの店舗を訪問する"
            },
            {
              "label": "B",
              "jp": "研修会に出席する",
              "why": "研修に関する言及はない。"
            },
            {
              "label": "C",
              "jp": "車両を修理する",
              "why": "話題の中心である car から連想させる誤答。車は使う予定であって、修理の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "求職者の面接をする",
              "why": "男性が会うのは customers(客)であり、応募者の面接ではない。"
            }
          ]
        },
        {
          "no": 43,
          "questionJp": "女性は次に何をすると考えられるか。",
          "correct": "【5】で男性が女性を1時ごろに降ろして帰りに拾うと提案し、女性は That works for me と受け入れたうえで、【6】で I'll text you the address right now と述べている。客先の住所を男性に送るということで、text を選択肢では Send と言い換えている。次の行動は最後の発言が根拠になりやすい。よって、(D)が正解。address「住所」、right now「今すぐ」。",
          "choices": [
            {
              "label": "A",
              "jp": "電車の切符を買う",
              "why": "【4】の too far to reach by train を流用した誤答。電車では行けないので男性の車に乗る流れである。"
            },
            {
              "label": "B",
              "jp": "別の車を予約する",
              "why": "男性の車に同乗することで話がまとまっており、別の車を予約するとは言っていない。"
            },
            {
              "label": "C",
              "jp": "顧客に電話する",
              "why": "女性が連絡するのは男性で、客に電話するという発言はない。"
            },
            {
              "label": "D",
              "jp": "住所を送る"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-44-46",
      "bodyEn": "Man: Hi, it's Robert Ford in the sales department. 【1】My laptop keeps shutting down while I'm working on a presentation.\nWoman: 【2】That's probably the battery. Several of the older models have had the same issue. 【3】Do you need it for anything urgent today?\nMan: 【4】Well, I'm presenting to a client at three o'clock.\nWoman: 【5】Then bring it to the help desk now, and I'll lend you a replacement laptop for the afternoon. We can fix yours by tomorrow.\nMan: Thanks. 【6】I'll save my files to the shared drive first.",
      "bodyJp": "男性: もしもし、営業部のRobert Fordです。【1】プレゼン資料を作っている最中に、ノートパソコンが何度も勝手に落ちてしまうんです。\n女性: 【2】たぶんバッテリーですね。古い機種のいくつかで同じ不具合が出ています。【3】今日、何か急ぎで使う予定はありますか。\n男性: 【4】それが、3時にお客様に向けてプレゼンをするんです。\n女性: 【5】でしたら今すぐヘルプデスクに持ってきてください。午後の間は代わりのノートパソコンをお貸しします。お使いのものは明日までに直せます。\n男性: ありがとうございます。【6】先にファイルを共有ドライブに保存しておきます。",
      "gloss": [
        {
          "w": "sales department",
          "m": "営業部"
        },
        {
          "w": "laptop",
          "m": "ノートパソコン"
        },
        {
          "w": "shut down",
          "m": "(機械が)停止する、電源が落ちる"
        },
        {
          "w": "presentation",
          "m": "プレゼン、発表"
        },
        {
          "w": "issue",
          "m": "問題、不具合"
        },
        {
          "w": "urgent",
          "m": "急ぎの、緊急の"
        },
        {
          "w": "present",
          "m": "発表する、プレゼンする"
        },
        {
          "w": "help desk",
          "m": "ヘルプデスク、社内の問い合わせ窓口"
        },
        {
          "w": "lend",
          "m": "〜を貸す"
        },
        {
          "w": "replacement",
          "m": "代わりの物"
        },
        {
          "w": "shared drive",
          "m": "共有ドライブ"
        },
        {
          "w": "equipment",
          "m": "機器、設備",
          "star": "★不可算名詞。laptop、printer などの上位語として選択肢によく出る。"
        },
        {
          "w": "back up",
          "m": "(データの)控えを取る、バックアップする"
        },
        {
          "w": "charge",
          "m": "〜を充電する"
        }
      ],
      "questions": [
        {
          "no": 44,
          "questionJp": "男性はなぜ電話しているのか。",
          "correct": "男性は名乗った直後、【1】で My laptop keeps shutting down while I'm working on a presentation と不具合を伝え、【2】で女性がバッテリーが原因だろうと応じている。ノートパソコンを選択肢では equipment と一般化し、勝手に落ちることを problem とまとめている。電話の目的は冒頭の用件で決まる。よって、(B)が正解。shut down「電源が落ちる」、equipment「機器」。",
          "choices": [
            {
              "label": "A",
              "jp": "会議室を予約するため",
              "why": "会議室への言及はない。"
            },
            {
              "label": "B",
              "jp": "機器の不具合を報告するため"
            },
            {
              "label": "C",
              "jp": "営業報告書について尋ねるため",
              "why": "男性の所属 sales department から連想させる誤答。報告書の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "ソフトウエアを依頼するため",
              "why": "原因として挙がったのは【2】のバッテリーで、ソフトの話題はない。"
            }
          ]
        },
        {
          "no": 45,
          "questionJp": "男性はなぜ \"I'm presenting to a client at three o'clock\" と言っているのか。",
          "correct": "直前の【3】で女性が Do you need it for anything urgent today? と、今日急ぎで使う予定があるかを尋ねている。【4】の発言はその問いへの答えで、今日の3時に客先でプレゼンがあるので急いでパソコンが必要だと伝えている。実際に【5】で女性は代わりのパソコンを午後の間貸すと対応している。下線部の発言は直前の質問と直後の反応から意図を判断する。よって、(B)が正解。urgent「急ぎの」、indicate「〜を示す」。",
          "choices": [
            {
              "label": "A",
              "jp": "会議の日程変更を提案するため",
              "why": "男性は予定どおりプレゼンをするつもりで、時間をずらす話はしていない。"
            },
            {
              "label": "B",
              "jp": "急を要すると伝えるため"
            },
            {
              "label": "C",
              "jp": "遅れる理由を説明するため",
              "why": "男性は遅刻しているわけではない。3時は今後の予定である。"
            },
            {
              "label": "D",
              "jp": "スライド作成の手伝いを頼むため",
              "why": "presentation から連想させる誤答。男性が頼んでいるのはパソコンの不具合への対応で、資料作りの手伝いではない。"
            }
          ]
        },
        {
          "no": 46,
          "questionJp": "男性はまず何をすると言っているか。",
          "correct": "【5】で女性がすぐにヘルプデスクへ持ってくるよう伝えると、【6】で男性が I'll save my files to the shared drive first と答えている。修理に出す前に、ファイルを共有ドライブに保存して控えを取るということ。これを選択肢では Back up some files と言い換えている。設問の first は本文の first にそのまま対応している。よって、(A)が正解。shared drive「共有ドライブ」、back up「バックアップする」。",
          "choices": [
            {
              "label": "A",
              "jp": "ファイルのバックアップを取る"
            },
            {
              "label": "B",
              "jp": "顧客に電話する",
              "why": "client はプレゼンの相手として出ただけで、連絡を取るとは言っていない。"
            },
            {
              "label": "C",
              "jp": "バッテリーを充電する",
              "why": "【2】で女性が原因として挙げた battery を流用した誤答。パソコンは修理に出すので、男性が充電するとは述べていない。"
            },
            {
              "label": "D",
              "jp": "スライドを印刷する",
              "why": "印刷への言及はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-47-49",
      "bodyEn": "Man: Hello, Ms. Baker, 【1】this is Dan from Dalton Produce. 【2】I'm calling about your order for tomorrow morning.\nWoman: Oh, is there a problem?\nMan: I'm afraid so. 【3】Heavy rain damaged a lot of the tomato crop this week, so we can only send half the amount you ordered.\nWoman: Hmm, 【4】tomato soup is our lunch special tomorrow. 【5】Could you send red peppers instead? We could make a pepper soup.\nMan: Sure, we have plenty. And 【6】I'll take twenty percent off your next invoice for the trouble.",
      "bodyJp": "男性: もしもし、Bakerさん、【1】Dalton青果のDanです。【2】明日の朝のご注文の件でお電話しました。\n女性: あら、何か問題ですか。\n男性: あいにくそうなんです。【3】今週の大雨でトマトの作物がかなりやられてしまいまして、ご注文の半分の量しかお送りできないんです。\n女性: うーん、【4】明日のランチの特別メニューはトマトスープなのに。【5】代わりに赤ピーマンを送ってもらえますか。ピーマンのスープにできますから。\n男性: もちろんです、たくさんありますので。それと、ご迷惑をおかけしたので、【6】次回の請求書から20パーセント値引きいたします。",
      "gloss": [
        {
          "w": "produce",
          "m": "農産物、青果",
          "star": "★名詞の produce は「野菜や果物」。会社名の Dalton Produce は青果を扱う業者を示す。動詞の produce「〜を生産する」とは発音の強勢位置も違う。"
        },
        {
          "w": "order",
          "m": "注文(品)"
        },
        {
          "w": "I'm afraid so.",
          "m": "あいにくそうです。"
        },
        {
          "w": "damage",
          "m": "〜に損害を与える"
        },
        {
          "w": "crop",
          "m": "作物、収穫物"
        },
        {
          "w": "amount",
          "m": "量"
        },
        {
          "w": "lunch special",
          "m": "ランチの特別メニュー"
        },
        {
          "w": "red pepper",
          "m": "赤ピーマン"
        },
        {
          "w": "instead",
          "m": "代わりに"
        },
        {
          "w": "plenty",
          "m": "たくさん、十分"
        },
        {
          "w": "take ... off",
          "m": "〜から(金額)を引く"
        },
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "for the trouble",
          "m": "迷惑をかけたおわびに"
        },
        {
          "w": "supplier",
          "m": "供給業者、納入業者"
        },
        {
          "w": "catering",
          "m": "ケータリング、仕出し"
        }
      ],
      "questions": [
        {
          "no": 47,
          "questionJp": "男性はどんな業種の会社に勤めているか。",
          "correct": "【1】で男性が this is Dan from Dalton Produce と名乗り、【2】で I'm calling about your order for tomorrow morning と、相手の注文について電話している。さらに【3】では作物の被害で注文の半分しか送れないと説明している。青果を店に納める側だと分かり、これを選択肢では A food supplier と言い換えている。よって、(B)が正解。produce「農産物、青果」、supplier「納入業者」。",
          "choices": [
            {
              "label": "A",
              "jp": "レストラン",
              "why": "【4】でランチの特別メニューを出すと言っているのは女性の側。男性はそこへ食材を納める立場である。"
            },
            {
              "label": "B",
              "jp": "食品の納入業者"
            },
            {
              "label": "C",
              "jp": "食料品店",
              "why": "トマトやピーマンという品目から連想させる誤答。男性は店頭で販売しているのではなく、注文品を送る側である。"
            },
            {
              "label": "D",
              "jp": "ケータリング会社",
              "why": "スープを作るのは女性の店で、料理を提供するケータリングの話は出てこない。"
            }
          ]
        },
        {
          "no": 48,
          "questionJp": "男性はなぜ注文の一部しか送れないのか。",
          "correct": "【3】で男性が Heavy rain damaged a lot of the tomato crop this week, so we can only send half the amount you ordered と述べている。so の前が理由で、大雨でトマトの作物が被害を受けたためである。Heavy rain を選択肢では Bad weather と一般化して言い換えている。よって、(B)が正解。crop「作物」、damage「〜に損害を与える」。",
          "choices": [
            {
              "label": "A",
              "jp": "車両の問題",
              "why": "配送トラックなどの不具合への言及はない。"
            },
            {
              "label": "B",
              "jp": "悪天候"
            },
            {
              "label": "C",
              "jp": "人手不足",
              "why": "人手が足りないという話は出てこない。"
            },
            {
              "label": "D",
              "jp": "価格の誤り",
              "why": "金額の話は【6】の値引きだけで、価格に誤りがあったとは述べていない。"
            }
          ]
        },
        {
          "no": 49,
          "questionJp": "男性は女性に何を申し出ているか。",
          "correct": "【5】で女性が代わりに赤ピーマンを送るよう頼み、男性は承諾したうえで、【6】で I'll take twenty percent off your next invoice for the trouble と述べている。次回の請求書から20パーセント引くことを、選択肢では A discount とまとめている。申し出は最後の発言の I'll ... に置かれることが多い。よって、(B)が正解。invoice「請求書」、take ... off「〜から引く」。",
          "choices": [
            {
              "label": "A",
              "jp": "送料無料",
              "why": "送料への言及はない。値引きの対象は次回の請求書全体である。"
            },
            {
              "label": "B",
              "jp": "値引き"
            },
            {
              "label": "C",
              "jp": "全額返金",
              "why": "返金の話は出てこない。男性が申し出たのは20パーセントの値引きで、全額ではない。"
            },
            {
              "label": "D",
              "jp": "追加の品物",
              "why": "【5】の赤ピーマンはトマトの代わりに女性が頼んだもので、おまけとして付けるわけではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-50-52",
      "bodyEn": "Woman: 【1】Good morning, Driftwood Dental. How may I help you?\nMan: Hi, this is Mr. Hollis, and 【2】I've got a cleaning scheduled for Friday at ten. 【3】But my company just moved a sales meeting to that morning. Is there anything later in the day?\nWoman: Let me see. Friday afternoon is fully booked, I'm afraid, but 【4】Dr. Whitfield has an opening on Monday at four.\nMan: Monday's fine. Should I bring anything?\nWoman: Yes, 【5】please bring your insurance card. We'll need a copy for our records. 【6】And try to arrive ten minutes early to fill out a short form.",
      "bodyJp": "女性: おはようございます、【1】Driftwood歯科医院です。ご用件をお伺いします。\n男性: もしもし、Hollisです。【2】金曜日の10時に歯のクリーニングの予約を入れているんですが、【3】会社の営業会議がちょうどその日の午前中に移ってしまって。その日のもっと遅い時間は空いていませんか。\n女性: 確認しますね。あいにく金曜日の午後は予約がいっぱいですが、【4】Whitfield先生が月曜日の4時なら空いています。\n男性: 月曜日で大丈夫です。何か持っていくものはありますか。\n女性: はい、【5】保険証をお持ちください。記録用にコピーを取らせていただきます。【6】また、簡単な用紙にご記入いただくため、10分前にはお越しください。",
      "gloss": [
        {
          "w": "dental",
          "m": "歯の、歯科の"
        },
        {
          "w": "cleaning",
          "m": "(歯の)クリーニング"
        },
        {
          "w": "schedule",
          "m": "〜を予定に入れる"
        },
        {
          "w": "move",
          "m": "(日時)を移す、変更する"
        },
        {
          "w": "fully booked",
          "m": "予約でいっぱいの"
        },
        {
          "w": "opening",
          "m": "(予約の)空き",
          "star": "★「開くこと」ではなく「空いている枠」。has an opening で「空きがある」。"
        },
        {
          "w": "insurance card",
          "m": "保険証"
        },
        {
          "w": "for one's records",
          "m": "記録用に"
        },
        {
          "w": "fill out",
          "m": "〜に記入する"
        },
        {
          "w": "form",
          "m": "用紙、書式"
        },
        {
          "w": "clinic",
          "m": "医院、診療所"
        },
        {
          "w": "pharmacy",
          "m": "薬局"
        },
        {
          "w": "agency",
          "m": "代理店"
        },
        {
          "w": "in advance",
          "m": "前もって"
        }
      ],
      "questions": [
        {
          "no": 50,
          "questionJp": "女性はどこで働いていると考えられるか。",
          "correct": "【1】で女性が電話に Driftwood Dental と出ており、【2】で男性が I've got a cleaning scheduled for Friday at ten と歯のクリーニングの予約について話している。さらに【4】で女性は Dr. Whitfield の空き枠を案内している。医院名の Dental と予約の受け付けから、歯科医院の受付だと判断できる。よって、(A)が正解。dental「歯科の」、cleaning「(歯の)クリーニング」。",
          "choices": [
            {
              "label": "A",
              "jp": "歯科医院"
            },
            {
              "label": "B",
              "jp": "薬局",
              "why": "薬や処方に関する言及はない。医療関係という連想で選ばないよう注意。"
            },
            {
              "label": "C",
              "jp": "販売代理店",
              "why": "【3】で男性が口にした sales meeting から連想させる誤答。営業会議は男性の勤め先の話である。"
            },
            {
              "label": "D",
              "jp": "保険会社",
              "why": "【5】の insurance card から連想させる誤答。保険証は医院に持参する物として出てくるだけ。"
            }
          ]
        },
        {
          "no": 51,
          "questionJp": "男性はなぜ予約を変更したいのか。",
          "correct": "【2】で男性は金曜日の10時の予約を伝えたうえで、【3】で But my company just moved a sales meeting to that morning と述べ、もっと遅い時間がないか尋ねている。会社の営業会議が予約と同じ午前に移って重なったことが理由である。a sales meeting を選択肢では a work meeting と言い換えている。But の後に変更の理由が来ている点に注目する。よって、(D)が正解。move「(日時)を移す」、sales meeting「営業会議」。",
          "choices": [
            {
              "label": "A",
              "jp": "町を離れる予定だ。",
              "why": "出張や旅行への言及はない。会議は社内の予定である。"
            },
            {
              "label": "B",
              "jp": "体調が悪い。",
              "why": "体調についての言及はない。予約は定期のクリーニングである。"
            },
            {
              "label": "C",
              "jp": "保険証を忘れた。",
              "why": "【5】の insurance card はこれから持ってくるよう頼まれた物で、忘れたわけではない。"
            },
            {
              "label": "D",
              "jp": "仕事の会議がある。"
            }
          ]
        },
        {
          "no": 52,
          "questionJp": "女性は男性に何をするよう頼んでいるか。",
          "correct": "男性が何を持っていけばよいかと尋ねると、【5】で女性が please bring your insurance card と答え、記録用にコピーを取ると説明している。依頼の内容はほぼそのまま選択肢の Bring an insurance card になっている。【6】の早めの来院も頼んでいるが、選択肢にはない。よって、(B)が正解。insurance card「保険証」、bring「〜を持ってくる」。",
          "choices": [
            {
              "label": "A",
              "jp": "前もって料金を支払う",
              "why": "支払いの話は出てこない。来院時に頼まれているのは保険証の持参と用紙の記入である。"
            },
            {
              "label": "B",
              "jp": "保険証を持ってくる"
            },
            {
              "label": "C",
              "jp": "金曜日にもう一度電話する",
              "why": "Friday は元の予約日。予約は月曜日に変更済みで、再び電話する必要はない。"
            },
            {
              "label": "D",
              "jp": "別の医院に行く",
              "why": "【4】で同じ医院の Dr. Whitfield の枠に移っただけで、場所は変わらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-53-55",
      "bodyEn": "Woman 1: Paul, Lisa, do you have a minute? 【1】Ms. Hayes starts her two-week vacation on Monday, and 【2】we need to cover her work while she's away.\nMan: Sure. 【3】She usually handles the customer orders, right?\nWoman 1: Yes. Paul, could you take those? 【4】You helped her with them last spring.\nMan: No problem. But who'll answer her phone calls?\nWoman 2: 【5】I can do that. I'm not very busy this month.\nWoman 1: Thanks, Lisa. 【6】I'll ask Ms. Hayes to write down a list of her open orders before she leaves.",
      "bodyJp": "女性1: Paul、Lisa、ちょっといいですか。【1】Hayesさんが月曜日から2週間の休暇に入るので、【2】不在の間、彼女の仕事を分担しないといけないんです。\n男性: もちろん。【3】彼女はいつも顧客の注文を担当していますよね。\n女性1: ええ。Paul、それをお願いできますか。【4】去年の春に彼女の注文の仕事を手伝っていましたよね。\n男性: いいですよ。でも、彼女の電話は誰が受けるんですか。\n女性2: 【5】私がやります。今月はそれほど忙しくないので。\n女性1: ありがとう、Lisa。【6】Hayesさんには、出発前に処理中の注文を一覧に書き出しておいてもらうよう頼んでおきます。",
      "gloss": [
        {
          "w": "Do you have a minute?",
          "m": "ちょっといいですか。"
        },
        {
          "w": "vacation",
          "m": "休暇"
        },
        {
          "w": "cover",
          "m": "(人の仕事)を代わりに受け持つ",
          "star": "★cover one's work で「〜の仕事を穴埋めする」。覆う、ではなく「代わりを務める」の意味で頻出。"
        },
        {
          "w": "while one is away",
          "m": "〜の不在の間"
        },
        {
          "w": "handle",
          "m": "〜を担当する、処理する"
        },
        {
          "w": "customer order",
          "m": "顧客の注文"
        },
        {
          "w": "answer the phone",
          "m": "電話に出る"
        },
        {
          "w": "write down",
          "m": "〜を書き留める"
        },
        {
          "w": "open order",
          "m": "未処理の注文、処理中の注文"
        },
        {
          "w": "absence",
          "m": "不在、欠勤"
        },
        {
          "w": "coworker",
          "m": "同僚"
        },
        {
          "w": "policy",
          "m": "方針、規定"
        },
        {
          "w": "account",
          "m": "取引先、顧客口座"
        },
        {
          "w": "shorten",
          "m": "〜を短くする"
        }
      ],
      "questions": [
        {
          "no": 53,
          "questionJp": "話し手たちは主に何について話しているか。",
          "correct": "冒頭の【1】で女性1が Ms. Hayes starts her two-week vacation on Monday と述べ、【2】で we need to cover her work while she's away と話題を示している。その後も注文は男性、電話は女性2と、不在の間の仕事の分担が決まっていく。同僚が休暇でいなくなることを、選択肢では A coworker's absence とまとめている。よって、(D)が正解。cover「(人の仕事)を代わりに受け持つ」、absence「不在」。",
          "choices": [
            {
              "label": "A",
              "jp": "春の販売イベント",
              "why": "【4】の last spring は男性が以前手伝った時期を示すだけで、イベントの話ではない。"
            },
            {
              "label": "B",
              "jp": "新規の顧客口座",
              "why": "【3】の customer orders を流用した誤答。新しい取引先についての言及はない。"
            },
            {
              "label": "C",
              "jp": "休暇の規定",
              "why": "vacation という語を流用した誤答。話題は休暇中の仕事の分担で、休暇制度そのものではない。"
            },
            {
              "label": "D",
              "jp": "同僚の不在"
            }
          ]
        },
        {
          "no": 54,
          "questionJp": "男性はなぜ注文の担当に選ばれているのか。",
          "correct": "【3】で Hayes さんが顧客の注文を担当していると確認した後、女性1が Paul, could you take those? と男性に頼み、【4】で You helped her with them last spring と理由を添えている。去年の春に同じ仕事を手伝った経験があることを、選択肢では He has done the work before と言い換えている。よって、(C)が正解。help A with B「AのBを手伝う」、take「〜を引き受ける」。",
          "choices": [
            {
              "label": "A",
              "jp": "営業チームを管理している。",
              "why": "男性の役職についての言及はない。"
            },
            {
              "label": "B",
              "jp": "もっと仕事をしたいと申し出た。",
              "why": "【5】で今月は忙しくないと言ったのは女性2で、男性ではない。発言者のすり替えに注意。"
            },
            {
              "label": "C",
              "jp": "以前その仕事をしたことがある。"
            },
            {
              "label": "D",
              "jp": "顧客をよく知っている。",
              "why": "customer という語から連想させる誤答。顧客と親しいことは理由として述べられていない。"
            }
          ]
        },
        {
          "no": 55,
          "questionJp": "Hayesさんは何をするよう頼まれるか。",
          "correct": "注文と電話の担当が決まった後、【6】で女性1が I'll ask Ms. Hayes to write down a list of her open orders before she leaves と述べている。処理中の注文を一覧に書き出すことを、選択肢では Prepare a list と言い換えている。設問の be asked は本文の I'll ask にそのまま対応する。よって、(C)が正解。write down「〜を書き留める」、open order「処理中の注文」。",
          "choices": [
            {
              "label": "A",
              "jp": "新入社員を指導する",
              "why": "新しい社員についての言及はない。"
            },
            {
              "label": "B",
              "jp": "休暇を短くする",
              "why": "vacation から連想させる誤答。休暇の期間を変える話は出てこない。"
            },
            {
              "label": "C",
              "jp": "一覧を用意する"
            },
            {
              "label": "D",
              "jp": "顧客に電話をかける",
              "why": "電話については【5】で女性2が受けると決まっており、Hayes さんへの依頼ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-56-58",
      "bodyEn": "Man: Hello, 【1】I dropped off a suit last week for some changes. The name is Ito.\nWoman: Let me see. Mr. Ito, the jacket is finished, 【2】but the pants still need to be shortened. 【3】One of our sewing machines broke down, so we're a little behind.\nMan: 【4】But my sister's wedding is on Saturday morning.\nWoman: I understand. 【5】I'll make sure the pants are ready by Friday at noon. 【6】And we won't charge you for the work.\nMan: Thank you. Then I'll take the jacket with me now.",
      "bodyJp": "男性: こんにちは。【1】先週、直しをお願いしたくてスーツを預けたんですが。Itoといいます。\n女性: 確認しますね。Itoさん、上着は仕上がっていますが、【2】ズボンの丈をまだ詰めなければなりません。【3】ミシンが1台壊れてしまって、作業が少し遅れているんです。\n男性: 【4】でも、妹の結婚式が土曜日の朝なんです。\n女性: 承知しております。【5】ズボンは必ず金曜日の正午までに仕上げます。【6】それから、今回の作業代はいただきません。\n男性: ありがとうございます。それなら上着は今持って帰ります。",
      "gloss": [
        {
          "w": "drop off",
          "m": "〜を預ける、置いていく"
        },
        {
          "w": "changes",
          "m": "(服の)直し、手直し"
        },
        {
          "w": "pants",
          "m": "ズボン"
        },
        {
          "w": "shorten",
          "m": "〜の丈を詰める、短くする"
        },
        {
          "w": "sewing machine",
          "m": "ミシン"
        },
        {
          "w": "break down",
          "m": "故障する"
        },
        {
          "w": "behind",
          "m": "(予定より)遅れて"
        },
        {
          "w": "make sure",
          "m": "必ず〜するようにする"
        },
        {
          "w": "charge A for B",
          "m": "BのことでAに料金を請求する"
        },
        {
          "w": "alteration",
          "m": "(服の)お直し、寸法直し",
          "star": "★clothing alterations shop で「洋服のお直し店」。本文の changes を言い換えた語。"
        },
        {
          "w": "express a concern",
          "m": "懸念を伝える"
        },
        {
          "w": "invitation",
          "m": "招待"
        },
        {
          "w": "deposit",
          "m": "前金、手付金"
        },
        {
          "w": "for free",
          "m": "無料で"
        }
      ],
      "questions": [
        {
          "no": 56,
          "questionJp": "女性はどこで働いていると考えられるか。",
          "correct": "【1】で男性が I dropped off a suit last week for some changes と、スーツを直しのために預けたと述べている。女性は【2】でズボンの丈をまだ詰める必要があると答え、【3】ではミシンが壊れて作業が遅れていると説明している。服の寸法直しを引き受ける店だと判断でき、changes を選択肢では alterations と言い換えている。よって、(A)が正解。drop off「〜を預ける」、alteration「お直し」。",
          "choices": [
            {
              "label": "A",
              "jp": "洋服のお直し店"
            },
            {
              "label": "B",
              "jp": "結婚式の企画会社",
              "why": "【4】の wedding を流用した誤答。結婚式は男性の家族の予定にすぎない。"
            },
            {
              "label": "C",
              "jp": "靴の修理店",
              "why": "修理するのはスーツで、靴についての言及はない。"
            },
            {
              "label": "D",
              "jp": "家具店",
              "why": "家具についての言及はない。"
            }
          ]
        },
        {
          "no": 57,
          "questionJp": "男性はなぜ \"But my sister's wedding is on Saturday morning\" と言っているのか。",
          "correct": "直前の【3】で女性が、ミシンが壊れて作業が遅れていると伝えている。それを受けて男性は【4】で But を付けて土曜の朝に妹の結婚式があると言い、スーツが間に合わないと困るという気持ちを示している。直後に女性が I understand と応じ、【5】で金曜日の正午までに仕上げると約束していることからも、男性が懸念を伝えたと判断できる。よって、(B)が正解。behind「遅れて」、concern「懸念」。",
          "choices": [
            {
              "label": "A",
              "jp": "招待をするため",
              "why": "wedding から連想させる誤答。男性は女性を式に招いているわけではない。"
            },
            {
              "label": "B",
              "jp": "懸念を伝えるため"
            },
            {
              "label": "C",
              "jp": "値引きを求めるため",
              "why": "【6】で料金を取らないと言ったのは女性が自分から申し出たもので、男性が求めたのではない。"
            },
            {
              "label": "D",
              "jp": "注文内容を変更するため",
              "why": "男性は直しの内容を変えておらず、仕上がりの時期を気にしているだけ。"
            }
          ]
        },
        {
          "no": 58,
          "questionJp": "女性は何をすると申し出ているか。",
          "correct": "【5】で女性はズボンを金曜日の正午までに仕上げると約束し、続けて【6】で And we won't charge you for the work と述べている。作業代を請求しないことを、選択肢では Do some work for free と言い換えている。遅れのおわびとして無料にする申し出である。よって、(D)が正解。charge「〜に料金を請求する」、for free「無料で」。",
          "choices": [
            {
              "label": "A",
              "jp": "スーツを配達する",
              "why": "男性は最後に上着を今持って帰ると言っており、配達の話は出てこない。"
            },
            {
              "label": "B",
              "jp": "服を貸す",
              "why": "代わりの服を貸すという申し出はない。"
            },
            {
              "label": "C",
              "jp": "前金を返す",
              "why": "前金や返金についての言及はない。"
            },
            {
              "label": "D",
              "jp": "無料で作業をする"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-59-61",
      "bodyEn": "Woman: Hi, this is Ms. Kaur from Garden Street Accounting on the fourth floor. 【1】The heater in our large meeting room stopped working this morning.\nMan: I'm sorry to hear that. 【2】Is any warm air coming out?\nWoman: None. And 【3】we have an important client meeting in there at three o'clock this afternoon.\nMan: 【4】I'll come up and take a look in about twenty minutes. 【5】But if a part needs to be replaced, the repair might take a day or two.\nWoman: I see. Then 【6】could you bring a portable heater, just in case?\nMan: Sure. 【7】We keep a few in the storage room downstairs.",
      "bodyJp": "女性: もしもし、4階のGarden Street会計事務所のKaurです。【1】うちの大会議室の暖房が今朝から動かなくなってしまったんです。\n男性: それはお困りですね。【2】暖かい風は少しでも出ていますか。\n女性: まったく出ていません。しかも、【3】今日の午後3時にその部屋で大事なお客様との会議があるんです。\n男性: 【4】20分ほどで上がって様子を見に行きます。【5】ですが、部品の交換が必要な場合は、修理に1日か2日かかるかもしれません。\n女性: 分かりました。それなら、【6】念のため持ち運びできる暖房器具を持ってきていただけますか。\n男性: もちろんです。【7】下の倉庫にいくつか置いてありますので。",
      "gloss": [
        {
          "w": "accounting",
          "m": "会計"
        },
        {
          "w": "heater",
          "m": "暖房器具、ヒーター"
        },
        {
          "w": "stop working",
          "m": "動かなくなる、故障する"
        },
        {
          "w": "warm air",
          "m": "暖かい風"
        },
        {
          "w": "take a look",
          "m": "様子を見る、点検する"
        },
        {
          "w": "part",
          "m": "部品"
        },
        {
          "w": "replace",
          "m": "〜を交換する"
        },
        {
          "w": "repair",
          "m": "修理"
        },
        {
          "w": "portable",
          "m": "持ち運びできる"
        },
        {
          "w": "just in case",
          "m": "念のため"
        },
        {
          "w": "storage room",
          "m": "倉庫、物置"
        },
        {
          "w": "temporary",
          "m": "一時的な、仮の",
          "star": "★portable heater を修理までの「間に合わせ」と捉えて temporary heater と言い換えている。"
        },
        {
          "w": "spare key",
          "m": "合鍵、予備の鍵"
        },
        {
          "w": "replacement part",
          "m": "交換部品"
        },
        {
          "w": "estimate",
          "m": "見積もり"
        },
        {
          "w": "approval",
          "m": "承認"
        }
      ],
      "questions": [
        {
          "no": 59,
          "questionJp": "女性はどんな問題を報告しているか。",
          "correct": "女性は名乗った直後、【1】で The heater in our large meeting room stopped working this morning と伝えている。【2】で男性が暖かい風が出ているかを確認し、女性は None と答えている。stopped working を選択肢では is not working と言い換えている。用件は冒頭で述べられるので、最初の発言を聞き逃さないこと。よって、(A)が正解。heater「暖房器具」、stop working「動かなくなる」。",
          "choices": [
            {
              "label": "A",
              "jp": "暖房器具が動いていない。"
            },
            {
              "label": "B",
              "jp": "会議が中止になった。",
              "why": "【3】で会議は今日の午後3時に予定どおり行われると述べており、中止されてはいない。"
            },
            {
              "label": "C",
              "jp": "鍵がなくなった。",
              "why": "鍵についての言及はない。"
            },
            {
              "label": "D",
              "jp": "部屋が狭すぎる。",
              "why": "部屋は large meeting room と呼ばれており、広さが問題になってはいない。"
            }
          ]
        },
        {
          "no": 60,
          "questionJp": "男性は修理について何と言っているか。",
          "correct": "【4】で男性は20分ほどで見に行くと述べた後、【5】で But if a part needs to be replaced, the repair might take a day or two と説明している。部品の交換が必要なら修理に1日か2日かかるかもしれないということで、これを選択肢では It could take more than a day と言い換えている。might が could に対応している。よって、(A)が正解。replace「〜を交換する」、a day or two「1日か2日」。",
          "choices": [
            {
              "label": "A",
              "jp": "1日以上かかる可能性がある。"
            },
            {
              "label": "B",
              "jp": "正午までに終わる。",
              "why": "【4】の twenty minutes は様子を見に行くまでの時間で、修理が終わる時刻ではない。"
            },
            {
              "label": "C",
              "jp": "責任者の承認が必要だ。",
              "why": "承認についての言及はない。"
            },
            {
              "label": "D",
              "jp": "多額の費用がかかる。",
              "why": "修理の費用についての言及はない。"
            }
          ]
        },
        {
          "no": 61,
          "questionJp": "女性は男性に何を持ってくるよう頼んでいるか。",
          "correct": "【5】で修理に日数がかかるかもしれないと聞いた女性は、【6】で could you bring a portable heater, just in case? と頼み、【7】で男性が倉庫にあると応じている。修理が終わるまでの間に合わせの持ち運び式暖房を、選択肢では A temporary heater と言い換えている。よって、(A)が正解。portable「持ち運びできる」、just in case「念のため」。",
          "choices": [
            {
              "label": "A",
              "jp": "一時的に使う暖房器具"
            },
            {
              "label": "B",
              "jp": "予備の鍵",
              "why": "鍵についての言及はない。"
            },
            {
              "label": "C",
              "jp": "交換部品",
              "why": "【5】で男性が修理の説明に使った part を流用した誤答。女性が持ってきてほしいと頼んだ物ではない。"
            },
            {
              "label": "D",
              "jp": "修理の見積もり",
              "why": "費用や見積もりは話題にされていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-62-64",
      "bodyEn": "Woman: Daniel, 【1】the training department just posted the schedule for this spring's computer workshops. Are you going to sign up for one?\nMan: I'd like to. 【2】My manager wants me to prepare the monthly budget reports from now on, 【3】so I need to get better at spreadsheets.\nWoman: 【4】Then the spreadsheet basics workshop would be a good place to start.\nMan: 【5】Actually, I already know the basics. I need the advanced one.\nWoman: OK. 【6】You'll have to register by Friday, though. Each workshop is limited to fifteen people.\nMan: Thanks. 【7】I'll fill out the form this afternoon.",
      "bodyJp": "女性: Daniel、【1】研修部がこの春のパソコン講習の予定表を掲示したところよ。どれかに申し込むの？\n男性: そのつもりなんだ。【2】これから月次の予算報告書を作るよう上司に言われていて、【3】表計算ソフトをもっと使いこなせるようにならないといけないんだ。\n女性: それなら、【4】表計算の基礎講習から始めるのがいいんじゃない。\n男性: 【5】実は基礎はもう分かっているんだ。必要なのは上級のほうだよ。\n女性: 分かった。でも、【6】金曜日までに登録しないといけないわよ。各講習は15人までだから。\n男性: ありがとう。【7】今日の午後に申込書を書くよ。",
      "gloss": [
        {
          "w": "training department",
          "m": "研修部"
        },
        {
          "w": "post",
          "m": "〜を掲示する、公開する"
        },
        {
          "w": "workshop",
          "m": "講習会、研修会"
        },
        {
          "w": "sign up for",
          "m": "〜に申し込む"
        },
        {
          "w": "budget report",
          "m": "予算報告書"
        },
        {
          "w": "from now on",
          "m": "今後は"
        },
        {
          "w": "get better at",
          "m": "〜が上達する"
        },
        {
          "w": "spreadsheet",
          "m": "表計算ソフト、スプレッドシート"
        },
        {
          "w": "basics",
          "m": "基礎"
        },
        {
          "w": "advanced",
          "m": "上級の"
        },
        {
          "w": "register",
          "m": "登録する"
        },
        {
          "w": "be limited to",
          "m": "〜に限られている"
        },
        {
          "w": "fill out",
          "m": "〜に記入する",
          "star": "★complete a form と言い換えられる定番表現。"
        },
        {
          "w": "task",
          "m": "仕事、任務"
        },
        {
          "w": "promotion",
          "m": "昇進"
        },
        {
          "w": "presentation design",
          "m": "プレゼン資料のデザイン",
          "star": "★図表の語。"
        },
        {
          "w": "video conferencing",
          "m": "ビデオ会議",
          "star": "★図表の語。"
        }
      ],
      "questions": [
        {
          "no": 62,
          "questionJp": "男性はなぜ講習を受けたいのか。",
          "correct": "講習に申し込むか聞かれた男性は、【2】で My manager wants me to prepare the monthly budget reports from now on と述べ、【3】で so I need to get better at spreadsheets と続けている。今後、月次の予算報告書の作成を任されることになったのが理由で、これを選択肢では He has a new task と言い換えている。よって、(C)が正解。from now on「今後は」、task「仕事」。",
          "choices": [
            {
              "label": "A",
              "jp": "新しいソフトウエアを購入した。",
              "why": "spreadsheets から連想させる誤答。ソフトを買ったという話はない。"
            },
            {
              "label": "B",
              "jp": "新しい社員を指導している。",
              "why": "training department の training から連想させる誤答。男性は講習を受ける側である。"
            },
            {
              "label": "C",
              "jp": "新しい仕事を任された。"
            },
            {
              "label": "D",
              "jp": "昇進したいと思っている。",
              "why": "【2】の manager から連想させる誤答。昇進についての言及はない。"
            }
          ]
        },
        {
          "no": 63,
          "questionJp": "図を見よ。男性はいつ講習に出席すると考えられるか。",
          "correct": "【4】で女性が the spreadsheet basics workshop を勧めるが、男性は【5】で Actually, I already know the basics. I need the advanced one と答えている。会話で日付は言われないので、図の Workshop 列で上級の講習 Advanced Spreadsheets の行を引くと、Date は April 15 である。講習名から表を引いて日付を確定させる。よって、(B)が正解。advanced「上級の」、basics「基礎」。",
          "choices": [
            {
              "label": "A",
              "jp": "4月8日",
              "why": "図の Spreadsheet Basics の日付。【4】で女性が勧めたが、男性は【5】で基礎は分かっていると断っている。"
            },
            {
              "label": "B",
              "jp": "4月15日"
            },
            {
              "label": "C",
              "jp": "4月22日",
              "why": "図の Presentation Design の日付。男性の presentation への言及はなく、必要なのは表計算の講習である。"
            },
            {
              "label": "D",
              "jp": "4月29日",
              "why": "図の Video Conferencing の日付。ビデオ会議の講習は会話に出てこない。"
            }
          ]
        },
        {
          "no": 64,
          "questionJp": "男性は今日の午後に何をすると言っているか。",
          "correct": "【6】で女性が金曜日までに登録しなければならず、各講習は15人までだと注意すると、男性は【7】で I'll fill out the form this afternoon と答えている。申込書に記入することを、選択肢では Complete a form と言い換えている。fill out と complete の対応は頻出である。よって、(C)が正解。fill out「〜に記入する」、register「登録する」。",
          "choices": [
            {
              "label": "A",
              "jp": "報告書を作成する",
              "why": "【2】の budget reports は今後任される仕事で、今日の午後の予定としては述べられていない。"
            },
            {
              "label": "B",
              "jp": "上司と会う",
              "why": "manager は会話に出るが、会う予定は述べられていない。"
            },
            {
              "label": "C",
              "jp": "申込書に記入する"
            },
            {
              "label": "D",
              "jp": "研修部に電話する",
              "why": "【1】の training department は予定表を掲示した部署として出ただけで、電話をかけるとは言っていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-65-67",
      "bodyEn": "Woman: Hello. I own a gift shop on Pine Street, and 【1】we're renovating the store next month. 【2】I need somewhere to keep our shelves and stock for six weeks.\nMan: We can help with that. All of our units are inside this building, and 【3】your key card will open the doors twenty-four hours a day.\nWoman: That's convenient. 【4】Our deliveries often come early in the morning. How big are the units?\nMan: Here's our price list.\nWoman: Hmm. 【5】The smallest one won't hold our shelves. 【6】But I don't need anything as large as ten by ten feet.\nMan: 【7】Then I'd suggest the size in between.",
      "bodyJp": "女性: こんにちは。Pine Streetで雑貨店をやっているんですが、【1】来月、店を改装するんです。【2】6週間、店の棚と在庫を置いておける場所が必要でして。\n男性: お任せください。区画はすべてこの建物の中にあり、【3】お客様のカードキーで24時間いつでも扉を開けられます。\n女性: それは便利ですね。【4】うちは配達が早朝に来ることが多いので。区画はどのくらいの広さですか。\n男性: こちらが料金表です。\n女性: うーん。【5】一番小さいものだと棚が入りませんね。【6】でも、10×10フィートほどの大きさは要りません。\n男性: 【7】でしたら、その間のサイズをお勧めします。",
      "gloss": [
        {
          "w": "gift shop",
          "m": "雑貨店、ギフトショップ"
        },
        {
          "w": "renovate",
          "m": "〜を改装する"
        },
        {
          "w": "shelf",
          "m": "棚(複数形は shelves)"
        },
        {
          "w": "stock",
          "m": "在庫(品)"
        },
        {
          "w": "unit",
          "m": "(貸し倉庫の)区画、1室"
        },
        {
          "w": "key card",
          "m": "カードキー"
        },
        {
          "w": "twenty-four hours a day",
          "m": "1日24時間、いつでも"
        },
        {
          "w": "convenient",
          "m": "便利な"
        },
        {
          "w": "delivery",
          "m": "配達(品)"
        },
        {
          "w": "hold",
          "m": "〜を収容する、入れられる"
        },
        {
          "w": "in between",
          "m": "中間の、間の",
          "star": "★the size in between は「一番小さいものと10×10フィートの間のサイズ」。ここが67の根拠になる。"
        },
        {
          "w": "storage unit",
          "m": "貸し倉庫の区画、トランクルーム"
        },
        {
          "w": "loading area",
          "m": "荷物の積み下ろし場所"
        },
        {
          "w": "self storage",
          "m": "トランクルーム、貸し倉庫",
          "star": "★図表の語。"
        },
        {
          "w": "monthly price",
          "m": "月額料金",
          "star": "★図表の語。"
        }
      ],
      "questions": [
        {
          "no": 65,
          "questionJp": "女性はなぜ貸し倉庫の区画が必要なのか。",
          "correct": "女性は雑貨店の店主だと名乗り、【1】で we're renovating the store next month と述べ、【2】で I need somewhere to keep our shelves and stock for six weeks と続けている。改装の間、棚と在庫を置く場所が要るということ。本文の進行形 we're renovating を、選択肢では受け身の未来 Her store will be renovated と言い換えている。よって、(D)が正解。renovate「〜を改装する」、stock「在庫」。",
          "choices": [
            {
              "label": "A",
              "jp": "倉庫が閉鎖される。",
              "why": "女性の倉庫についての言及はない。預けたいのは店の棚と在庫である。"
            },
            {
              "label": "B",
              "jp": "家が売りに出されている。",
              "why": "家の売却についての言及はない。"
            },
            {
              "label": "C",
              "jp": "注文品が早く届いた。",
              "why": "【4】の early in the morning を組み替えた誤答。配達が早朝に来るという習慣を述べただけである。"
            },
            {
              "label": "D",
              "jp": "店が改装される。"
            }
          ]
        },
        {
          "no": 66,
          "questionJp": "男性は建物について何と言っているか。",
          "correct": "男性は区画がすべて建物の中にあると説明し、【3】で your key card will open the doors twenty-four hours a day と述べている。女性も【4】で早朝の配達に便利だと応じている。24時間いつでも扉を開けられることを、選択肢では It can be entered at any time と言い換えている。よって、(C)が正解。key card「カードキー」、at any time「いつでも」。",
          "choices": [
            {
              "label": "A",
              "jp": "荷物の積み下ろし場所がある。",
              "why": "【4】の deliveries から連想させる誤答。搬入口についての言及はない。"
            },
            {
              "label": "B",
              "jp": "無料の駐車場がある。",
              "why": "駐車場についての言及はない。"
            },
            {
              "label": "C",
              "jp": "いつでも入ることができる。"
            },
            {
              "label": "D",
              "jp": "女性の店の隣にある。",
              "why": "女性は店が Pine Street にあると言っただけで、建物との位置関係は述べられていない。"
            }
          ]
        },
        {
          "no": 67,
          "questionJp": "図を見よ。女性は月にいくら支払うと考えられるか。",
          "correct": "【5】で女性は The smallest one won't hold our shelves と一番小さい区画を外し、【6】で I don't need anything as large as ten by ten feet と大きい区画も外している。【7】で男性が the size in between を勧めている。図で 5 x 5 feet と 10 x 10 feet の間にあるのは 5 x 10 feet で、Monthly Price は $70 である。よって、(B)が正解。hold「〜を収容する」、in between「中間の」。",
          "choices": [
            {
              "label": "A",
              "jp": "45ドル",
              "why": "図の 5 x 5 feet の料金。【5】で一番小さい区画では棚が入らないと女性が外している。"
            },
            {
              "label": "B",
              "jp": "70ドル"
            },
            {
              "label": "C",
              "jp": "110ドル",
              "why": "図の 10 x 10 feet の料金。【6】で女性はこの大きさは要らないと述べている。"
            },
            {
              "label": "D",
              "jp": "165ドル",
              "why": "図の 10 x 20 feet の料金。10 x 10 feet より大きいので、さらに対象外である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p3-68-70",
      "bodyEn": "Man: Ms. Mori, 【1】the results of our rider survey came in this morning. I've printed out the four routes people asked for most.\nWoman: Thanks, Kevin. Well, 【2】the first one would need ten new buses, so we can't add it until next year. 【3】And the second one depends on the city's road project.\nMan: Right. 【4】What about the one ranked third? Our buses already drive near there. We'd only need to add one more stop.\nWoman: 【5】Then let's start with that one. 【6】Could you contact the city planning office and ask about adding a stop?\nMan: Sure. 【7】I'll call them right after the drivers' meeting.",
      "bodyJp": "男性: Moriさん、【1】利用者アンケートの結果が今朝届きました。要望の多かった上位4路線を印刷してきました。\n女性: ありがとう、Kevin。そうね、【2】1つ目は新しいバスが10台要るから、来年まで追加できないわね。【3】それに2つ目は市の道路工事次第だし。\n男性: そうですね。【4】3位の路線はどうでしょう。うちのバスはもうその近くを走っています。停留所を1つ増やすだけで済みます。\n女性: 【5】じゃあ、それから始めましょう。【6】市の都市計画課に連絡して、停留所の追加について問い合わせてもらえる？\n男性: 分かりました。【7】運転手の打ち合わせが終わったらすぐに電話します。",
      "gloss": [
        {
          "w": "result",
          "m": "結果"
        },
        {
          "w": "rider",
          "m": "乗客、利用者"
        },
        {
          "w": "survey",
          "m": "アンケート、調査"
        },
        {
          "w": "print out",
          "m": "〜を印刷する"
        },
        {
          "w": "route",
          "m": "路線、経路"
        },
        {
          "w": "depend on",
          "m": "〜次第である"
        },
        {
          "w": "road project",
          "m": "道路工事"
        },
        {
          "w": "rank",
          "m": "〜を順位付けする",
          "star": "★the one ranked third で「3位にランクされたもの」。図の Rank 列と結び付けて聞く。"
        },
        {
          "w": "stop",
          "m": "停留所"
        },
        {
          "w": "city planning office",
          "m": "市の都市計画課"
        },
        {
          "w": "drivers' meeting",
          "m": "運転手の打ち合わせ"
        },
        {
          "w": "construction company",
          "m": "建設会社"
        },
        {
          "w": "transit",
          "m": "公共交通機関",
          "star": "★図表の語。"
        },
        {
          "w": "most requested",
          "m": "最も要望の多い",
          "star": "★図表の語。"
        }
      ],
      "questions": [
        {
          "no": 68,
          "questionJp": "話し手たちはどこで働いていると考えられるか。",
          "correct": "【1】で男性が the results of our rider survey came in と、自社の利用者アンケートの結果を持ってきている。【2】で女性は新しいバスが10台必要だと話し、【4】で男性も Our buses already drive near there と述べている。our rider survey、Our buses という所有の表現から、話し手たちはバスを運行する側だと判断できる。よって、(C)が正解。rider「利用者」、survey「アンケート」。",
          "choices": [
            {
              "label": "A",
              "jp": "ショッピングモール",
              "why": "図の Riverside Mall Line から連想させる誤答。モールは路線名に含まれるだけである。"
            },
            {
              "label": "B",
              "jp": "市の都市計画課",
              "why": "【6】で連絡するよう頼まれている相手であり、話し手たちの勤め先ではない。"
            },
            {
              "label": "C",
              "jp": "バス会社"
            },
            {
              "label": "D",
              "jp": "建設会社",
              "why": "【3】の road project から連想させる誤答。道路工事は市の事業で、話し手たちが行うものではない。"
            }
          ]
        },
        {
          "no": 69,
          "questionJp": "図を見よ。話し手たちが最初に追加する路線はどれか。",
          "correct": "【2】で女性は1つ目をバスが10台要るので来年まで無理だと外し、【3】で2つ目も市の道路工事次第だと外している。【4】で男性が What about the one ranked third? と提案し、【5】で女性が Then let's start with that one と決めている。路線名は会話に出ないため、図の Rank 列で3位の行を引くと University Line である。よって、(C)が正解。ranked third「3位の」、start with「〜から始める」。",
          "choices": [
            {
              "label": "A",
              "jp": "Airport Express",
              "why": "図の1位の路線。【2】で新しいバスが10台必要なため、来年まで追加できないとされている。"
            },
            {
              "label": "B",
              "jp": "Riverside Mall Line",
              "why": "図の2位の路線。【3】で市の道路工事次第だとして見送られている。"
            },
            {
              "label": "C",
              "jp": "University Line"
            },
            {
              "label": "D",
              "jp": "Hospital Line",
              "why": "図の4位の路線。会話では一度も話題にされていない。"
            }
          ]
        },
        {
          "no": 70,
          "questionJp": "女性は男性に何をするよう頼んでいるか。",
          "correct": "【5】で3位の路線から始めると決めた後、【6】で女性が Could you contact the city planning office and ask about adding a stop? と頼み、【7】で男性が打ち合わせの後すぐに電話すると応じている。the city planning office を選択肢では an office と一般化して言い換えている。Could you ...? が依頼の合図になる。よって、(A)が正解。contact「〜に連絡する」、city planning office「都市計画課」。",
          "choices": [
            {
              "label": "A",
              "jp": "ある部署に連絡する"
            },
            {
              "label": "B",
              "jp": "バスを運転する",
              "why": "【7】の drivers' meeting から連想させる誤答。男性が運転するという話はない。"
            },
            {
              "label": "C",
              "jp": "報告書を印刷する",
              "why": "【1】で男性はすでにアンケート結果を印刷して持ってきている。女性の依頼ではない。"
            },
            {
              "label": "D",
              "jp": "新しいバスを購入する",
              "why": "【2】で新しいバスは来年まで用意できない話として出ており、購入を頼んではいない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-71-73",
      "bodyEn": "Good morning, everyone. Starting next month, 【1】the museum will switch to a timed-entry ticket system. Visitors will book a thirty-minute entry window online, so 【2】the galleries shouldn't get as crowded on weekends. The system will also show us how many people to expect each hour. 【3】However, about a third of our visitors still arrive without buying a ticket in advance. 【4】That's a lot of people to turn away. 【5】So please keep ten walk-in tickets for each time slot, and tell those visitors how to book online next time.",
      "bodyJp": "皆さん、おはようございます。来月から、【1】当館は時間指定制の入場券に切り替えます。来館者はオンラインで30分単位の入場枠を予約するので、【2】週末の展示室もそれほど混雑しなくなるはずです。このシステムでは、1時間ごとに何人来る見込みかも分かります。【3】ただ、来館者の約3分の1は、今も前もって券を買わずに来ています。【4】お断りするには多すぎる人数です。【5】ですから、各時間枠に当日券を10枚ずつ残しておき、そうした来館者には次回はオンラインで予約できることを伝えてください。",
      "gloss": [
        {
          "w": "switch to ~",
          "m": "~に切り替える"
        },
        {
          "w": "timed-entry ticket",
          "m": "時間指定制の入場券"
        },
        {
          "w": "book",
          "m": "~を予約する"
        },
        {
          "w": "entry window",
          "m": "入場できる時間枠"
        },
        {
          "w": "gallery",
          "m": "展示室"
        },
        {
          "w": "crowded",
          "m": "混雑した"
        },
        {
          "w": "expect",
          "m": "(人が来ると)見込む"
        },
        {
          "w": "a third of ~",
          "m": "~の3分の1"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "turn away",
          "m": "(入場などを)断る、追い返す"
        },
        {
          "w": "walk-in ticket",
          "m": "当日券",
          "star": "★walk-in は「予約なしで来る(客)」。設問の walk-in visitors もこの意味"
        },
        {
          "w": "time slot",
          "m": "時間枠"
        },
        {
          "w": "membership",
          "m": "会員資格、会員権"
        },
        {
          "w": "refuse",
          "m": "~を断る、拒む"
        }
      ],
      "questions": [
        {
          "no": 71,
          "questionJp": "話し手はどこで働いていると考えられるか。",
          "correct": "【1】で the museum will switch to a timed-entry ticket system と、当館の入場券の仕組みを変えると述べ、【2】でも展示室 (galleries) の混雑に触れている。来館者への対応の方針を職員に伝えているので、話し手は美術館で働いていると判断できる。よって、(A)が正解。timed-entry「時間指定制の入場」 gallery「展示室」",
          "choices": [
            {
              "label": "A",
              "jp": "美術館で"
            },
            {
              "label": "B",
              "jp": "コンサートホールで",
              "why": "入場券 (ticket) から連想させる選択肢。演奏や公演の話は出てこない。"
            },
            {
              "label": "C",
              "jp": "旅行代理店で",
              "why": "オンライン予約の話から連想しないよう注意。話し手は自館の入場券について話している。"
            },
            {
              "label": "D",
              "jp": "調査会社で",
              "why": "1時間ごとの来館者数が分かるという話から連想させる選択肢。調査を仕事にしているわけではない。"
            }
          ]
        },
        {
          "no": 72,
          "questionJp": "話し手によると、新しいシステムは何をするか。",
          "correct": "【2】で、時間を予約してもらうので the galleries shouldn't get as crowded on weekends と述べている。週末の展示室が混みにくくなることを、Reduce crowding と言い換えている。よって、(C)が正解。crowded「混雑した」 entry window「入場できる時間枠」",
          "choices": [
            {
              "label": "A",
              "jp": "入場券の値段を下げる",
              "why": "料金については言及がない。"
            },
            {
              "label": "B",
              "jp": "団体ツアーを提供する",
              "why": "ツアーは話題にされていない。"
            },
            {
              "label": "C",
              "jp": "混雑を減らす"
            },
            {
              "label": "D",
              "jp": "会員権を販売する",
              "why": "会員制度についての言及はない。"
            }
          ]
        },
        {
          "no": 73,
          "questionJp": "話し手は \"That's a lot of people to turn away\" という発言で、何を示唆しているか。",
          "correct": "【4】の発言の直前、【3】で However に続けて、来館者の約3分の1は今も前もって券を買わずに来ると問題を述べている。予約制だけにすれば、その人たちを入口で断ることになる。【4】はその人数の多さを指摘したもので、続く【5】で各時間枠に当日券を10枚残すよう頼んでいることとも合う。予約なしで来た人が大勢断られかねないという意味なので、Many walk-in visitors could be refused と言い換えている。よって、(C)が正解。turn away「(入場などを)断る」 walk-in「予約なしの」",
          "choices": [
            {
              "label": "A",
              "jp": "入口にもっと職員が必要だ。",
              "why": "人手の不足は話題にされていない。【5】で頼んでいるのは当日券を残すことで、増員ではない。"
            },
            {
              "label": "B",
              "jp": "オンライン予約は難しすぎる。",
              "why": "予約が難しいとは言っていない。【5】では次回はオンラインで予約するよう伝えてほしいと述べている。"
            },
            {
              "label": "C",
              "jp": "予約なしで来た多くの来館者が断られかねない。"
            },
            {
              "label": "D",
              "jp": "新しい展示がとても人気だ。",
              "why": "people の多さから人気の展示を連想しないよう注意。特定の展示の話は出てこない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-74-76",
      "bodyEn": "Hello, Ms. Quinn. This is Marcus from Jordan Office Supply, returning your call about your paper shredder. 【1】You asked whether we could deliver it this Friday instead of next Tuesday. 【2】Unfortunately, our delivery trucks are fully booked on Friday. However, the shredder is already at our warehouse, and 【3】you're welcome to pick it up yourself on Thursday afternoon. 【4】If you choose that option, we'll refund the forty-dollar delivery fee. 【5】Please call me back by Wednesday to let me know what you'd like to do.",
      "bodyJp": "もしもし、Quinnさん。Jordan Office Supply の Marcus です。シュレッダーの件でいただいたお電話への折り返しです。【1】来週火曜ではなく今週金曜に配達できないかとのお尋ねでした。【2】あいにく、金曜は配送トラックの予定がすべて埋まっております。ただ、シュレッダーはすでに当社の倉庫にございますので、【3】木曜の午後にご自身で引き取りに来ていただくことはできます。【4】そちらを選ばれる場合は、40ドルの配送料をお返しします。【5】どうされたいか、水曜までに折り返しお電話でお知らせください。",
      "gloss": [
        {
          "w": "return one's call",
          "m": "~に折り返し電話する"
        },
        {
          "w": "paper shredder",
          "m": "シュレッダー"
        },
        {
          "w": "deliver",
          "m": "~を配達する"
        },
        {
          "w": "instead of ~",
          "m": "~の代わりに"
        },
        {
          "w": "fully booked",
          "m": "予定が全部埋まった"
        },
        {
          "w": "warehouse",
          "m": "倉庫"
        },
        {
          "w": "be welcome to do",
          "m": "自由に~してよい"
        },
        {
          "w": "pick up",
          "m": "~を引き取る、受け取る"
        },
        {
          "w": "option",
          "m": "選択肢"
        },
        {
          "w": "refund",
          "m": "~を払い戻す",
          "star": "★名詞も同じ形。設問の A refund of a fee は名詞の用法"
        },
        {
          "w": "delivery fee",
          "m": "配送料"
        },
        {
          "w": "call ~ back",
          "m": "~に折り返し電話する"
        },
        {
          "w": "accessory",
          "m": "付属品"
        },
        {
          "w": "warranty",
          "m": "保証(期間)"
        }
      ],
      "questions": [
        {
          "no": 74,
          "questionJp": "聞き手は店に何をするよう頼んだか。",
          "correct": "【1】で You asked whether we could deliver it this Friday instead of next Tuesday と、聞き手の依頼を確認している。来週火曜の予定だった配達を今週金曜にしてほしいということなので、Deliver an item earlier と言い換えている。よって、(D)が正解。instead of ~「~の代わりに」 return one's call「~に折り返し電話する」",
          "choices": [
            {
              "label": "A",
              "jp": "品物の色を変える",
              "why": "色についての言及はない。"
            },
            {
              "label": "B",
              "jp": "注文を取り消す",
              "why": "取り消しの話は出てこない。聞き手が求めたのは配達日の変更。"
            },
            {
              "label": "C",
              "jp": "値段を下げる",
              "why": "【4】の配送料の返金は話し手からの申し出で、聞き手が値下げを頼んだわけではない。"
            },
            {
              "label": "D",
              "jp": "品物を早く配達する"
            }
          ]
        },
        {
          "no": 75,
          "questionJp": "話し手によると、聞き手は木曜に何ができるか。",
          "correct": "【3】で you're welcome to pick it up yourself on Thursday afternoon と述べている。it は聞き手が注文したシュレッダーを指すので、これを Pick up her order と言い換えている。よって、(C)が正解。pick up「~を引き取る」 warehouse「倉庫」",
          "choices": [
            {
              "label": "A",
              "jp": "機械を設置する",
              "why": "シュレッダーから設置作業を連想しないよう注意。設置の話はない。"
            },
            {
              "label": "B",
              "jp": "ショールームを訪れる",
              "why": "品物があるのは倉庫で、ショールームは話題にされていない。"
            },
            {
              "label": "C",
              "jp": "注文品を引き取る"
            },
            {
              "label": "D",
              "jp": "技術者と会う",
              "why": "技術者についての言及はない。"
            }
          ]
        },
        {
          "no": 76,
          "questionJp": "話し手は何を申し出ているか。",
          "correct": "【4】で、自分で引き取りに来るなら we'll refund the forty-dollar delivery fee と述べている。40ドルの配送料を返すことを、A refund of a fee と一般化している。よって、(C)が正解。refund「~を払い戻す」 delivery fee「配送料」",
          "choices": [
            {
              "label": "A",
              "jp": "無料の付属品",
              "why": "付属品についての言及はない。"
            },
            {
              "label": "B",
              "jp": "保証期間の延長",
              "why": "保証は話題にされていない。"
            },
            {
              "label": "C",
              "jp": "料金の払い戻し"
            },
            {
              "label": "D",
              "jp": "より早い配達",
              "why": "【2】で金曜はトラックが埋まっていると、早い配達は断っている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-77-79",
      "bodyEn": "Do you get home from work too tired to cook? Try Kitchen Table Meals. 【1】Every week, we deliver fresh ingredients and simple recipes right to your door. Most of our meals take about twenty minutes to prepare. 【2】Some meal-kit companies ask you to sign up for a full year. 【3】But we know that plans can change. 【4】That's why you can pause or cancel your order at any time on our Web site. 【5】And if you join before the end of the month, your first box will be half price.",
      "bodyJp": "仕事から帰ると、疲れて料理する気になれないことはありませんか。Kitchen Table Meals をお試しください。【1】毎週、新鮮な食材と簡単なレシピをご自宅の玄関先までお届けします。ほとんどのメニューは20分ほどで作れます。【2】料理キットの会社の中には、1年間の契約を求めるところもあります。【3】でも、私たちは予定が変わることもあると分かっています。【4】だからこそ、当社のウェブサイトでいつでも注文を休止または解約できるのです。【5】さらに、今月末までにご入会いただくと、最初の1箱が半額になります。",
      "gloss": [
        {
          "w": "too ~ to do",
          "m": "~すぎて…できない"
        },
        {
          "w": "ingredient",
          "m": "材料、食材"
        },
        {
          "w": "recipe",
          "m": "レシピ、調理法"
        },
        {
          "w": "right to your door",
          "m": "玄関先まで"
        },
        {
          "w": "prepare",
          "m": "(料理を)作る"
        },
        {
          "w": "meal kit",
          "m": "料理キット"
        },
        {
          "w": "sign up for ~",
          "m": "~に申し込む、契約する"
        },
        {
          "w": "full year",
          "m": "丸1年"
        },
        {
          "w": "plan",
          "m": "予定"
        },
        {
          "w": "that's why ~",
          "m": "だから~なのだ"
        },
        {
          "w": "pause",
          "m": "~を一時停止する"
        },
        {
          "w": "cancel",
          "m": "~を解約する、取り消す"
        },
        {
          "w": "join",
          "m": "入会する"
        },
        {
          "w": "half price",
          "m": "半額"
        },
        {
          "w": "flexible",
          "m": "柔軟な、融通の利く"
        }
      ],
      "questions": [
        {
          "no": 77,
          "questionJp": "何が宣伝されているか。",
          "correct": "【1】で we deliver fresh ingredients and simple recipes right to your door と述べ、新鮮な食材とレシピを毎週自宅まで届けるサービスだと分かる。【2】でも同業者を meal-kit companies と呼んでいる。これを A meal delivery service と言い換えている。よって、(B)が正解。ingredient「材料、食材」 meal kit「料理キット」",
          "choices": [
            {
              "label": "A",
              "jp": "食料品店",
              "why": "ingredients から連想しないよう注意。店で売るのではなく自宅に届けている。"
            },
            {
              "label": "B",
              "jp": "食事の宅配サービス"
            },
            {
              "label": "C",
              "jp": "料理教室",
              "why": "recipes から連想させる選択肢。教室や講座の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "レストラン",
              "why": "届けるのは調理済みの料理ではなく食材で、自分で作る。"
            }
          ]
        },
        {
          "no": 78,
          "questionJp": "話し手はなぜ \"we know that plans can change\" と言っているか。",
          "correct": "【3】の直前、【2】で、1年間の契約を求める料理キット会社もあると、利用者にとっての不便を挙げている。それを But で受けて予定は変わるものだと述べ、続く【4】で you can pause or cancel your order at any time と自社の仕組みを紹介している。つまり【3】は縛りのない契約を説明するための前置きであり、To introduce a flexible policy と言い換えている。よって、(D)が正解。pause「~を一時停止する」 sign up for ~「~に申し込む、契約する」",
          "choices": [
            {
              "label": "A",
              "jp": "配達の遅れをわびるため",
              "why": "配達の遅れは話題にされていない。予定の変化を遅延と取り違えないよう注意。"
            },
            {
              "label": "B",
              "jp": "価格の変更を説明するため",
              "why": "値段が変わるとは言っていない。【5】の半額は新規入会の特典。"
            },
            {
              "label": "C",
              "jp": "早めの注文をうながすため",
              "why": "【5】の月末までの入会と混同しないよう注意。【3】は【4】の休止・解約の自由につながる発言。"
            },
            {
              "label": "D",
              "jp": "柔軟な方針を紹介するため"
            }
          ]
        },
        {
          "no": 79,
          "questionJp": "話し手によると、新規の顧客は今月何を受け取るか。",
          "correct": "【5】で if you join before the end of the month, your first box will be half price と述べている。最初の1箱が半額になることを、A discount on their first order と言い換えている。よって、(D)が正解。half price「半額」 join「入会する」",
          "choices": [
            {
              "label": "A",
              "jp": "追加のレシピ",
              "why": "レシピは【1】の毎週届く中身で、特典として追加されるわけではない。"
            },
            {
              "label": "B",
              "jp": "無料の料理本",
              "why": "料理本は話題にされていない。"
            },
            {
              "label": "C",
              "jp": "台所用品のセット",
              "why": "道具についての言及はない。"
            },
            {
              "label": "D",
              "jp": "最初の注文の割引"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-80-82",
      "bodyEn": "Let's start with an update on 【1】our tenant app. This year, we asked tenants to report repair problems through the app instead of calling our office. So far, more than two hundred tenants have used it. 【2】However, many of them are uploading photos that are too blurry to show the problem. 【3】I spent all of yesterday afternoon calling people. 【4】So I've written a short guide on how to take clear photos with a phone. 【5】I'd like each of you to e-mail it to the tenants in your buildings by the end of the week.",
      "bodyJp": "まず、【1】入居者用アプリの近況報告から始めましょう。今年は、入居者に修理が必要な不具合を、事務所への電話ではなくアプリで報告してもらうようにしました。これまでに200人を超える入居者が利用しています。【2】ところが、その多くが、ぼやけすぎて不具合が分からない写真をアップロードしています。【3】私は昨日の午後をまるごと使って、あちこちに電話をかけていました。【4】そこで、携帯電話できれいな写真を撮る方法をまとめた短い手引きを作りました。【5】皆さん一人一人に、今週末までに担当の建物の入居者へそれをメールで送ってほしいと思います。",
      "gloss": [
        {
          "w": "update",
          "m": "最新情報、近況報告"
        },
        {
          "w": "tenant",
          "m": "入居者、借り手"
        },
        {
          "w": "report",
          "m": "~を報告する"
        },
        {
          "w": "repair",
          "m": "修理"
        },
        {
          "w": "so far",
          "m": "これまでに"
        },
        {
          "w": "upload",
          "m": "~をアップロードする"
        },
        {
          "w": "blurry",
          "m": "ぼやけた"
        },
        {
          "w": "spend ~ doing",
          "m": "…して~(時間)を過ごす"
        },
        {
          "w": "guide",
          "m": "手引き、案内"
        },
        {
          "w": "e-mail",
          "m": "~をメールで送る",
          "star": "★動詞として使われている。e-mail it to ~ で「それを~にメールで送る」"
        },
        {
          "w": "by the end of the week",
          "m": "今週末までに"
        },
        {
          "w": "property manager",
          "m": "不動産管理者"
        },
        {
          "w": "bank teller",
          "m": "銀行の窓口係"
        },
        {
          "w": "stress",
          "m": "~を強調する"
        }
      ],
      "questions": [
        {
          "no": 80,
          "questionJp": "聞き手は誰だと考えられるか。",
          "correct": "【1】で our tenant app と入居者 (tenants) 用のアプリに触れ、【5】で聞き手それぞれに the tenants in your buildings、つまり担当する建物の入居者に連絡するよう頼んでいる。建物ごとに入居者を受け持っているので、聞き手は不動産を管理する人たちだと判断できる。よって、(B)が正解。tenant「入居者」 property manager「不動産管理者」",
          "choices": [
            {
              "label": "A",
              "jp": "銀行の窓口係",
              "why": "銀行に関する語は出てこない。"
            },
            {
              "label": "B",
              "jp": "不動産管理者"
            },
            {
              "label": "C",
              "jp": "ソフトウェア開発者",
              "why": "app から連想させる選択肢。聞き手はアプリを作る側ではなく、入居者に使ってもらう側。"
            },
            {
              "label": "D",
              "jp": "写真家",
              "why": "【2】【4】の photos から連想しないよう注意。写真を撮るのは入居者。"
            }
          ]
        },
        {
          "no": 81,
          "questionJp": "話し手はなぜ \"I spent all of yesterday afternoon calling people\" と言っているか。",
          "correct": "【3】の直前、【2】で However に続けて、多くの入居者がぼやけて不具合の分からない写真を上げていると問題を述べている。その対応のために午後をまるごと電話に費やしたと言うことで、この問題が手間のかかる深刻なものだと伝えている。続く【4】で So と手引きを作った対策を示していることからも、To stress that a problem is serious と判断できる。よって、(B)が正解。blurry「ぼやけた」 stress「~を強調する」",
          "choices": [
            {
              "label": "A",
              "jp": "報告の遅れをわびるため",
              "why": "遅れについての言及はない。【1】の update は近況報告で、遅れたとは言っていない。"
            },
            {
              "label": "B",
              "jp": "問題が深刻であることを強調するため"
            },
            {
              "label": "C",
              "jp": "新しい顧客を発表するため",
              "why": "calling から連想しないよう注意。電話の相手はすでにアプリを使っている入居者。"
            },
            {
              "label": "D",
              "jp": "チームの一員をほめるため",
              "why": "電話をかけたのは話し手自身で、同僚の働きには触れていない。"
            }
          ]
        },
        {
          "no": 82,
          "questionJp": "話し手は聞き手に何をするよう頼んでいるか。",
          "correct": "【5】で I'd like each of you to e-mail it to the tenants in your buildings と頼んでいる。it は【4】の a short guide on how to take clear photos を指すので、これを Send a guide to tenants と言い換えている。よって、(A)が正解。guide「手引き」 by the end of the week「今週末までに」",
          "choices": [
            {
              "label": "A",
              "jp": "入居者に手引きを送る"
            },
            {
              "label": "B",
              "jp": "入居者の名簿を更新する",
              "why": "tenants の語を使った選択肢。名簿についての言及はない。"
            },
            {
              "label": "C",
              "jp": "新しいソフトウェアを試す",
              "why": "app から連想しないよう注意。試験の依頼はない。"
            },
            {
              "label": "D",
              "jp": "アパートを訪問する",
              "why": "修理の話から連想させる選択肢。頼んでいるのはメールでの送付。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-83-85",
      "bodyEn": "【1】Attention, all tenants and staff. 【2】This is the building management office. 【3】On Saturday, May sixteenth, plumbers will replace the old water pipes on the fourth floor. Water will be shut off on that floor from eight A.M. to four P.M. The restrooms and kitchen on the fourth floor won't be available during that time. 【4】If you're working that day, please use the restrooms on the third floor. 【5】Also, if you need water for any equipment on Saturday, please contact our office so we can make other arrangements. Thank you.",
      "bodyJp": "【1】テナントならびに従業員の皆さまにお知らせします。【2】こちらはビル管理事務所です。【3】5月16日の土曜日に、配管工が4階の古い水道管を交換します。その階は午前8時から午後4時まで断水します。その間、4階のトイレと給湯室はご利用いただけません。【4】当日出勤される方は、3階のトイレをお使いください。【5】また、土曜日に何らかの機器で水が必要な方は、別の手配ができるよう当事務所までご連絡ください。よろしくお願いいたします。",
      "gloss": [
        {
          "w": "attention",
          "m": "(放送の冒頭で)お知らせします"
        },
        {
          "w": "tenant",
          "m": "テナント、入居者"
        },
        {
          "w": "building management office",
          "m": "ビル管理事務所"
        },
        {
          "w": "plumber",
          "m": "配管工"
        },
        {
          "w": "replace",
          "m": "~を交換する"
        },
        {
          "w": "water pipe",
          "m": "水道管"
        },
        {
          "w": "shut off",
          "m": "(水・電気などを)止める"
        },
        {
          "w": "restroom",
          "m": "トイレ、化粧室"
        },
        {
          "w": "available",
          "m": "利用できる"
        },
        {
          "w": "equipment",
          "m": "機器、設備"
        },
        {
          "w": "make arrangements",
          "m": "手配する"
        },
        {
          "w": "plumbing work",
          "m": "配管工事",
          "star": "★plumber「配管工」と同じ語源。設問では作業を一般化した言い方になっている"
        },
        {
          "w": "fill out",
          "m": "(用紙に)記入する"
        }
      ],
      "questions": [
        {
          "no": 83,
          "questionJp": "このお知らせはどこで流されていると考えられるか。",
          "correct": "【1】で tenants and staff に呼びかけ、【2】で This is the building management office と名乗っている。テナントと従業員がいて、【4】で土曜に出勤する人への案内もしているので、オフィスビルの館内放送だと判断できる。よって、(D)が正解。tenant「テナント、入居者」 building management office「ビル管理事務所」",
          "choices": [
            {
              "label": "A",
              "jp": "病院で",
              "why": "患者や診療に関する語は出てこない。"
            },
            {
              "label": "B",
              "jp": "駅で",
              "why": "列車や乗客についての言及はない。"
            },
            {
              "label": "C",
              "jp": "空港で",
              "why": "便や搭乗についての言及はない。"
            },
            {
              "label": "D",
              "jp": "オフィスビルで"
            }
          ]
        },
        {
          "no": 84,
          "questionJp": "話し手によると、土曜日に何が行われるか。",
          "correct": "【3】で plumbers will replace the old water pipes on the fourth floor と述べている。配管工が古い水道管を交換することを、Some plumbing work will be done と一般化している。よって、(A)が正解。plumber「配管工」 replace「~を交換する」",
          "choices": [
            {
              "label": "A",
              "jp": "配管工事が行われる。"
            },
            {
              "label": "B",
              "jp": "大量の配達品が届く。",
              "why": "配達についての言及はない。"
            },
            {
              "label": "C",
              "jp": "新しいトイレができる。",
              "why": "【4】の3階のトイレは今あるもので、新しく開くわけではない。restrooms の語に惑わされないよう注意。"
            },
            {
              "label": "D",
              "jp": "建物が閉鎖される。",
              "why": "断水するのは4階だけで、【4】では当日出勤する人への案内もしている。"
            }
          ]
        },
        {
          "no": 85,
          "questionJp": "機器に水が必要な場合、聞き手はどうすべきか。",
          "correct": "【5】で if you need water for any equipment on Saturday, please contact our office と述べている。our office は話し手のビル管理事務所なので、Contact an office が合う。よって、(A)が正解。equipment「機器、設備」 make arrangements「手配する」",
          "choices": [
            {
              "label": "A",
              "jp": "事務所に連絡する"
            },
            {
              "label": "B",
              "jp": "午前8時前に来る",
              "why": "8時は断水が始まる時刻で、早く来るよう求めてはいない。"
            },
            {
              "label": "C",
              "jp": "用紙に記入する",
              "why": "書類についての言及はない。"
            },
            {
              "label": "D",
              "jp": "別の階へ行く",
              "why": "【4】の3階のトイレを使う案内と混同しないよう注意。機器の水の話ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-86-88",
      "bodyEn": "Good evening, everyone. 【1】We're here tonight to celebrate Ms. Price, who is retiring after thirty-one years at the Midland Daily News. She started as a press operator and later became manager of our printing department. Under her leadership, the paper was never late to the newsstands, even during the worst winter storms. 【2】Ms. Price is also the reason we have our apprentice program, which has trained more than eighty young workers. 【3】In her retirement, she's planning to teach design classes at the local community college. 【4】Now, please raise your glasses to Ms. Price.",
      "bodyJp": "皆さん、こんばんは。【1】今夜は、Midland Daily News で31年間勤め上げて退職される Priceさんをお祝いするために集まりました。Priceさんは印刷機のオペレーターとして働き始め、のちに当社の印刷部門の部長になりました。彼女の指揮のもと、ひどい冬の嵐の時でさえ、新聞が売店に遅れて届いたことは一度もありません。【2】また、当社に見習い制度があるのも Priceさんのおかげで、この制度はこれまでに80人を超える若い作業員を育ててきました。【3】退職後は、地元のコミュニティカレッジでデザインの授業を教える予定だそうです。【4】それでは、Priceさんに乾杯しましょう。",
      "gloss": [
        {
          "w": "celebrate",
          "m": "~を祝う"
        },
        {
          "w": "retire",
          "m": "退職する"
        },
        {
          "w": "press operator",
          "m": "印刷機のオペレーター"
        },
        {
          "w": "printing department",
          "m": "印刷部門"
        },
        {
          "w": "under one's leadership",
          "m": "~の指揮のもとで"
        },
        {
          "w": "newsstand",
          "m": "新聞売店"
        },
        {
          "w": "be the reason ~",
          "m": "~なのは…のおかげだ"
        },
        {
          "w": "apprentice program",
          "m": "見習い制度",
          "star": "★apprentice は「見習い」。設問では training program と一般化されている"
        },
        {
          "w": "train",
          "m": "~を育成する"
        },
        {
          "w": "retirement",
          "m": "退職(後の生活)"
        },
        {
          "w": "community college",
          "m": "(地域の)短期大学"
        },
        {
          "w": "raise one's glass to ~",
          "m": "~に乾杯する"
        },
        {
          "w": "honor",
          "m": "~をたたえる"
        }
      ],
      "questions": [
        {
          "no": 86,
          "questionJp": "このスピーチの目的は何か。",
          "correct": "【1】で We're here tonight to celebrate Ms. Price, who is retiring と、退職する Priceさんを祝う会だと述べ、経歴と功績を紹介したあと【4】で乾杯をうながしている。退職する社員をたたえるスピーチなので、To honor a retiring employee が合う。よって、(A)が正解。retire「退職する」 honor「~をたたえる」",
          "choices": [
            {
              "label": "A",
              "jp": "退職する社員をたたえるため"
            },
            {
              "label": "B",
              "jp": "新しい編集者を紹介するため",
              "why": "Priceさんは印刷部門の部長で、編集者の紹介ではない。"
            },
            {
              "label": "C",
              "jp": "新しい新聞を発表するため",
              "why": "Midland Daily News は前からある新聞で、創刊の話ではない。"
            },
            {
              "label": "D",
              "jp": "文章の賞を授与するため",
              "why": "授賞についての言及はない。新聞から連想しないよう注意。"
            }
          ]
        },
        {
          "no": 87,
          "questionJp": "話し手によると、Priceさんは何を始めたか。",
          "correct": "【2】で Ms. Price is also the reason we have our apprentice program と述べ、その制度が80人を超える若い作業員を育ててきたと続けている。見習い制度があるのは Priceさんのおかげ、つまり彼女が始めたということで、これを A training program と一般化している。よって、(D)が正解。apprentice「見習い」 train「~を育成する」",
          "choices": [
            {
              "label": "A",
              "jp": "安全委員会",
              "why": "委員会についての言及はない。"
            },
            {
              "label": "B",
              "jp": "配達ルート",
              "why": "新聞が売店に遅れなかったという話から連想しないよう注意。ルートを作ったとは言っていない。"
            },
            {
              "label": "C",
              "jp": "ニュースのウェブサイト",
              "why": "ウェブサイトは話題にされていない。"
            },
            {
              "label": "D",
              "jp": "研修制度"
            }
          ]
        },
        {
          "no": 88,
          "questionJp": "Priceさんは退職後に何をする予定か。",
          "correct": "【3】で she's planning to teach design classes at the local community college と述べている。コミュニティカレッジでデザインの授業を教えることを、Teach some classes と一般化している。よって、(A)が正解。retirement「退職(後の生活)」 community college「(地域の)短期大学」",
          "choices": [
            {
              "label": "A",
              "jp": "授業を教える"
            },
            {
              "label": "B",
              "jp": "事業を始める",
              "why": "起業についての言及はない。"
            },
            {
              "label": "C",
              "jp": "海外を旅行する",
              "why": "旅行は話題にされていない。"
            },
            {
              "label": "D",
              "jp": "本を書く",
              "why": "新聞社という場から連想させる選択肢。執筆の予定は述べていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-89-91",
      "bodyEn": "Are dirty windows making your office look tired? Call Metro Window Cleaning. 【1】Our teams work in the evenings and on weekends, so they'll never get in the way of your business day. We clean buildings of every size, from small shops to twenty-story towers. 【2】Every customer gets a free price estimate within two days of calling. 【3】And if you're not happy with the results, we'll come back and clean again at no cost. 【4】Sign up for monthly service this spring, and your first visit is free.",
      "bodyJp": "窓の汚れのせいで、オフィスがくたびれて見えていませんか。Metro Window Cleaning にお電話ください。【1】当社のチームは夜間と週末に作業しますので、皆さまの営業日の妨げになることは決してありません。小さなお店から20階建てのビルまで、あらゆる大きさの建物を清掃します。【2】お電話いただいてから2日以内に、すべてのお客さまに無料でお見積もりをお出しします。【3】さらに、仕上がりにご満足いただけない場合は、無料で再度清掃にうかがいます。【4】この春に月1回のサービスにお申し込みいただくと、初回の作業が無料になります。",
      "gloss": [
        {
          "w": "look tired",
          "m": "くたびれて見える"
        },
        {
          "w": "get in the way of ~",
          "m": "~の邪魔になる"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "twenty-story",
          "m": "20階建ての"
        },
        {
          "w": "price estimate",
          "m": "見積もり"
        },
        {
          "w": "within two days of ~",
          "m": "~から2日以内に"
        },
        {
          "w": "result",
          "m": "仕上がり、結果"
        },
        {
          "w": "at no cost",
          "m": "無料で"
        },
        {
          "w": "sign up for ~",
          "m": "~に申し込む"
        },
        {
          "w": "monthly",
          "m": "月1回の"
        },
        {
          "w": "quote",
          "m": "見積もり(額)",
          "star": "★estimate と同じ意味で、設問での言い換えに使われる"
        },
        {
          "w": "inspection",
          "m": "点検"
        }
      ],
      "questions": [
        {
          "no": 89,
          "questionJp": "話し手によると、清掃チームはいつ作業するか。",
          "correct": "【1】で Our teams work in the evenings and on weekends, so they'll never get in the way of your business day と述べている。夜間と週末、つまり客の営業日の邪魔にならない時間帯を、Outside business hours とまとめている。よって、(B)が正解。get in the way of ~「~の邪魔になる」 business day「営業日」",
          "choices": [
            {
              "label": "A",
              "jp": "昼休みの時間に",
              "why": "昼休みについての言及はない。"
            },
            {
              "label": "B",
              "jp": "営業時間外に"
            },
            {
              "label": "C",
              "jp": "朝早くに",
              "why": "作業するのは夜間で、早朝とは言っていない。"
            },
            {
              "label": "D",
              "jp": "平日だけ",
              "why": "【1】で週末も作業すると述べているので、内容と合わない。"
            }
          ]
        },
        {
          "no": 90,
          "questionJp": "顧客は電話してから2日以内に何を受け取るか。",
          "correct": "【2】で Every customer gets a free price estimate within two days of calling と述べている。無料の価格の見積もりを、A free quote と言い換えている。よって、(B)が正解。estimate「見積もり」 quote「見積もり(額)」",
          "choices": [
            {
              "label": "A",
              "jp": "清掃の予定表",
              "why": "予定表は話題にされていない。"
            },
            {
              "label": "B",
              "jp": "無料の見積もり"
            },
            {
              "label": "C",
              "jp": "サービスの契約書",
              "why": "契約書を送るとは言っていない。【4】の申し込みと混同しないよう注意。"
            },
            {
              "label": "D",
              "jp": "製品の見本",
              "why": "見本についての言及はない。"
            }
          ]
        },
        {
          "no": 91,
          "questionJp": "月1回のサービスに申し込んだ顧客には何が提供されるか。",
          "correct": "【4】で Sign up for monthly service this spring, and your first visit is free と述べている。初回の作業が無料になることを、そのまま A free first visit と表している。よって、(C)が正解。sign up for ~「~に申し込む」 monthly「月1回の」",
          "choices": [
            {
              "label": "A",
              "jp": "無料の週末作業",
              "why": "週末の作業は【1】の通常の作業時間の話で、無料になるとは言っていない。"
            },
            {
              "label": "B",
              "jp": "窓の修理の割引",
              "why": "この会社は清掃をする会社で、修理は話題にされていない。"
            },
            {
              "label": "C",
              "jp": "初回の無料訪問"
            },
            {
              "label": "D",
              "jp": "無料の建物点検",
              "why": "点検についての言及はない。【3】の無料のやり直しと混同しないよう注意。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-92-94",
      "bodyEn": "Hi, Mr. Reyes. 【1】This is Helen Shaw from the human resources department at Lakeview Marketing. The hiring team enjoyed meeting you on Tuesday, and 【2】we'd like to invite you back for a second interview with our regional director. She'll be in our office next Wednesday and Thursday. 【3】When you come, please bring a copy of the sales presentation you mentioned in your interview. The director would like to see it. 【4】Could you call me back and let me know which day works better for you?",
      "bodyJp": "こんにちは、Reyesさん。【1】Lakeview Marketing 人事部の Helen Shaw です。火曜日は採用チーム一同、お会いできてうれしく思いました。【2】つきましては、当社の地域統括部長との二次面接に、もう一度お越しいただきたいと考えています。部長は来週の水曜日と木曜日に当社のオフィスにおります。【3】お越しの際は、面接でお話しされていた営業のプレゼン資料を1部お持ちください。部長がそれを見たいそうです。【4】折り返しお電話をいただき、どちらの日がご都合がよいかお知らせいただけますか。",
      "gloss": [
        {
          "w": "human resources department",
          "m": "人事部"
        },
        {
          "w": "hiring team",
          "m": "採用チーム"
        },
        {
          "w": "invite ~ back",
          "m": "~に再び来てもらう"
        },
        {
          "w": "second interview",
          "m": "二次面接"
        },
        {
          "w": "regional director",
          "m": "地域統括部長"
        },
        {
          "w": "a copy of ~",
          "m": "~の1部"
        },
        {
          "w": "sales presentation",
          "m": "営業用のプレゼン資料"
        },
        {
          "w": "mention",
          "m": "~に触れる、~を話に出す"
        },
        {
          "w": "work for ~",
          "m": "~にとって都合がよい",
          "star": "★which day works better for you は日程を聞くときの決まった言い方"
        },
        {
          "w": "reference letter",
          "m": "推薦状"
        },
        {
          "w": "job offer",
          "m": "採用通知、内定"
        },
        {
          "w": "identification card",
          "m": "身分証明書"
        },
        {
          "w": "applicant",
          "m": "応募者"
        }
      ],
      "questions": [
        {
          "no": 92,
          "questionJp": "話し手は誰だと考えられるか。",
          "correct": "【1】で This is Helen Shaw from the human resources department at Lakeview Marketing と名乗っている。人事部の者だと述べているので、A human resources worker が合う。【2】で二次面接に招いていることとも合う。よって、(B)が正解。human resources department「人事部」 hiring「採用」",
          "choices": [
            {
              "label": "A",
              "jp": "営業担当者",
              "why": "【3】の sales presentation から連想しないよう注意。営業の資料を作ったのは聞き手。"
            },
            {
              "label": "B",
              "jp": "人事部の職員"
            },
            {
              "label": "C",
              "jp": "地域統括部長",
              "why": "【2】の二次面接の相手で、話し手ではない。"
            },
            {
              "label": "D",
              "jp": "求職者",
              "why": "面接を受けているのは聞き手の Reyesさん。"
            }
          ]
        },
        {
          "no": 93,
          "questionJp": "聞き手は何を持ってくるよう頼まれているか。",
          "correct": "【3】で please bring a copy of the sales presentation you mentioned in your interview と頼んでいる。聞き手が面接で話した自分の営業のプレゼン資料を、A sample of his work と一般化している。よって、(A)が正解。a copy of ~「~の1部」 mention「~を話に出す」",
          "choices": [
            {
              "label": "A",
              "jp": "彼の仕事の見本"
            },
            {
              "label": "B",
              "jp": "推薦状",
              "why": "推薦状についての言及はない。"
            },
            {
              "label": "C",
              "jp": "署名済みの契約書",
              "why": "まだ二次面接の段階で、契約は話題にされていない。"
            },
            {
              "label": "D",
              "jp": "身分証明書",
              "why": "身分証は求められていない。"
            }
          ]
        },
        {
          "no": 94,
          "questionJp": "聞き手はなぜ話し手に電話すべきか。",
          "correct": "【2】の二次面接について部長は来週の水曜と木曜にいると伝えたうえで、【4】で let me know which day works better for you と、都合のよい日を知らせるよう求めている。面接の日を水曜か木曜から選ぶことなので、To choose an interview day が合う。よって、(C)が正解。work for ~「~にとって都合がよい」 second interview「二次面接」",
          "choices": [
            {
              "label": "A",
              "jp": "採用の申し出を受けるため",
              "why": "【2】のとおりまだ二次面接の段階で、内定は出ていない。"
            },
            {
              "label": "B",
              "jp": "給与について尋ねるため",
              "why": "給与は話題にされていない。"
            },
            {
              "label": "C",
              "jp": "面接の日を選ぶため"
            },
            {
              "label": "D",
              "jp": "道順を聞くため",
              "why": "道順についての言及はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-95-97",
      "bodyEn": "Next, 【1】an update on the orientation for our new sales staff. 【2】Thirty-two people will be starting with us on March third. I've reserved a conference room on the third floor for the first week of training. 【3】The room with sixty seats was already booked, so 【4】I took the one with forty seats. Now, every new employee will need a building pass on the first day. 【5】Mr. Nolan, could you check with the security office to make sure the passes will be ready by then?",
      "bodyJp": "次に、【1】新しい営業部員のオリエンテーションについての報告です。【2】3月3日に32人が入社します。研修の最初の1週間用に、3階の会議室を予約しました。【3】60席の部屋はすでに予約が入っていたので、【4】40席の部屋を取りました。さて、新入社員は全員、初日に入館証が必要になります。【5】Nolanさん、それまでに入館証が用意できるよう、警備室に確認してもらえますか。",
      "gloss": [
        {
          "w": "orientation",
          "m": "(新入社員向けの)説明会、研修"
        },
        {
          "w": "sales staff",
          "m": "営業部員"
        },
        {
          "w": "start with ~",
          "m": "~で働き始める、~に入社する"
        },
        {
          "w": "reserve",
          "m": "~を予約する"
        },
        {
          "w": "conference room",
          "m": "会議室"
        },
        {
          "w": "training",
          "m": "研修"
        },
        {
          "w": "booked",
          "m": "予約済みの"
        },
        {
          "w": "seat",
          "m": "座席"
        },
        {
          "w": "building pass",
          "m": "入館証"
        },
        {
          "w": "check with ~",
          "m": "~に確認する、問い合わせる"
        },
        {
          "w": "security office",
          "m": "警備室"
        },
        {
          "w": "make sure",
          "m": "確かめる、確実にする"
        },
        {
          "w": "anniversary",
          "m": "記念日"
        },
        {
          "w": "relocation",
          "m": "移転"
        }
      ],
      "questions": [
        {
          "no": 95,
          "questionJp": "話し手は主に何について話しているか。",
          "correct": "【1】で an update on the orientation for our new sales staff と話題を示し、【2】で32人が入社すると述べたあと、研修用の会議室と入館証の準備について話している。新しく入る営業部員の研修が話の中心なので、Training for new employees と言い換えている。よって、(D)が正解。orientation「(新入社員向けの)研修」 sales staff「営業部員」",
          "choices": [
            {
              "label": "A",
              "jp": "会社の記念日",
              "why": "記念日についての言及はない。"
            },
            {
              "label": "B",
              "jp": "営業会議",
              "why": "sales staff から連想しないよう注意。会議ではなく新人の研修の話。"
            },
            {
              "label": "C",
              "jp": "事務所の移転",
              "why": "会議室の予約から連想させる選択肢。移転は話題にされていない。"
            },
            {
              "label": "D",
              "jp": "新入社員の研修"
            }
          ]
        },
        {
          "no": 96,
          "questionJp": "図を見よ。話し手はどの部屋を予約したか。",
          "correct": "【3】で60席の部屋はすでに予約済みだったと述べ、【4】で I took the one with forty seats と言っている。図を見ると、40席の部屋は Oak Room である。話し手は部屋の名前を言わないので、席数から図で部屋名を読み取る。よって、(A)が正解。booked「予約済みの」 seat「座席」",
          "choices": [
            {
              "label": "A",
              "jp": "オーク・ルーム"
            },
            {
              "label": "B",
              "jp": "パイン・ルーム",
              "why": "図で16席の部屋。【2】の32人が入らない。"
            },
            {
              "label": "C",
              "jp": "メープル・ルーム",
              "why": "図で25席の部屋。32人には足りない。"
            },
            {
              "label": "D",
              "jp": "シーダー・ルーム",
              "why": "図で60席の部屋。【3】で予約が入っていたと述べた部屋で、取れなかった。"
            }
          ]
        },
        {
          "no": 97,
          "questionJp": "Nolanさんは何をするよう頼まれているか。",
          "correct": "【5】で Mr. Nolan, could you check with the security office と、入館証が初日までに用意できるか警備室に確認するよう頼んでいる。警備室という別の部署に問い合わせることを、Contact another department と一般化している。よって、(B)が正解。check with ~「~に確認する」 security office「警備室」",
          "choices": [
            {
              "label": "A",
              "jp": "講師を増やす",
              "why": "講師の採用は話題にされていない。"
            },
            {
              "label": "B",
              "jp": "別の部署に連絡する"
            },
            {
              "label": "C",
              "jp": "入館証をデザインする",
              "why": "building pass から連想しないよう注意。頼まれたのは準備ができているかの確認。"
            },
            {
              "label": "D",
              "jp": "2つ目の部屋を予約する",
              "why": "会議室の予約は話し手が済ませており、もう1部屋の話は出ていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p4-98-100",
      "bodyEn": "【1】Welcome to Juniper Juice Company. I'm Carlos, and 【2】I'll be showing you around our plant. Before we begin, please leave your bags in the lockers here in the visitor center. As you can see on your schedule, we'll make four stops this morning. 【3】At our ten-twenty stop, you'll need to wear safety glasses, which I'll hand out when we get there. 【4】Unfortunately, our quality lab is being renovated this week. 【5】So instead, one of our scientists will meet us in the gift shop to answer questions.",
      "bodyJp": "【1】Juniper Juice Company へようこそ。私は Carlos です。【2】これから当社の工場をご案内します。始める前に、お荷物はこちらのビジターセンターのロッカーに預けてください。予定表にあるとおり、今朝は4か所に立ち寄ります。【3】10時20分の立ち寄り先では保護めがねを着けていただく必要があり、そこに着いたら私がお配りします。【4】あいにく、品質検査室は今週改装中です。【5】そこで代わりに、当社の科学者の一人がギフトショップで私たちを迎え、ご質問にお答えします。",
      "gloss": [
        {
          "w": "show ~ around",
          "m": "~を案内して回る"
        },
        {
          "w": "plant",
          "m": "工場"
        },
        {
          "w": "locker",
          "m": "ロッカー"
        },
        {
          "w": "visitor center",
          "m": "来客用の案内所"
        },
        {
          "w": "make a stop",
          "m": "立ち寄る"
        },
        {
          "w": "safety glasses",
          "m": "保護めがね"
        },
        {
          "w": "hand out",
          "m": "~を配る"
        },
        {
          "w": "quality lab",
          "m": "品質検査室"
        },
        {
          "w": "renovate",
          "m": "~を改装する"
        },
        {
          "w": "instead",
          "m": "代わりに"
        },
        {
          "w": "scientist",
          "m": "科学者、研究員"
        },
        {
          "w": "beverage",
          "m": "飲料",
          "star": "★juice, coffee, tea などをまとめた上位語。設問での言い換えに多い"
        },
        {
          "w": "bottling line",
          "m": "瓶詰めの工程(ライン)"
        },
        {
          "w": "free sample",
          "m": "無料の試供品"
        }
      ],
      "questions": [
        {
          "no": 98,
          "questionJp": "話し手はどこで働いていると考えられるか。",
          "correct": "【1】で Welcome to Juniper Juice Company と来訪者を迎え、【2】で I'll be showing you around our plant と自社の工場を案内すると述べている。ジュースを作る会社の工場で案内役をしているので、At a beverage company と判断できる。よって、(D)が正解。plant「工場」 beverage「飲料」",
          "choices": [
            {
              "label": "A",
              "jp": "果樹園で",
              "why": "juice から連想しないよう注意。案内しているのは工場で、農園ではない。"
            },
            {
              "label": "B",
              "jp": "レストランで",
              "why": "飲食店についての言及はない。"
            },
            {
              "label": "C",
              "jp": "食料品店で",
              "why": "ギフトショップは見学で立ち寄る場所の一つで、食料品店の話ではない。"
            },
            {
              "label": "D",
              "jp": "飲料会社で"
            }
          ]
        },
        {
          "no": 99,
          "questionJp": "図を見よ。聞き手はどこで保護めがねを着ける必要があるか。",
          "correct": "【3】で At our ten-twenty stop, you'll need to wear safety glasses と述べている。図を見ると、10時20分の立ち寄り先は Bottling Line である。話し手は場所の名前を言わず時刻だけを言うので、図で時刻から場所を読み取る。よって、(B)が正解。safety glasses「保護めがね」 hand out「~を配る」",
          "choices": [
            {
              "label": "A",
              "jp": "ビジターセンター",
              "why": "図で10時の場所。荷物を預ける今いる所で、めがねの話とは関係ない。"
            },
            {
              "label": "B",
              "jp": "瓶詰めライン"
            },
            {
              "label": "C",
              "jp": "品質検査室",
              "why": "図で10時45分の場所。【4】で改装中だと述べており、立ち寄らない。"
            },
            {
              "label": "D",
              "jp": "ギフトショップ",
              "why": "図で11時15分の場所。【5】で科学者が質問に答える場所として出てくる。"
            }
          ]
        },
        {
          "no": 100,
          "questionJp": "話し手によると、ギフトショップで何があるか。",
          "correct": "【4】で品質検査室が改装中だと述べ、【5】で one of our scientists will meet us in the gift shop to answer questions と代わりの予定を示している。社内の科学者を an employee と一般化し、An employee will answer questions と言い換えている。よって、(B)が正解。renovate「~を改装する」 instead「代わりに」",
          "choices": [
            {
              "label": "A",
              "jp": "無料の試飲品が出される。",
              "why": "ジュース会社から連想しないよう注意。試飲についての言及はない。"
            },
            {
              "label": "B",
              "jp": "従業員が質問に答える。"
            },
            {
              "label": "C",
              "jp": "荷物が返される。",
              "why": "荷物はビジターセンターのロッカーに預けるもので、ギフトショップで返すとは言っていない。"
            },
            {
              "label": "D",
              "jp": "映像が上映される。",
              "why": "映像についての言及はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-101-105",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "intern",
          "m": "研修生、インターン"
        },
        {
          "w": "supervisor",
          "m": "上司、監督者"
        },
        {
          "w": "front entrance",
          "m": "正面玄関"
        },
        {
          "w": "a wide range of ~",
          "m": "幅広い種類の~"
        },
        {
          "w": "sign-up sheet",
          "m": "申込用紙、参加者記入表"
        },
        {
          "w": "shipment",
          "m": "積荷、出荷品"
        },
        {
          "w": "supplier",
          "m": "供給業者、仕入れ先"
        },
        {
          "w": "install",
          "m": "~を設置する"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "新しい研修生たちは、今朝、正面玄関で自分たちの上司と会います。",
          "correct": "選択肢は全て代名詞 they の変化形。主語は The new interns、述語動詞は will meet で、空所を含む部分は meet の目的語にあたる。「新しい研修生たちは今朝、正面玄関で~上司と会う」という文で、空所の後ろには名詞 supervisors がある。名詞の前に置いて「誰の」を示すのは所有格なので、their「彼らの」を入れると「自分たちの上司と会う」となり意味が通る。よって、(C)が正解。intern「研修生」、supervisor「上司、監督者」。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らは(主格)",
              "why": "主格。名詞 supervisors の前に置けない。"
            },
            {
              "label": "B",
              "jp": "彼らを(目的格)",
              "why": "目的格。名詞の前に置けない。"
            },
            {
              "label": "C",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "D",
              "jp": "彼ら自身(再帰代名詞)",
              "why": "再帰代名詞。名詞の前に置けない。"
            }
          ]
        },
        {
          "no": 102,
          "questionJp": "Parkside Hardware は、Millford 店で幅広い種類の園芸用具を取りそろえています。",
          "correct": "選択肢は全て形容詞 wide「幅の広い」の派生語。主語は Parkside Hardware、述語動詞は offers で、a ------- range of garden tools が目的語。空所は冠詞 a と名詞 range の間にあるので、名詞 range を修飾する形容詞が入る。wide を入れると a wide range of ~「幅広い種類の~」となり、「Millford 店で幅広い種類の園芸用具を提供している」と意味が通る。よって、(C)が正解。garden tool「園芸用具」。",
          "choices": [
            {
              "label": "A",
              "jp": "幅(名詞)",
              "why": "名詞。冠詞と名詞の間で名詞を修飾できない。"
            },
            {
              "label": "B",
              "jp": "広く(副詞)",
              "why": "副詞。名詞 range を修飾できない。"
            },
            {
              "label": "C",
              "jp": "幅広い(形容詞)"
            },
            {
              "label": "D",
              "jp": "~を広げる(動詞)",
              "why": "動詞。冠詞と名詞の間に置けない。"
            }
          ]
        },
        {
          "no": 103,
          "questionJp": "ドアのそばの申込用紙に、お名前と部屋番号をご記入ください。",
          "correct": "選択肢は全て動詞の原形。Please で始まる命令文で、空所に入る動詞の目的語は your name and room number「名前と部屋番号」。「ドアのそばの申込用紙に名前と部屋番号を~してください」という文で、on the sign-up sheet「申込用紙に」とあることから、用紙に名前などを「書く」ことを求めていると分かる。write を入れると意味が通る。よって、(D)が正解。sign-up sheet「申込用紙、参加者記入表」。",
          "choices": [
            {
              "label": "A",
              "jp": "~を呼ぶ、~に電話する",
              "why": "名前を「呼ぶ」では、用紙の上でする行為にならない。"
            },
            {
              "label": "B",
              "jp": "~を読む",
              "why": "用紙の上で自分の名前を「読む」では、依頼として意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~を持ってくる",
              "why": "名前を用紙に「持ってくる」は意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~を書く"
            }
          ]
        },
        {
          "no": 104,
          "questionJp": "プリンター用紙の積荷は、供給業者が約束していた通り、正午前に届きました。",
          "correct": "選択肢には前置詞と接続詞が混在している。主語は The shipment of printer paper、述語動詞は arrived。空所の後ろは名詞 noon「正午」1語なので、空所には名詞をとる前置詞が入る。「積荷は、供給業者が約束していた通り、正午~に届いた」という文なので、時を表す before「~の前に」を入れると「正午前に届いた」となり意味が通る。よって、(A)が正解。shipment「積荷、出荷品」、supplier「供給業者」。",
          "choices": [
            {
              "label": "A",
              "jp": "~の前に"
            },
            {
              "label": "B",
              "jp": "~する間に(接続詞)",
              "why": "接続詞。後ろに主語と動詞のある節が必要。"
            },
            {
              "label": "C",
              "jp": "~以来",
              "why": "「~以来」は現在完了とともに使い、過去形 arrived と合わない。"
            },
            {
              "label": "D",
              "jp": "(3つ以上)の間で",
              "why": "複数のものの「間で」を表し、時刻には使わない。"
            }
          ]
        },
        {
          "no": 105,
          "questionJp": "ロビーのカフェは、新しい床の設置工事が行われている間、今週末は閉店します。",
          "correct": "選択肢は全て形容詞の働きをする語。主語は The lobby café、述語動詞は will be で、空所には主語の状態を表す補語が入る。「ロビーのカフェは、新しい床が設置されている間、今週末は~だ」という文。while 以下の床の工事と結びつくのは、カフェが「閉まっている」ことなので、closed を入れると意味が通る。よって、(A)が正解。install「~を設置する」。",
          "choices": [
            {
              "label": "A",
              "jp": "閉まっている"
            },
            {
              "label": "B",
              "jp": "混雑した",
              "why": "床の工事が混雑の理由にならない。"
            },
            {
              "label": "C",
              "jp": "安い",
              "why": "床の工事と値段は関係しない。"
            },
            {
              "label": "D",
              "jp": "準備ができた",
              "why": "工事中に「準備ができている」では意味が通らない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-106-110",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "review",
          "m": "~を見直す、~に目を通す"
        },
        {
          "w": "budget report",
          "m": "予算報告書"
        },
        {
          "w": "director",
          "m": "取締役、役員"
        },
        {
          "w": "skip the line",
          "m": "列に並ばずに済ませる"
        },
        {
          "w": "ticket window",
          "m": "チケット売り場、切符窓口"
        },
        {
          "w": "be held",
          "m": "開催される"
        },
        {
          "w": "office manager",
          "m": "事務長、総務責任者"
        },
        {
          "w": "customer survey",
          "m": "顧客アンケート"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "Bauer さんは、取締役との会議の前に、予算報告書に素早く目を通しました。",
          "correct": "選択肢は全て形容詞 quick「素早い」の派生語。主語は Mr. Bauer、述語動詞は reviewed で、空所がなくても文は成立している。空所は主語と動詞の間にあるので、動詞 reviewed を修飾する副詞が入る。quickly を入れると「取締役との会議の前に予算報告書に素早く目を通した」となり意味が通る。よって、(D)が正解。review「~に目を通す」、budget report「予算報告書」。",
          "choices": [
            {
              "label": "A",
              "jp": "素早い(形容詞)",
              "why": "形容詞。動詞を修飾できない。"
            },
            {
              "label": "B",
              "jp": "より素早い(形容詞の比較級)",
              "why": "形容詞の比較級。動詞を修飾できない。"
            },
            {
              "label": "C",
              "jp": "素早さ(名詞)",
              "why": "名詞。主語と動詞の間に置けない。"
            },
            {
              "label": "D",
              "jp": "素早く(副詞)"
            }
          ]
        },
        {
          "no": 107,
          "questionJp": "チケットをオンラインで購入したお客様は、チケット売り場の列に並ばずに済みます。",
          "correct": "選択肢は全て動詞の原形。主語は Customers who ------- their tickets online、述語動詞は can skip で、空所は関係代名詞 who に続く節の動詞。「チケットをオンラインで~した客は、チケット売り場の列に並ばずに済む」という文で、列に並ばなくてよい理由になるのは、事前にチケットを「買った」ことなので、buy を入れると意味が通る。よって、(B)が正解。skip the line「列に並ばずに済ませる」、ticket window「チケット売り場」。",
          "choices": [
            {
              "label": "A",
              "jp": "~を返品する",
              "why": "チケットを返品した客が売り場の列を省く理由にならない。"
            },
            {
              "label": "B",
              "jp": "~を買う"
            },
            {
              "label": "C",
              "jp": "~を見つける",
              "why": "チケットを「見つける」では、列に並ばなくてよい理由にならない。"
            },
            {
              "label": "D",
              "jp": "~を逃す",
              "why": "チケットを「逃した」客は列を省けない。意味が通らない。"
            }
          ]
        },
        {
          "no": 108,
          "questionJp": "明日天気が良ければ、会社のピクニックは Oakdale 公園で行われます。",
          "correct": "選択肢には前置詞、接続詞、副詞が混在している。カンマの後ろの主語は the company picnic、述語動詞は will be held。空所の後ろには the weather is good という主語と動詞のある節が続くので、空所には2つの節をつなぐ接続詞が入る。「明日天気が良い~、会社のピクニックは Oakdale 公園で行われる」という文なので、条件を表す If「もし~ならば」を入れると意味が通る。よって、(B)が正解。be held「開催される」。",
          "choices": [
            {
              "label": "A",
              "jp": "~の間に(前置詞)",
              "why": "前置詞。後ろに節をとれない。"
            },
            {
              "label": "B",
              "jp": "もし~ならば(接続詞)"
            },
            {
              "label": "C",
              "jp": "~だけれども(接続詞)",
              "why": "接続詞だが、「天気が良いけれども公園で行う」となり意味が通らない。"
            },
            {
              "label": "D",
              "jp": "その代わりに(副詞)",
              "why": "副詞。節と節をつなげない。"
            }
          ]
        },
        {
          "no": 109,
          "questionJp": "事務長は昨日の午後、新しい勤務スケジュールを全員に送りました。",
          "correct": "選択肢は全て動詞 send「~を送る」の変化形。主語は The office manager で、空所には述語動詞が入る。「事務長は昨日の午後、新しい勤務スケジュールを全員に~」という文で、文末に yesterday afternoon「昨日の午後」という過去を表す語句があるので、過去形の sent が適切。よって、(B)が正解。office manager「事務長」、work schedule「勤務スケジュール」。",
          "choices": [
            {
              "label": "A",
              "jp": "送る(現在形)",
              "why": "現在形。yesterday afternoon と合わない。"
            },
            {
              "label": "B",
              "jp": "送った(過去形)"
            },
            {
              "label": "C",
              "jp": "送るだろう(未来を表す形)",
              "why": "未来を表す形。過去を示す語句と合わない。"
            },
            {
              "label": "D",
              "jp": "送っている(現在進行形)",
              "why": "現在進行形。過去を示す語句と合わない。"
            }
          ]
        },
        {
          "no": 110,
          "questionJp": "私たちのチームは、来週の会議で顧客アンケートの結果について話し合います。",
          "correct": "選択肢は全て動詞の原形。主語は Our team、述語動詞は will ------- で、the results of the customer survey「顧客アンケートの結果」が目的語。「チームは来週の会議で顧客アンケートの結果を~する」という文なので、discuss「~について話し合う」を入れると意味が通る。よって、(D)が正解。result「結果」、customer survey「顧客アンケート」。",
          "choices": [
            {
              "label": "A",
              "jp": "~に出席する",
              "why": "会議や行事に「出席する」の意味。結果を目的語にとれない。"
            },
            {
              "label": "B",
              "jp": "~を訪れる",
              "why": "場所を「訪れる」の意味。結果を目的語にとれない。"
            },
            {
              "label": "C",
              "jp": "~に答える",
              "why": "質問などに「答える」の意味。結果に答えるでは意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~について話し合う"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-111-115",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "parking garage",
          "m": "立体駐車場"
        },
        {
          "w": "opening hours",
          "m": "営業時間"
        },
        {
          "w": "so that ~ can ...",
          "m": "~が…できるように"
        },
        {
          "w": "accounting department",
          "m": "経理部"
        },
        {
          "w": "parking permit",
          "m": "駐車許可証"
        },
        {
          "w": "identification card",
          "m": "身分証明書"
        },
        {
          "w": "along with ~",
          "m": "~と一緒に"
        },
        {
          "w": "up to ~",
          "m": "最大~まで"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "Bridge 通りに新しい立体駐車場が建設されることで、来訪者が使える駐車スペースが増えます。",
          "correct": "選択肢は全て動詞 construct「~を建設する」の派生語。述語動詞は will give で、The ------- of a new parking garage on Bridge Street がその主語にあたる。空所は冠詞 The と前置詞 of の間にあるので、名詞が入る。construction「建設」を入れると「Bridge 通りでの新しい立体駐車場の建設は、来訪者により多くのスペースを与える」となり意味が通る。よって、(A)が正解。parking garage「立体駐車場」。",
          "choices": [
            {
              "label": "A",
              "jp": "建設(名詞)"
            },
            {
              "label": "B",
              "jp": "~を建設する(動詞)",
              "why": "動詞。冠詞の後ろで主語になれない。"
            },
            {
              "label": "C",
              "jp": "建設的な(形容詞)",
              "why": "形容詞。修飾する名詞がない。"
            },
            {
              "label": "D",
              "jp": "建設された(過去分詞)",
              "why": "過去分詞。冠詞の後ろで主語になれない。"
            }
          ]
        },
        {
          "no": 112,
          "questionJp": "Northside 銀行は、お客様が仕事帰りに来店できるよう、営業時間を延長しました。",
          "correct": "選択肢は全て動詞の過去分詞。主語は Northside Bank、述語動詞は has ------- で現在完了形になり、its opening hours「営業時間」が目的語。「客が仕事の後に来店できるよう、営業時間を~した」という文で、so that 以下の目的を実現するには営業時間を「延ばした」ことになるので、extended を入れると意味が通る。よって、(C)が正解。opening hours「営業時間」、so that ~ can ...「~が…できるように」。",
          "choices": [
            {
              "label": "A",
              "jp": "~を減らした、短縮した",
              "why": "営業時間を短くすると、仕事の後に来店しにくくなり目的と逆になる。"
            },
            {
              "label": "B",
              "jp": "~を繰り返した",
              "why": "営業時間を「繰り返した」では意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~を延長した"
            },
            {
              "label": "D",
              "jp": "~を印刷した",
              "why": "印刷しても仕事の後に来店できる理由にならない。"
            }
          ]
        },
        {
          "no": 113,
          "questionJp": "Chung さんは、経理部で10年以上働いています。",
          "correct": "選択肢には前置詞と接続詞が混在している。主語は Ms. Chung、述語動詞は has worked で、現在完了形が継続を表している。空所の後ろは more than ten years「10年以上」という期間の長さ。期間の長さを表す語句の前に置いて「~の間」を表すのは for なので、「経理部で10年以上働いている」となり意味が通る。よって、(C)が正解。accounting department「経理部」。",
          "choices": [
            {
              "label": "A",
              "jp": "~の間に",
              "why": "the summer など特定の期間をとり、期間の長さとは使わない。"
            },
            {
              "label": "B",
              "jp": "~以来",
              "why": "2015 など起点となる時点をとる。期間の長さとは使わない。"
            },
            {
              "label": "C",
              "jp": "~の間"
            },
            {
              "label": "D",
              "jp": "~する間に(接続詞)",
              "why": "接続詞。後ろに節が必要。"
            }
          ]
        },
        {
          "no": 114,
          "questionJp": "従業員はそれぞれ、新しい身分証明書と一緒に駐車許可証を受け取ります。",
          "correct": "選択肢は全て名詞を修飾する限定詞。------- employee が主語、述語動詞は will receive。空所の後ろの employee は可算名詞の単数形なので、単数名詞を修飾する Each が入る。「従業員はそれぞれ、新しい身分証明書と一緒に駐車許可証を受け取る」となり意味が通る。よって、(D)が正解。parking permit「駐車許可証」、identification card「身分証明書」。",
          "choices": [
            {
              "label": "A",
              "jp": "全ての",
              "why": "可算名詞では複数形(employees)をとる。"
            },
            {
              "label": "B",
              "jp": "いくつかの",
              "why": "複数名詞をとる。"
            },
            {
              "label": "C",
              "jp": "ほとんどの",
              "why": "可算名詞では複数形をとる。"
            },
            {
              "label": "D",
              "jp": "それぞれの"
            }
          ]
        },
        {
          "no": 115,
          "questionJp": "Westbury ホテルの会議室は、最大40人までの会議に適しています。",
          "correct": "選択肢は全て形容詞。主語は The Westbury Hotel's conference rooms、述語動詞は are で、空所には主語を説明する補語が入る。「Westbury ホテルの会議室は、最大40人の会議に~だ」という文で、空所の後ろに for meetings が続く。suitable を入れると be suitable for ~「~に適している」となり意味が通る。よって、(A)が正解。conference room「会議室」、up to ~「最大~まで」。",
          "choices": [
            {
              "label": "A",
              "jp": "適した"
            },
            {
              "label": "B",
              "jp": "熱心な",
              "why": "人の気持ちを表す語で、会議室の説明にならない。"
            },
            {
              "label": "C",
              "jp": "ありそうな",
              "why": "be likely to do「~しそうだ」の形で使い、for meetings と合わない。"
            },
            {
              "label": "D",
              "jp": "気づいている",
              "why": "be aware of ~ の形で人を主語にとる。会議室の説明にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-116-120",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "workshop",
          "m": "講習会、研修会"
        },
        {
          "w": "participant",
          "m": "参加者"
        },
        {
          "w": "receipt",
          "m": "レシート、領収書"
        },
        {
          "w": "exchange",
          "m": "~を交換する"
        },
        {
          "w": "dental appointment",
          "m": "歯医者の予約"
        },
        {
          "w": "renovation",
          "m": "改装、改修"
        },
        {
          "w": "go ahead",
          "m": "行われる、実施される"
        },
        {
          "w": "as planned",
          "m": "予定通りに"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "税制に関する講習会は短いものでしたが、参加者のほとんどはとても有益だと感じました。",
          "correct": "選択肢は全て動詞 inform「~に知らせる」の派生語。カンマの後ろの主語は most participants、述語動詞は found で、found it ~ は「それを~だと思った」という形。空所は目的語 it を説明する補語の位置にあり、副詞 extremely に修飾されているので、形容詞が入る。informative「有益な」を入れると「参加者のほとんどがそれをとても有益だと感じた」となり意味が通る。よって、(B)が正解。workshop「講習会」、participant「参加者」。",
          "choices": [
            {
              "label": "A",
              "jp": "~に知らせる(動詞)",
              "why": "動詞。補語の位置に置けない。"
            },
            {
              "label": "B",
              "jp": "有益な(形容詞)"
            },
            {
              "label": "C",
              "jp": "情報(名詞)",
              "why": "名詞。副詞 extremely に修飾されない。"
            },
            {
              "label": "D",
              "jp": "有益に(副詞)",
              "why": "副詞。補語になれない。"
            }
          ]
        },
        {
          "no": 117,
          "questionJp": "後で商品を返品または交換する必要がある場合に備えて、レシートは保管しておいてください。",
          "correct": "選択肢には接続詞と前置詞句が混在している。前半は Please で始まる命令文で、空所の後ろには you need という主語と動詞のある節が続くので、空所には節をつなぐ接続詞が入る。「後で商品を返品または交換する必要がある~、レシートを保管してください」という文なので、in case「~する場合に備えて」を入れると意味が通る。よって、(C)が正解。receipt「レシート」、exchange「~を交換する」。",
          "choices": [
            {
              "label": "A",
              "jp": "~である一方",
              "why": "対比を表し、前後に対比の関係がないので意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~でない限り",
              "why": "「返品が必要でない限り保管して」となり、文意が逆になる。"
            },
            {
              "label": "C",
              "jp": "~する場合に備えて"
            },
            {
              "label": "D",
              "jp": "~の代わりに(前置詞)",
              "why": "前置詞。後ろに節をとれない。"
            }
          ]
        },
        {
          "no": 118,
          "questionJp": "Diaz さんは、歯医者の予約があるため、今日は早退する許可を上司からもらいました。",
          "correct": "選択肢は全て動詞 permit「~を許可する」の派生語。主語は Mr. Diaz、述語動詞は received で、空所には received の目的語になる名詞が入る。「Diaz さんは、歯医者の予約のために今日早退する~を上司から受け取った」という文。冠詞なしで使え、後ろの to leave early と結びつくのは不可算名詞の permission「許可」で、permission to do「~する許可」となり意味が通る。よって、(D)が正解。dental appointment「歯医者の予約」。",
          "choices": [
            {
              "label": "A",
              "jp": "許可証(名詞)、~を許可する(動詞)",
              "why": "名詞の permit は「許可証」という可算名詞で、冠詞なしで使えない。"
            },
            {
              "label": "B",
              "jp": "寛大に(副詞)",
              "why": "副詞。目的語になれない。"
            },
            {
              "label": "C",
              "jp": "寛大な(形容詞)",
              "why": "形容詞。目的語になれない。"
            },
            {
              "label": "D",
              "jp": "許可(名詞)"
            }
          ]
        },
        {
          "no": 119,
          "questionJp": "3階のオフィスの改装は、3月末までに完了する見込みです。",
          "correct": "選択肢は全て動詞 complete「~を完了する」の変化形。主語は The renovation of the third-floor offices、述語動詞は is expected。be expected to do で「~する見込みだ」なので、空所には to 不定詞が入る。主語の「改装」は何かを完了させる側ではなく「完了される」側なので、受動態の不定詞 to be completed が適切。「3階オフィスの改装は3月末までに完了する見込みだ」となる。よって、(D)が正解。renovation「改装」、by the end of ~「~の終わりまでに」。",
          "choices": [
            {
              "label": "A",
              "jp": "完了させること(to 不定詞)",
              "why": "能動の不定詞。complete の目的語がなく、改装が完了される側である点と合わない。"
            },
            {
              "label": "B",
              "jp": "完了させること(動名詞・現在分詞)",
              "why": "-ing 形。is expected の後ろに続かない。"
            },
            {
              "label": "C",
              "jp": "完了された(過去分詞)",
              "why": "過去分詞。is expected の後ろに直接続かない。"
            },
            {
              "label": "D",
              "jp": "完了されること(受動態の to 不定詞)"
            }
          ]
        },
        {
          "no": 120,
          "questionJp": "大雨にもかかわらず、Riverside 広場の野外コンサートは予定通り行われました。",
          "correct": "選択肢には接続詞、副詞、前置詞が混在している。カンマの後ろの主語は the outdoor concert、述語動詞は went ahead。空所の後ろは the heavy rain という名詞句なので、空所には前置詞が入る。「大雨~、野外コンサートは予定通り行われた」という文で、雨なのに予定通りという逆接の関係なので、Despite「~にもかかわらず」を入れると意味が通る。よって、(C)が正解。go ahead「行われる」、as planned「予定通りに」。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども(接続詞)",
              "why": "接続詞。名詞句をとれない。"
            },
            {
              "label": "B",
              "jp": "~でさえ(副詞)",
              "why": "副詞。名詞句をとって文につなげない。"
            },
            {
              "label": "C",
              "jp": "~にもかかわらず(前置詞)"
            },
            {
              "label": "D",
              "jp": "~のために(前置詞)",
              "why": "前置詞だが、「大雨のために予定通り行われた」となり意味が通らない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-121-125",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "lead",
          "m": "~を率いる"
        },
        {
          "w": "product launch",
          "m": "製品の発売"
        },
        {
          "w": "annual fee",
          "m": "年会費"
        },
        {
          "w": "praise A for B",
          "m": "B のことで A を称賛する"
        },
        {
          "w": "approach",
          "m": "取り組み方、手法"
        },
        {
          "w": "attract",
          "m": "~を引きつける"
        },
        {
          "w": "reach a decision",
          "m": "決定に至る"
        },
        {
          "w": "vote in favor of ~",
          "m": "~に賛成票を投じる"
        },
        {
          "w": "merger",
          "m": "合併"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "Evans さんは、類似製品の発売に携わった経験があるため、プロジェクトを率いる役に選ばれました。",
          "correct": "選択肢は全て動詞の過去分詞。主語は Ms. Evans、述語動詞は was ------- で受動態になる。「Evans さんは、類似製品の発売の経験があるため、プロジェクトを率いるよう~された」という文。because of 以下の経験が理由になるのは、リーダーとして「選ばれた」ことなので、be selected to do「~するよう選ばれる」となる selected を入れると意味が通る。よって、(A)が正解。lead「~を率いる」、product launch「製品の発売」。",
          "choices": [
            {
              "label": "A",
              "jp": "選ばれた"
            },
            {
              "label": "B",
              "jp": "遅らされた",
              "why": "経験があることが、遅らされる理由にならない。"
            },
            {
              "label": "C",
              "jp": "念を押された",
              "why": "be reminded to do の形はとれるが、経験があることが念を押される理由にならない。"
            },
            {
              "label": "D",
              "jp": "免除された",
              "why": "経験があることが、率いる役を免除される理由にならない。"
            }
          ]
        },
        {
          "no": 122,
          "questionJp": "1月31日までに年会費を支払った会員は、フィットネスセンターの無料ゲストパスを受け取れます。",
          "correct": "選択肢は全て関係代名詞。文全体の主語は Members、述語動詞は will receive で、空所から January 31 までが Members を説明する関係詞節。空所の後ろは annual fees are paid と主語と動詞がそろった完全な形で、「会員の年会費が支払われる」という所有の関係にある。名詞の前に置いて所有を表す関係代名詞は whose なので、「年会費が1月31日までに支払われた会員は、無料のゲストパスを受け取る」となり意味が通る。よって、(B)が正解。annual fee「年会費」。",
          "choices": [
            {
              "label": "A",
              "jp": "関係代名詞(人・主格)",
              "why": "主格。後ろには主語が欠けた節が続く。"
            },
            {
              "label": "B",
              "jp": "関係代名詞(所有格)"
            },
            {
              "label": "C",
              "jp": "関係代名詞(先行詞を含む)",
              "why": "先行詞を含むので、Members の後ろに置けない。"
            },
            {
              "label": "D",
              "jp": "関係代名詞(物・主格/目的格)",
              "why": "物を先行詞とし、後ろには主語か目的語が欠けた節が続く。"
            }
          ]
        },
        {
          "no": 123,
          "questionJp": "マーケティングチームは、Kingsport 店で若い顧客を引きつける革新的な取り組みを評価されました。",
          "correct": "選択肢は全て動詞 innovate「革新する」の派生語。主語は The marketing team、述語動詞は was praised で、praise A for B「B のことで A を称賛する」の受動態。空所は所有格 its と名詞 approach の間にあるので、名詞 approach を修飾する形容詞が入る。innovative「革新的な」を入れると「若い顧客を引きつける革新的な取り組みを称賛された」となり意味が通る。よって、(A)が正解。approach「取り組み方」、attract「~を引きつける」。",
          "choices": [
            {
              "label": "A",
              "jp": "革新的な(形容詞)"
            },
            {
              "label": "B",
              "jp": "革新(名詞)",
              "why": "名詞。innovation approach と名詞を並べても意味をなさない。"
            },
            {
              "label": "C",
              "jp": "革新する(動詞)",
              "why": "動詞。所有格と名詞の間に置けない。"
            },
            {
              "label": "D",
              "jp": "革新的に(副詞)",
              "why": "副詞。名詞を修飾できない。"
            }
          ]
        },
        {
          "no": 124,
          "questionJp": "Gill さんはプレゼンテーションの際に自分のノートパソコンを使えなかったので、Fox さんが自分のものを貸してあげました。",
          "correct": "選択肢は全て代名詞 he の変化形。so の後ろの節の主語は Mr. Fox、述語動詞は let で、let her borrow ~「彼女に~を借りさせる」の形。空所は borrow の目的語。「Gill さんは自分のノートパソコンを使えなかったので、Fox さんは彼女に~を借りさせた」という文で、借りたのは Fox さんのノートパソコン。his laptop を1語で表す所有代名詞 his「彼のもの」を入れると意味が通る。よって、(A)が正解。let A do「A に~させる」、borrow「~を借りる」。",
          "choices": [
            {
              "label": "A",
              "jp": "彼のもの(所有代名詞)"
            },
            {
              "label": "B",
              "jp": "彼は(主格)",
              "why": "主格。目的語になれない。"
            },
            {
              "label": "C",
              "jp": "彼を(目的格)",
              "why": "目的格。文法上は置けるが、Fox さん本人を借りることになり意味が通らない。"
            },
            {
              "label": "D",
              "jp": "彼自身(再帰代名詞)",
              "why": "再帰代名詞。borrow の主語は her なので使えない。"
            }
          ]
        },
        {
          "no": 125,
          "questionJp": "取締役会は、全員が合併に賛成票を投じ、満場一致で決定を下しました。",
          "correct": "選択肢は全て形容詞。主語は The board、述語動詞は reached で、a ------- decision が目的語。空所は冠詞 a と名詞 decision の間で、decision を修飾する。「取締役会は、全員が合併に賛成票を投じて、~決定に至った」という文。with every member voting in favor of the merger「全員が合併に賛成票を投じて」から、決定は「満場一致の」ものだと分かるので、unanimous を入れると意味が通る。よって、(C)が正解。reach a decision「決定に至る」、merger「合併」。",
          "choices": [
            {
              "label": "A",
              "jp": "部分的な",
              "why": "全員賛成という内容と矛盾する。"
            },
            {
              "label": "B",
              "jp": "意見が分かれた",
              "why": "全員賛成という内容と矛盾する。"
            },
            {
              "label": "C",
              "jp": "満場一致の"
            },
            {
              "label": "D",
              "jp": "不注意な",
              "why": "全員賛成という内容と結びつかない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-126-130",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "under the terms of ~",
          "m": "~の条件に基づいて"
        },
        {
          "w": "service agreement",
          "m": "保守契約、サービス契約"
        },
        {
          "w": "unload",
          "m": "荷を降ろす"
        },
        {
          "w": "no longer",
          "m": "もはや~ない"
        },
        {
          "w": "ask for ~",
          "m": "~を求める"
        },
        {
          "w": "payroll office",
          "m": "給与課"
        },
        {
          "w": "travel expense",
          "m": "出張経費、旅費"
        },
        {
          "w": "by hand",
          "m": "手作業で"
        },
        {
          "w": "meticulous",
          "m": "細心の、きわめて注意深い"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "Orchard Retail 社は、当初の保守契約の条件に基づき、損傷した冷凍庫を無料で修理します。",
          "correct": "選択肢は全て前置詞。主語は Orchard Retail、述語動詞は will repair で、the damaged freezer が目的語。「Orchard Retail 社は、当初の保守契約の条件~、損傷した冷凍庫を無料で修理する」という文。空所の後ろは the terms of the original service agreement「当初の保守契約の条件」で、under the terms of ~「~の条件に基づいて」とすると、無料で修理する根拠を示すことになり意味が通る。よって、(B)が正解。at no charge「無料で」、service agreement「保守契約」。",
          "choices": [
            {
              "label": "A",
              "jp": "~の方へ",
              "why": "方向を表し、契約の条件とつながらない。"
            },
            {
              "label": "B",
              "jp": "~のもとで、~に基づいて"
            },
            {
              "label": "C",
              "jp": "~のそばに",
              "why": "位置を表し、契約の条件とつながらない。"
            },
            {
              "label": "D",
              "jp": "~を横切って",
              "why": "移動や位置を表し、契約の条件とつながらない。"
            }
          ]
        },
        {
          "no": 127,
          "questionJp": "近隣住民から騒音の苦情があったため、Elmford 倉庫では午前7時前にトラックが荷降ろしすることは、もう許可されていません。",
          "correct": "選択肢は全て動詞の過去分詞。カンマの後ろの主語は trucks、述語動詞は are no longer ------- で受動態になる。「近隣住民が騒音について苦情を言ったため、トラックは Elmford 倉庫で午前7時前に荷降ろしすることをもう~されていない」という文。騒音の苦情への対応として、早朝の荷降ろしが「許可されなくなった」と考えられるので、be permitted to do「~することを許可される」となる permitted が適切。よって、(B)が正解。unload「荷を降ろす」、no longer「もはや~ない」。",
          "choices": [
            {
              "label": "A",
              "jp": "義務付けられた",
              "why": "義務でなくなっても早朝の荷降ろし自体は続けられるので、騒音の苦情への対応にならない。"
            },
            {
              "label": "B",
              "jp": "許可された"
            },
            {
              "label": "C",
              "jp": "訓練された",
              "why": "騒音の苦情と結びつかない。"
            },
            {
              "label": "D",
              "jp": "念を押された",
              "why": "念を押されなくなっても騒音の苦情への対応にならない。"
            }
          ]
        },
        {
          "no": 128,
          "questionJp": "Noble 保険の従業員の何人かは、勤務時間を選ぶ際の融通をもっと利かせてほしいと求めています。",
          "correct": "選択肢は全て形容詞 flexible「柔軟な」の派生語。主語は Several employees at Noble Insurance、述語動詞は have asked。ask for ~「~を求める」の for の目的語として more ------- が続くので、空所には名詞が入る。flexibility「柔軟性、融通」を入れると「勤務時間の選択についてより多くの融通を求めている」となり意味が通る。よって、(C)が正解。ask for ~「~を求める」、working hours「勤務時間」。",
          "choices": [
            {
              "label": "A",
              "jp": "柔軟な(形容詞)",
              "why": "形容詞。前置詞の目的語になれない。"
            },
            {
              "label": "B",
              "jp": "柔軟に(副詞)",
              "why": "副詞。前置詞の目的語になれない。"
            },
            {
              "label": "C",
              "jp": "柔軟性、融通(名詞)"
            },
            {
              "label": "D",
              "jp": "融通が利かずに(副詞)",
              "why": "副詞。前置詞の目的語になれない。"
            }
          ]
        },
        {
          "no": 129,
          "questionJp": "システムの更新が完了するまで、給与課は出張経費の申請を手作業で処理し続けます。",
          "correct": "選択肢には接続詞、副詞、前置詞句が混在している。カンマの後ろの主語は the payroll office、述語動詞は will continue。空所の後ろには the system upgrade is complete という主語と動詞のある節が続くので、節をつなぐ接続詞が入る。「システムの更新が完了する~、給与課は出張経費の申請を手作業で処理し続ける」という文。手作業を続けるのは更新が終わる「まで」なので、Until を入れると意味が通る。よって、(B)が正解。payroll office「給与課」、by hand「手作業で」。",
          "choices": [
            {
              "label": "A",
              "jp": "~なので(接続詞)",
              "why": "接続詞だが、「更新が完了したので手作業を続ける」となり意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~するまで(接続詞)"
            },
            {
              "label": "C",
              "jp": "それでも(副詞)",
              "why": "副詞。節と節をつなげない。"
            },
            {
              "label": "D",
              "jp": "~にもかかわらず(前置詞)",
              "why": "前置詞。後ろに節をとれない。"
            }
          ]
        },
        {
          "no": 130,
          "questionJp": "年次報告書の誤りを防ぐため、Iqbal さんはスプレッドシートの全ての数字を細心の注意を払って確認しています。",
          "correct": "選択肢は全て形容詞。主語は Ms. Iqbal、述語動詞は checks で、every figure in the spreadsheet が目的語。空所は前置詞 with と名詞 care の間にあり、care を修飾する。「年次報告書の誤りを防ぐため、Iqbal さんはスプレッドシートの全ての数字を~注意を払って確認する」という文。To avoid errors「誤りを防ぐため」という目的に合うのは「細心の」注意なので、meticulous を入れると with meticulous care「細心の注意を払って」となり意味が通る。よって、(D)が正解。annual report「年次報告書」、figure「数字」。",
          "choices": [
            {
              "label": "A",
              "jp": "気の進まない",
              "why": "嫌々の注意では、誤りを防ぐという目的に合わない。"
            },
            {
              "label": "B",
              "jp": "時々の",
              "why": "「時々の注意」では、全ての数字を確認する文意と合わない。"
            },
            {
              "label": "C",
              "jp": "控えめな、ささやかな",
              "why": "「ささやかな注意」では、誤りを防ぐという目的に合わない。"
            },
            {
              "label": "D",
              "jp": "細心の"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "To: Mei Sato <msato@quarrypointconsulting.com>\nFrom: Victor Pratt <vpratt@rosewoodcoffee.com>\nDate: 【1】June 9\nSubject: Change to your delivery schedule\n\nDear Ms. Sato,\n\nThank you for your request to change your office's regular coffee deliveries. As you asked, 【2】your orders will now arrive every other Monday instead of every Friday. The first delivery under the new schedule §131§ on June 22. The §132§ of each delivery will not change. 【3】You will still receive ten bags of beans, four boxes of filters, and 200 paper cups. §133§ 【4】If no one is available at the front desk, our driver will return the following day.\n\nThank you for being a §134§ customer of Rosewood Coffee Supply.\n\nVictor Pratt\nAccount Manager",
      "bodyJp": "宛先: Mei Sato <msato@quarrypointconsulting.com>\n差出人: Victor Pratt <vpratt@rosewoodcoffee.com>\n日付: 【1】6月9日\n件名: 配達スケジュールの変更について\n\nSato様\n\n貴社オフィスへの定期的なコーヒー配達の変更をご依頼いただき、ありがとうございます。ご要望どおり、【2】今後のご注文は毎週金曜日ではなく、隔週の月曜日にお届けします。新しいスケジュールでの最初の配達は6月22日に§131§。各回の配達の§132§は変わりません。【3】これまでどおり、コーヒー豆10袋、フィルター4箱、紙コップ200個をお届けします。§133§ 【4】受付にどなたもいらっしゃらない場合は、ドライバーが翌日にあらためて伺います。\n\nRosewood Coffee Supply を§134§ご利用いただき、ありがとうございます。\n\nVictor Pratt\nアカウントマネージャー",
      "gloss": [
        {
          "w": "request",
          "m": "依頼、要望"
        },
        {
          "w": "regular",
          "m": "定期的な、いつもの"
        },
        {
          "w": "delivery",
          "m": "配達、配達品"
        },
        {
          "w": "as you asked",
          "m": "ご要望どおり"
        },
        {
          "w": "every other ~",
          "m": "1つおきの~",
          "star": "★ every other Monday で「隔週の月曜日」"
        },
        {
          "w": "instead of ~",
          "m": "~の代わりに"
        },
        {
          "w": "under the new schedule",
          "m": "新しいスケジュールのもとで"
        },
        {
          "w": "bag",
          "m": "袋"
        },
        {
          "w": "filter",
          "m": "(コーヒーの)フィルター"
        },
        {
          "w": "paper cup",
          "m": "紙コップ"
        },
        {
          "w": "sign for ~",
          "m": "~の受け取りに署名する"
        },
        {
          "w": "available",
          "m": "(人が)手が空いている、応対できる"
        },
        {
          "w": "front desk",
          "m": "受付"
        },
        {
          "w": "the following day",
          "m": "翌日"
        },
        {
          "w": "account manager",
          "m": "顧客担当者、アカウントマネージャー"
        },
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "roast",
          "m": "~を焙煎する"
        },
        {
          "w": "loyal",
          "m": "長年ひいきにしている、忠実な"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は動詞 arrive のさまざまな形。空所を含む文の主語は The first delivery under the new schedule(新しいスケジュールでの最初の配達)で、時は on June 22。メールの日付は【1】の6月9日なので、6月22日の配達はまだ起きていない先のこと。未来を表す will arrive を入れると「新しいスケジュールでの最初の配達は6月22日に届く」となり、日付と合う。よって、(A)が正解。 under the new schedule「新しいスケジュールのもとで」",
          "choices": [
            {
              "label": "A",
              "jp": "到着する(未来を表す形)"
            },
            {
              "label": "B",
              "jp": "到着した(過去形)",
              "why": "過去形では、メールの日付6月9日より後の6月22日の配達がすでに済んだことになる。"
            },
            {
              "label": "C",
              "jp": "到着した(現在完了形)",
              "why": "現在完了形は完了や経験を表し、まだ来ていない6月22日の配達には使えない。"
            },
            {
              "label": "D",
              "jp": "到着しつつあった(過去進行形)",
              "why": "過去のある時点で進行中だった動作を表し、先の日付 on June 22 と合わない。"
            }
          ]
        },
        {
          "no": 132,
          "correct": "選択肢は全て名詞。空所を含む文は「各回の配達の～は変わらない」。直後の【3】で「これまでどおり豆10袋、フィルター4箱、紙コップ200個が届く」と、1回分の品目と数量を挙げている。変わったのは【2】の配達の曜日と間隔で、1回の配達の「量」は従来どおりという流れなので、size「量、大きさ」が入る。よって、(B)が正解。 every other Monday「隔週の月曜日」",
          "choices": [
            {
              "label": "A",
              "jp": "経路",
              "why": "配達の経路は本文で話題にされていない。直後の【3】の品目と数量の話にもつながらない。"
            },
            {
              "label": "B",
              "jp": "量、大きさ"
            },
            {
              "label": "C",
              "jp": "予定",
              "why": "【2】で金曜日から隔週の月曜日へ変わると述べたばかりで、「予定は変わらない」と言うと矛盾する。"
            },
            {
              "label": "D",
              "jp": "受領書",
              "why": "受領書が変わらないと言っても、直後の【3】の品目と数量の列挙と結び付かない。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "空所の前の【3】では、豆・フィルター・紙コップの3品目がこれまでどおり届くと述べている。空所の後の【4】は「受付に誰もいなければドライバーが翌日また来る」。(D)「以前と同様、スタッフの方に受け取りの署名をしていただく必要があります」を入れると、them が【3】の品目を受け、署名する人が要るから不在なら出直すという【4】への流れができる。よって、(D)が正解。 sign for ~「~の受け取りに署名する」",
          "choices": [
            {
              "label": "A",
              "jp": "5月分の請求書は6月1日にお送りしました。",
              "why": "請求書の話は配達スケジュールの変更という用件から外れ、【4】の「誰もいなければ」につながらない。"
            },
            {
              "label": "B",
              "jp": "配達に署名は不要になります。",
              "why": "署名が要らないなら不在時に翌日出直す理由がなく、直後の【4】と矛盾する。"
            },
            {
              "label": "C",
              "jp": "当社のコーヒー豆は毎週焙煎したてです。",
              "why": "豆の品質の宣伝で、【4】の受付に人がいない場合の対応につながらない。"
            },
            {
              "label": "D",
              "jp": "以前と同様、スタッフの方に受け取りの署名をしていただく必要があります。"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は loyal の派生語。空所は冠詞 a と名詞 customer の間にあり、名詞を前から修飾する形容詞が入る。loyal「長年ひいきにしている」を入れると「Rosewood Coffee Supply の長年のお得意様でいてくださり、ありがとうございます」となり、定期配達を続ける顧客への結びのあいさつとして意味が通る。配達の変更を頼んできた相手に、取引が続くことへの礼を述べる文である。よって、(C)が正解。 loyal customer「お得意様、常連客」",
          "choices": [
            {
              "label": "A",
              "jp": "忠実に(副詞)",
              "why": "副詞は名詞 customer を修飾できない。"
            },
            {
              "label": "B",
              "jp": "忠誠(名詞)",
              "why": "名詞は a と customer の間に置いても customer を修飾する形にならず、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "忠実な(形容詞)"
            },
            {
              "label": "D",
              "jp": "忠誠(名詞の複数形)",
              "why": "複数形の名詞で、冠詞 a とも合わず、customer を修飾できない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "Sutton Park Fitness Center\nNotice to Members\n\n【1】The main gymnasium will be closed from August 4 to August 15. During this period, the wooden floor will be §135§. 【2】Workers will sand the old surface and apply a fresh protective coating. 【3】Group fitness classes that normally meet in the gymnasium will move to Studio B. §136§, 【4】the basketball league will take a two-week break, since no other room is large enough for games. §137§ 【5】The fee will be §138§ on members' September statements. We thank you for your patience while we improve our facilities.",
      "bodyJp": "Sutton Park フィットネスセンター\n会員の皆様へのお知らせ\n\n【1】メイン体育館は8月4日から8月15日まで閉鎖いたします。この期間中、木の床が§135§。【2】作業員が古い表面を削り、新しい保護コーティングを塗ります。【3】通常体育館で行っているグループフィットネスのクラスは、スタジオBに移ります。§136§、【4】バスケットボールリーグは2週間お休みとなります。試合ができる広さの部屋がほかにないためです。§137§ 【5】その料金は会員の皆様の9月の明細書で§138§。施設の改善の間、ご辛抱いただきありがとうございます。",
      "gloss": [
        {
          "w": "gymnasium",
          "m": "体育館"
        },
        {
          "w": "be closed",
          "m": "閉鎖される"
        },
        {
          "w": "wooden floor",
          "m": "木の床"
        },
        {
          "w": "refinish",
          "m": "(床・家具など)の表面を再仕上げする"
        },
        {
          "w": "sand",
          "m": "~にやすりをかける、~を研磨する",
          "star": "★名詞の「砂」ではなく動詞"
        },
        {
          "w": "surface",
          "m": "表面"
        },
        {
          "w": "apply",
          "m": "(塗料など)を塗る"
        },
        {
          "w": "protective coating",
          "m": "保護コーティング"
        },
        {
          "w": "group fitness class",
          "m": "グループで行うフィットネスのクラス"
        },
        {
          "w": "normally",
          "m": "通常は"
        },
        {
          "w": "meet",
          "m": "(授業・会が)開かれる"
        },
        {
          "w": "league",
          "m": "リーグ"
        },
        {
          "w": "take a break",
          "m": "休止する、休みを取る"
        },
        {
          "w": "large enough for ~",
          "m": "~に十分な広さの"
        },
        {
          "w": "reflect",
          "m": "~を反映する"
        },
        {
          "w": "fee",
          "m": "料金、会費"
        },
        {
          "w": "statement",
          "m": "明細書、利用明細"
        },
        {
          "w": "patience",
          "m": "辛抱、忍耐"
        },
        {
          "w": "facilities",
          "m": "施設、設備"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は全て動詞の過去分詞で、will be ~ed の受け身で床がどうされるかを表す。空所を含む文は「この期間中、木の床が～される」。次の文の【2】で「作業員が古い表面を削り、新しい保護コーティングを塗る」と具体的な作業を説明している。表面を削って塗り直すことは「再仕上げする」refinish にあたる。よって、(C)が正解。 sand「~にやすりをかける」 protective coating「保護コーティング」",
          "choices": [
            {
              "label": "A",
              "jp": "拡張される",
              "why": "床を広げる工事なら、表面を削って塗るという【2】の作業内容と合わない。"
            },
            {
              "label": "B",
              "jp": "取り替えられる",
              "why": "【2】では古い床の表面を削っており、床そのものは残している。新しい床に替えるのではない。"
            },
            {
              "label": "C",
              "jp": "再仕上げされる"
            },
            {
              "label": "D",
              "jp": "移設される",
              "why": "床を別の場所へ移すことになり、【2】の作業内容と合わない。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は全て文と文をつなぐ語。空所の前の【3】は「グループクラスはスタジオBに移って続く」、空所の後の【4】は「バスケットボールリーグは2週間休みになる。ほかに試合ができる広さの部屋がないため」。場所を移して続けられる活動と、止まってしまう活動が対比されているので、逆接の However「しかし」が入る。よって、(A)が正解。 take a break「休止する」",
          "choices": [
            {
              "label": "A",
              "jp": "しかしながら"
            },
            {
              "label": "B",
              "jp": "同様に",
              "why": "Likewise は同じ内容を並べるときに使う。続くクラスと休止するリーグは逆の内容なので合わない。"
            },
            {
              "label": "C",
              "jp": "したがって",
              "why": "Therefore は前が理由、後が結果のときに使う。クラスの移動はリーグ休止の理由ではなく、休止の理由は since 以下にある。"
            },
            {
              "label": "D",
              "jp": "例えば",
              "why": "For example は前の文の具体例を示す語。リーグの休止はクラスの移動の例ではない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "空所の前の【4】で、バスケットボールリーグが2週間休みになると述べている。空所の後の【5】は「その料金は9月の明細書で～される」。(C)「これを反映して、8月のリーグ費は減額されます」を入れると、this が【4】の2週間の休止を受け、【5】の The fee が減額されるリーグ費を指す流れができる。休みの分だけ料金が下がり、その差が翌月の明細に出るという筋が通る。よって、(C)が正解。 reflect「~を反映する」",
          "choices": [
            {
              "label": "A",
              "jp": "そのリーグは地元住民のグループが始めました。",
              "why": "リーグの由来の話で、【5】の The fee が指す料金が出てこず、話がつながらない。"
            },
            {
              "label": "B",
              "jp": "試合は月を通して通常どおり続きます。",
              "why": "直前の【4】で2週間休止すると述べており、矛盾する。"
            },
            {
              "label": "C",
              "jp": "これを反映して、8月のリーグ費は減額されます。"
            },
            {
              "label": "D",
              "jp": "新しいバスケットゴールが昨年の春に設置されました。",
              "why": "過去の設備の話で、閉鎖中の対応にも【5】の料金にもつながらない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "選択肢は動詞 adjust の変化形と派生語。空所を含む【5】の文は The fee will be ～ on members' September statements。主語の The fee(料金)は調整される側なので、be 動詞の後に過去分詞を置いて受け身の will be adjusted「調整される」とする。前の文の減額を受けて「その料金は9月の明細書で調整される」となり、意味が通る。よって、(D)が正解。 statement「明細書」",
          "choices": [
            {
              "label": "A",
              "jp": "調整している(現在分詞)",
              "why": "will be adjusting は進行形で「料金が何かを調整している」ことになり、主語と合わない。"
            },
            {
              "label": "B",
              "jp": "調整する(動詞の原形)",
              "why": "be 動詞の直後に動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "調整(名詞)",
              "why": "名詞を置くと「料金が調整そのものである」ことになり、意味が通らない。"
            },
            {
              "label": "D",
              "jp": "調整される(過去分詞)"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "Shoreline Ferry Adds Evening Trips\n\n【1】PORTLAND (October 14) — Shoreline Ferry Company will add two evening departures to its island route next month. The decision follows a passenger survey that the company §139§ 【2】over the summer. More than 60 percent of regular riders said they wanted later return trips from the island. 【3】Many of them work at shops that stay open past 6:00 P.M., when the last ferry leaves. §140§ 【4】It is also expected to bring more evening visitors to local businesses.\n\n【5】The company will hire four additional crew members to §141§ the extra trips. 【6】The change was approved after careful §142§ of the survey results, according to operations manager Grace Tan.",
      "bodyJp": "Shoreline Ferry が夜の便を追加\n\n【1】ポートランド(10月14日)— Shoreline Ferry Company は来月、島への航路に夜の出発便を2便追加する。この決定は、同社が【2】夏の間に§139§乗客調査を受けたものだ。定期利用者の60パーセント以上が、島からの帰りの便をもっと遅い時間にしてほしいと答えた。【3】その多くは午後6時を過ぎても営業している店で働いているが、最終フェリーはその午後6時に出てしまう。§140§ 【4】それはまた、地元の店に夜の来訪者を増やすことも見込まれている。\n\n【5】同社は増える便を§141§ために、乗組員を4人追加で雇う。【6】運航部長の Grace Tan さんによると、この変更は調査結果を慎重に§142§したうえで承認された。",
      "gloss": [
        {
          "w": "add",
          "m": "~を追加する"
        },
        {
          "w": "departure",
          "m": "出発便"
        },
        {
          "w": "route",
          "m": "航路、路線"
        },
        {
          "w": "follow",
          "m": "~の後に続く、~を受ける"
        },
        {
          "w": "passenger survey",
          "m": "乗客調査"
        },
        {
          "w": "conduct",
          "m": "(調査など)を行う"
        },
        {
          "w": "regular rider",
          "m": "定期利用者"
        },
        {
          "w": "return trip",
          "m": "帰りの便"
        },
        {
          "w": "stay open",
          "m": "営業を続ける"
        },
        {
          "w": "past ~",
          "m": "~を過ぎて"
        },
        {
          "w": "commute",
          "m": "通勤"
        },
        {
          "w": "be expected to ~",
          "m": "~すると見込まれる"
        },
        {
          "w": "local business",
          "m": "地元の店、地元企業"
        },
        {
          "w": "hire",
          "m": "~を雇う"
        },
        {
          "w": "additional",
          "m": "追加の"
        },
        {
          "w": "crew member",
          "m": "乗組員"
        },
        {
          "w": "operate",
          "m": "(便など)を運航する、運行する"
        },
        {
          "w": "approve",
          "m": "~を承認する"
        },
        {
          "w": "consideration",
          "m": "検討、考慮"
        },
        {
          "w": "operations manager",
          "m": "運航部長、業務部長"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は動詞 conduct のさまざまな形。空所は a passenger survey を説明する関係詞節 that the company ～ の述語動詞にあたる。【2】に over the summer(夏の間に)とあり、記事の日付は【1】の10月14日なので、調査はすでに終わった過去のこと。過去形の conducted を入れると「同社が夏の間に行った乗客調査」となり、決定の根拠という文意にも合う。よって、(B)が正解。 conduct a survey「調査を行う」",
          "choices": [
            {
              "label": "A",
              "jp": "行う予定である(未来を表す形)",
              "why": "未来の形では、決定の根拠となった調査がまだ行われていないことになり、【2】の over the summer とも合わない。"
            },
            {
              "label": "B",
              "jp": "行った(過去形)"
            },
            {
              "label": "C",
              "jp": "行っている(現在進行形)",
              "why": "現在進行中を表し、10月の時点で夏に終わった調査には使えない。"
            },
            {
              "label": "D",
              "jp": "行う(現在形)",
              "why": "現在形は習慣や現在の事実を表す。決定の根拠となった一度きりの過去の調査には合わない。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "空所の前の【3】は「定期利用者の多くは午後6時を過ぎても営業する店で働いているが、最終便は6時に出る」。空所の後の【4】は「それはまた、地元の店に夜の来訪者を増やすことも見込まれる」。(D)「新しい時刻表で彼らの通勤はずっと楽になるはずだ」を入れると、their が【3】の店で働く人々を受け、【4】の It が新しい時刻表を指し、also で効果をもう一つ足す流れができる。よって、(D)が正解。 commute「通勤」",
          "choices": [
            {
              "label": "A",
              "jp": "乗客は券をオンラインでもターミナルでも買える。",
              "why": "券の買い方の話で、【4】の It と also が受ける内容にならない。"
            },
            {
              "label": "B",
              "jp": "運賃は過去1年で2回値上がりした。",
              "why": "運賃の話は夜の便の追加という記事の流れから外れ、【4】の also が何に効果を足すのか分からなくなる。"
            },
            {
              "label": "C",
              "jp": "フェリーはこれからも午後6時で運航を終える。",
              "why": "夜の出発便を2便追加するという記事の内容と矛盾する。"
            },
            {
              "label": "D",
              "jp": "新しい時刻表で彼らの通勤はずっと楽になるはずだ。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は全て動詞の原形。【5】の文は「同社は増える便を～するために、乗組員を4人追加で雇う」。to 以下は乗組員を雇う目的で、目的語は the extra trips(増える便)。乗組員が便に対してすることは、船を動かすことなので、「(便を)運航する」operate が入る。よって、(B)が正解。 additional「追加の」 crew member「乗組員」",
          "choices": [
            {
              "label": "A",
              "jp": "~を占める",
              "why": "occupy は場所や時間を占めるという意味で、乗組員が便に対して行う仕事を表さない。"
            },
            {
              "label": "B",
              "jp": "~を運航する"
            },
            {
              "label": "C",
              "jp": "~を入れる、~を認める",
              "why": "admit は人を中に入れる、事実を認めるという意味で、the extra trips を目的語にとっても意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~を承認する",
              "why": "承認は【6】で会社が変更に対して行ったこととして出てくる。新たに雇う乗組員が便を承認するのではない。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は consider の派生語。空所は前置詞 after の後で形容詞 careful に修飾され、後ろに of the survey results が続く。形容詞に修飾され、of 句を伴って前置詞の目的語になるのは名詞なので、consideration「検討」が入る。after careful consideration of ～ で「～を慎重に検討したうえで」となり、【6】の文の意味が通る。よって、(A)が正解。 according to ～「～によると」",
          "choices": [
            {
              "label": "A",
              "jp": "検討(名詞)"
            },
            {
              "label": "B",
              "jp": "思いやりのある(形容詞)",
              "why": "形容詞が2つ並ぶだけで名詞がなく、前置詞 after の目的語にならない。"
            },
            {
              "label": "C",
              "jp": "かなり(副詞)",
              "why": "副詞は形容詞 careful の後ろで名詞の働きをしない。"
            },
            {
              "label": "D",
              "jp": "~を考慮する(動詞)",
              "why": "動詞の原形は形容詞 careful に修飾されず、after の目的語にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "To: All Employees\nFrom: Lena Okoye, Facilities Manager\nDate: 【1】April 22\nSubject: Parking during construction\n\n【2】Construction of our new storage building will begin on the east side of the property on May 6. The visitor parking lot there §143§ 【3】until the work is finished in August. To provide §144§ spaces for visitors, 【4】we have marked twenty spots in the north lot with blue signs. 【5】Employees should not park in these spots at any time. §145§ 【6】That lot usually fills up by 9:00 A.M., however. §146§, 【7】we encourage you to share rides with coworkers whenever you can. Thank you for your cooperation.",
      "bodyJp": "宛先: 全従業員\n差出人: Lena Okoye、施設管理部長\n日付: 【1】4月22日\n件名: 工事期間中の駐車について\n\n【2】敷地の東側で、新しい倉庫棟の建設が5月6日に始まります。そこにある来客用駐車場は、【3】8月に工事が終わるまで§143§。来客用に§144§区画を確保するため、【4】北駐車場の20台分に青い標識で印をつけました。【5】従業員はいかなる時もこれらの区画に駐車しないでください。§145§ 【6】ただし、その駐車場は普段、午前9時までに満車になります。§146§、【7】できる限り同僚と相乗りしていただくようお願いします。ご協力ありがとうございます。",
      "gloss": [
        {
          "w": "facilities manager",
          "m": "施設管理部長、施設管理責任者"
        },
        {
          "w": "construction",
          "m": "建設、工事"
        },
        {
          "w": "storage building",
          "m": "倉庫棟"
        },
        {
          "w": "property",
          "m": "敷地、所有地"
        },
        {
          "w": "visitor parking lot",
          "m": "来客用駐車場"
        },
        {
          "w": "provide",
          "m": "~を用意する、提供する"
        },
        {
          "w": "additional",
          "m": "追加の"
        },
        {
          "w": "space",
          "m": "(駐車の)区画、スペース"
        },
        {
          "w": "mark",
          "m": "~に印をつける"
        },
        {
          "w": "spot",
          "m": "(駐車の)区画"
        },
        {
          "w": "lot",
          "m": "駐車場",
          "star": "★ parking lot の略"
        },
        {
          "w": "at any time",
          "m": "いかなる時も"
        },
        {
          "w": "instead",
          "m": "代わりに"
        },
        {
          "w": "cafeteria",
          "m": "社員食堂"
        },
        {
          "w": "fill up",
          "m": "満杯になる"
        },
        {
          "w": "encourage ~ to ...",
          "m": "~に…するよう勧める"
        },
        {
          "w": "share rides",
          "m": "相乗りする"
        },
        {
          "w": "coworker",
          "m": "同僚"
        },
        {
          "w": "cooperation",
          "m": "協力"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は動詞 close のさまざまな形。宛名と署名を確認すると、施設管理部長から全従業員へのメモで、日付は【1】の4月22日。【2】で工事は5月6日に始まるとあり、空所を含む文は「そこの来客用駐車場は【3】8月に工事が終わるまで～」。駐車場の閉鎖はこれから起きることなので、未来を表す will close が適切で、until 以下の「工事が終わるまで」とも合う。よって、(C)が正解。 storage building「倉庫棟」",
          "choices": [
            {
              "label": "A",
              "jp": "閉まった(現在完了形)",
              "why": "現在完了形では4月22日の時点ですでに閉まったことになり、5月6日に始まる工事と合わない。"
            },
            {
              "label": "B",
              "jp": "閉まった(過去形)",
              "why": "過去形では閉鎖が済んだことになり、これから始まる工事の案内と合わない。"
            },
            {
              "label": "C",
              "jp": "閉まる(未来を表す形)"
            },
            {
              "label": "D",
              "jp": "閉まりつつあった(過去進行形)",
              "why": "過去のある時点で進行中だった動作を表し、これから先の工事期間の話に合わない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は add の派生語。空所は動詞 provide の後、名詞 spaces の前にあり、名詞を修飾する形容詞が入る。additional「追加の」を入れると「来客用に追加の区画を確保するため」となる。【3】で東側の来客用駐車場が閉まるので、その代わりの区画を【4】で北駐車場に用意したという流れに合う。よって、(D)が正解。 mark「~に印をつける」",
          "choices": [
            {
              "label": "A",
              "jp": "~を加える(動詞)",
              "why": "動詞の原形は名詞 spaces を前から修飾できない。"
            },
            {
              "label": "B",
              "jp": "追加(名詞)",
              "why": "名詞を置くと addition spaces となり、spaces を修飾する形にならない。"
            },
            {
              "label": "C",
              "jp": "さらに(副詞)",
              "why": "副詞は名詞 spaces を修飾できない。"
            },
            {
              "label": "D",
              "jp": "追加の(形容詞)"
            }
          ]
        },
        {
          "no": 145,
          "correct": "空所の前の【5】は「従業員はいかなる時もこれらの区画に駐車しないこと」。空所の後の【6】は「ただし、その駐車場は普段午前9時までに満車になる」。(B)「代わりに、食堂の裏の従業員用駐車場を使ってください」を入れると、Instead が【5】の禁止を受けて代わりの場所を示し、【6】の That lot がその従業員用駐車場を指す。満車になるから相乗りを勧めるという【7】にも続く。よって、(B)が正解。 cafeteria「社員食堂」",
          "choices": [
            {
              "label": "A",
              "jp": "従業員は午後5時以降はこれらの区画を使ってかまいません。",
              "why": "直前の【5】の at any time(いかなる時も)と矛盾する。"
            },
            {
              "label": "B",
              "jp": "代わりに、食堂の裏の従業員用駐車場を使ってください。"
            },
            {
              "label": "C",
              "jp": "新しい建物は予備部品の保管に使われます。",
              "why": "建物の用途の話で、【6】の That lot が指す駐車場が出てこない。"
            },
            {
              "label": "D",
              "jp": "建設会社は市に計画書を提出しました。",
              "why": "工事の手続きの話で、【6】の That lot が受ける駐車場がない。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は全て文と文をつなぐ語。空所の前の【6】は「その駐車場は普段午前9時までに満車になる」、空所の後の【7】は「できる限り同僚と相乗りするようお願いする」。駐車場がすぐ埋まることが理由で、相乗りの依頼がその結論にあたるので、因果を示す Therefore「したがって」が入る。よって、(A)が正解。 fill up「満杯になる」 share rides「相乗りする」",
          "choices": [
            {
              "label": "A",
              "jp": "したがって"
            },
            {
              "label": "B",
              "jp": "さもないと",
              "why": "Otherwise は「そうしなければ」の意味で、満車になるという事実と相乗りの依頼をつなげられない。"
            },
            {
              "label": "C",
              "jp": "それにもかかわらず",
              "why": "Nevertheless は前の内容に反する結果を述べるときに使う。満車だから相乗りを勧めるのは自然な帰結で、逆接ではない。"
            },
            {
              "label": "D",
              "jp": "同様に",
              "why": "Similarly は同じ種類の内容を並べる語。駐車場の状況と相乗りの依頼は同じ種類の内容ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Study Rooms\n\nValley Public Library\n\n【1】Beginning on Monday, June 1, all study rooms on the second floor must be reserved in advance. 【2】Reservations can be made on our Web site or at the information desk. 【3】Each room may be booked for up to two hours a day. Groups of three or more people will be given priority. 【4】Rooms that are not in use fifteen minutes after a booking begins will be released to other visitors. 【5】Please note that a valid library card is required for every reservation.",
      "bodyJp": "自習室\n\nValley Public Library\n\n【1】6月1日の月曜日から、2階のすべての自習室は事前の予約が必要になります。【2】予約は当館のウェブサイトまたは案内カウンターでできます。【3】各部屋の予約は1日最大2時間までです。3人以上のグループが優先されます。【4】予約開始から15分たっても使われていない部屋は、ほかの来館者に開放されます。【5】なお、予約にはすべて有効な図書館カードが必要です。",
      "gloss": [
        {
          "w": "study room",
          "m": "自習室"
        },
        {
          "w": "public library",
          "m": "公立図書館"
        },
        {
          "w": "beginning on ~",
          "m": "~から、~以降"
        },
        {
          "w": "reserve",
          "m": "~を予約する"
        },
        {
          "w": "in advance",
          "m": "事前に"
        },
        {
          "w": "reservation",
          "m": "予約"
        },
        {
          "w": "information desk",
          "m": "案内カウンター"
        },
        {
          "w": "book",
          "m": "~を予約する",
          "star": "★動詞の book は「予約する」"
        },
        {
          "w": "up to ~",
          "m": "最大~まで"
        },
        {
          "w": "priority",
          "m": "優先"
        },
        {
          "w": "in use",
          "m": "使用中で"
        },
        {
          "w": "release",
          "m": "~を開放する、手放す"
        },
        {
          "w": "visitor",
          "m": "来館者"
        },
        {
          "w": "note that ~",
          "m": "~に注意する"
        },
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "library card",
          "m": "図書館カード、利用者カード"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "このお知らせの目的は何か。",
          "correct": "図書館から利用者へのお知らせ。【1】で6月1日から2階の自習室はすべて事前の予約が必要になると告げ、続く【2】で予約の方法、【3】で1日2時間の上限、【4】で予約開始から15分使われない部屋の扱いを説明している。部屋の使い方の新しい決まりを伝えることが目的だと分かる。must be reserved in advance 以下の決まりを、選択肢では new booking rules とまとめて言い換えている。よって、(A)が正解。 in advance「事前に」 book「~を予約する」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい予約の決まりを説明すること"
            },
            {
              "label": "B",
              "jp": "新しい自習室を知らせること",
              "why": "自習室は2階に以前からある部屋で、新しくできたとは書かれていない。study rooms という語に惑わされないよう注意。"
            },
            {
              "label": "C",
              "jp": "フロアの閉鎖を報告すること",
              "why": "【1】の second floor は自習室のある場所として出てくるだけで、閉鎖の話は見当たらない。"
            },
            {
              "label": "D",
              "jp": "図書館カードを宣伝すること",
              "why": "【5】の library card は予約に必要なものとして挙げられているだけで、作るよう勧めてはいない。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "予約の開始後すぐに使われていない部屋はどうなるか。",
          "correct": "【4】に「予約開始から15分たっても使われていない部屋は、ほかの来館者に開放される」とある。設問の not used soon after a booking begins は本文の not in use fifteen minutes after a booking begins を言い換えたもの。その文の後半 will be released to other visitors を、選択肢では offered to others と言い換えている。よって、(D)が正解。 release「~を開放する、手放す」",
          "choices": [
            {
              "label": "A",
              "jp": "清掃のために閉められる。",
              "why": "清掃についての言及はない。部屋は閉められるのではなく、ほかの人に回される。"
            },
            {
              "label": "B",
              "jp": "料金が請求される。",
              "why": "料金については本文に言及がない。"
            },
            {
              "label": "C",
              "jp": "2時間確保される。",
              "why": "【3】の two hours は1日に予約できる上限で、部屋を取っておく時間ではない。数字に惑わされないよう注意。"
            },
            {
              "label": "D",
              "jp": "ほかの人に提供される。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Sam Young (2:05 P.M.)\nHi, this is Sam from Trident Courier. I'm downstairs.\n\nMegan Wells (2:06 P.M.)\nThanks. 【1】The package for the city office isn't sealed yet.\n\nSam Young (2:07 P.M.)\n【2】No problem. I have another pickup on this block.\n\nMegan Wells (2:08 P.M.)\n【3】Then could you come back in about twenty minutes?\n\nSam Young (2:09 P.M.)\nSure. Should I collect it at the front desk?\n\nMegan Wells (2:10 P.M.)\nYes. It'll be in a large blue envelope.\n\nSam Young (2:31 P.M.)\nSorry, traffic was heavy. 【4】I'm parked outside the main entrance.\n\nMegan Wells (2:32 P.M.)\n【5】No need to come in. I'll bring it down now.",
      "bodyJp": "Sam Young (午後2時05分)\nこんにちは、Trident Courier の Sam です。今、下に着いています。\n\nMegan Wells (午後2時06分)\nありがとうございます。【1】市役所宛ての荷物がまだ封をしていないんです。\n\nSam Young (午後2時07分)\n【2】大丈夫ですよ。このブロックにもう1件集荷があるので。\n\nMegan Wells (午後2時08分)\n【3】では、20分ほどしたらまた来ていただけますか。\n\nSam Young (午後2時09分)\nわかりました。受付で受け取ればいいですか。\n\nMegan Wells (午後2時10分)\nはい。大きな青い封筒に入れておきます。\n\nSam Young (午後2時31分)\n遅くなってすみません、道が混んでいました。【4】正面入口の外に車を止めています。\n\nMegan Wells (午後2時32分)\n【5】中まで来なくて大丈夫です。今から下に持っていきます。",
      "gloss": [
        {
          "w": "courier",
          "m": "宅配便業者、運送会社"
        },
        {
          "w": "downstairs",
          "m": "下の階に"
        },
        {
          "w": "package",
          "m": "荷物、小包"
        },
        {
          "w": "city office",
          "m": "市役所"
        },
        {
          "w": "seal",
          "m": "~に封をする"
        },
        {
          "w": "pickup",
          "m": "集荷"
        },
        {
          "w": "block",
          "m": "(市街地の)区画、ブロック"
        },
        {
          "w": "come back",
          "m": "戻って来る"
        },
        {
          "w": "collect",
          "m": "~を受け取る、回収する"
        },
        {
          "w": "front desk",
          "m": "受付"
        },
        {
          "w": "envelope",
          "m": "封筒"
        },
        {
          "w": "traffic",
          "m": "交通量、道の混雑"
        },
        {
          "w": "park",
          "m": "駐車する"
        },
        {
          "w": "main entrance",
          "m": "正面入口"
        },
        {
          "w": "bring ~ down",
          "m": "~を下に持って行く"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "午後2時07分に、Youngさんは \"No problem\" という発言で、何を意図していると考えられるか。",
          "correct": "運送会社の Young さんと、荷物を出す側の Wells さんのやり取り。直前の【1】で Wells さんが「市役所宛ての荷物がまだ封をしていない」と、すぐには渡せないことを伝えている。それに対して Young さんは【2】で「大丈夫」と答え、続けて「このブロックにもう1件集荷がある」と書いている。先に別の集荷を済ませ、あとで荷物を取りに戻れるという意味だと考えられる。実際に【3】で20分後に戻る段取りが決まる。よって、(D)が正解。 pickup「集荷」 seal「~に封をする」",
          "choices": [
            {
              "label": "A",
              "jp": "彼は今日ほかに立ち寄る先がない。",
              "why": "【2】で another pickup(もう1件の集荷)があると書いており、逆の内容。"
            },
            {
              "label": "B",
              "jp": "彼はすでに荷物に封をした。",
              "why": "封をしていないのは Wells さんの側の荷物で、Young さんが封をしたのではない。sealed という語に惑わされないよう注意。"
            },
            {
              "label": "C",
              "jp": "彼は先に市役所へ行く。",
              "why": "city office は荷物の届け先として出てくるだけで、先に立ち寄るという話はない。"
            },
            {
              "label": "D",
              "jp": "彼はあとで荷物を取りに戻れる。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "Wellsさんは次に何をすると考えられるか。",
          "correct": "午後2時31分の【4】で Young さんが「正面入口の外に車を止めている」と書き、Wells さんは【5】で「中まで来なくて大丈夫。今から下に持っていく」と返している。荷物を自分で建物の外まで持って出ると判断できる。本文の I'll bring it down now を、選択肢では Take a package outside と言い換えている。よって、(B)が正解。 main entrance「正面入口」",
          "choices": [
            {
              "label": "A",
              "jp": "受付で待つ",
              "why": "受付で受け取るのは午後2時09分から10分に決めた最初の段取りで、【5】で Wells さんが自分で持って下りることに変わった。"
            },
            {
              "label": "B",
              "jp": "荷物を外へ持って行く"
            },
            {
              "label": "C",
              "jp": "運送会社に電話する",
              "why": "運送会社に電話するという話は出てこない。courier という語から連想しないよう注意。"
            },
            {
              "label": "D",
              "jp": "2つ目の封筒を用意する",
              "why": "封筒は大きな青い封筒1つの話しか出てこない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "To: Rachel Zimmer <rzimmer@thornfieldgarden.com>\nFrom: Greg Dunn <gdunn@vistatranslation.com>\nDate: September 18\nSubject: Your translation request\n\nDear Ms. Zimmer,\n\n【1】Thank you for sending the assembly instructions for your new line of garden sprinklers. We have reviewed the files, and 【2】our team can complete the Spanish and French versions by October 3.\n\n【3】Because the instructions contain many technical terms, 【4】it would help us to have any word lists that your company used in earlier projects. They will allow us to keep the wording consistent with your other product guides.\n\n【5】Our estimate of $640 is attached. 【6】Once you approve it, we will begin work on the following business day.\n\nBest regards,\n\nGreg Dunn\nProject Coordinator, Vista Translation Services",
      "bodyJp": "宛先: Rachel Zimmer <rzimmer@thornfieldgarden.com>\n差出人: Greg Dunn <gdunn@vistatranslation.com>\n日付: 9月18日\n件名: 翻訳のご依頼について\n\nZimmer様\n\n【1】貴社の新しい庭用スプリンクラーの製品群について、組み立て説明書をお送りいただきありがとうございます。ファイルを確認いたしましたところ、【2】当社のチームで10月3日までにスペイン語版とフランス語版を仕上げることができます。\n\n【3】説明書には専門用語が多く含まれているため、【4】貴社が以前のプロジェクトで使用した用語集があれば、いただけると助かります。それがあれば、貴社のほかの製品ガイドと表現の統一を保つことができます。\n\n【5】640ドルのお見積もりを添付いたしました。【6】ご承認いただければ、翌営業日に作業を開始いたします。\n\nよろしくお願いいたします。\n\nGreg Dunn\nVista Translation Services プロジェクトコーディネーター",
      "gloss": [
        {
          "w": "translation",
          "m": "翻訳"
        },
        {
          "w": "assembly instructions",
          "m": "組み立て説明書"
        },
        {
          "w": "line",
          "m": "(商品の)製品群、シリーズ"
        },
        {
          "w": "sprinkler",
          "m": "スプリンクラー、散水装置"
        },
        {
          "w": "review",
          "m": "~を確認する、検討する"
        },
        {
          "w": "version",
          "m": "(~語)版"
        },
        {
          "w": "technical term",
          "m": "専門用語"
        },
        {
          "w": "word list",
          "m": "用語集、単語リスト"
        },
        {
          "w": "consistent",
          "m": "一貫した、統一された"
        },
        {
          "w": "wording",
          "m": "言い回し、表現"
        },
        {
          "w": "product guide",
          "m": "製品ガイド"
        },
        {
          "w": "estimate",
          "m": "見積もり"
        },
        {
          "w": "attach",
          "m": "~を添付する"
        },
        {
          "w": "approve",
          "m": "~を承認する"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "project coordinator",
          "m": "プロジェクトコーディネーター、進行管理者"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "Dunnさんはなぜこのメールを送ったか。",
          "correct": "宛名と署名より、翻訳会社の Dunn さんから依頼主の Zimmer さんへのメールだと分かる。【1】で説明書を受け取った礼を述べ、【2】で10月3日までにスペイン語版とフランス語版を仕上げられると納期を示し、【5】【6】で見積もりと作業開始の時期を伝えている。依頼された翻訳の仕事の中身を確かめるメールだと判断できる。これらを選択肢では details of a job と一般化して言い換えている。よって、(B)が正解。 estimate「見積もり」",
          "choices": [
            {
              "label": "A",
              "jp": "支払いを求めるため",
              "why": "【5】の640ドルはこれから承認してもらう estimate(見積もり)で、支払いの請求ではない。"
            },
            {
              "label": "B",
              "jp": "仕事の詳細を確認するため"
            },
            {
              "label": "C",
              "jp": "スプリンクラーの注文について尋ねるため",
              "why": "garden sprinklers は翻訳する説明書の製品として出てくるだけで、注文の問い合わせではない。"
            },
            {
              "label": "D",
              "jp": "新しいサービスを紹介するため",
              "why": "スペイン語とフランス語は今回の依頼の訳出言語で、新しいサービスの紹介ではない。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "Dunnさんは Zimmerさんに何を送るよう求めているか。",
          "correct": "【3】で説明書に専門用語が多いと述べたうえで、【4】で「貴社が以前のプロジェクトで使用した用語集があれば助かる」と書いている。続く文で、それがあればほかの製品ガイドと表現をそろえられると理由も添えている。本文の word lists を、選択肢では Lists of terms と言い換えている。よって、(C)が正解。 technical term「専門用語」 consistent「一貫した」",
          "choices": [
            {
              "label": "A",
              "jp": "署名済みの契約書",
              "why": "契約書には言及がない。【6】で求めているのは見積もりの承認だけである。"
            },
            {
              "label": "B",
              "jp": "スプリンクラーの写真",
              "why": "製品の写真には触れていない。sprinklers という語に惑わされないよう注意。"
            },
            {
              "label": "C",
              "jp": "用語の一覧"
            },
            {
              "label": "D",
              "jp": "改訂版の説明書",
              "why": "説明書は【1】ですでに受け取っており、新しい版を求めてはいない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Upland Equipment Rental\n\nRental Invoice No. 3092\nCustomer: Carter Home Repair\n【1】Rental period: August 4-6\n\n| Item | Days | Amount |\n| Floor sander | 3 | $135.00 |\n| Extension ladder | 3 | $45.00 |\n| Sanding pads (pack of 10) | | $22.00 |\n【2】| Late return fee | | $30.00 |\n| Total | | $232.00 |\n\n【3】The floor sander was returned one day after the agreed date, so a late fee has been added. 【4】Your security deposit of $100 will be returned to your card within five business days. 【5】Please note that sanding pads cannot be returned once they have been opened.",
      "bodyJp": "Upland Equipment Rental\n\nレンタル請求書 No. 3092\n顧客: Carter Home Repair\n【1】レンタル期間: 8月4日~6日\n\n| 品目 | 日数 | 金額 |\n| 床用研磨機 | 3 | $135.00 |\n| 伸縮はしご | 3 | $45.00 |\n| 研磨パッド(10枚入り) | | $22.00 |\n【2】| 返却遅延料 | | $30.00 |\n| 合計 | | $232.00 |\n\n【3】床用研磨機が約束の日より1日遅れて返却されたため、遅延料を加算しています。【4】保証金100ドルは、5営業日以内にお客様のカードに返金されます。【5】なお、研磨パッドは開封後の返品はできませんのでご注意ください。",
      "gloss": [
        {
          "w": "equipment rental",
          "m": "機器レンタル"
        },
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "rental period",
          "m": "レンタル期間"
        },
        {
          "w": "item",
          "m": "品目"
        },
        {
          "w": "amount",
          "m": "金額"
        },
        {
          "w": "floor sander",
          "m": "床用研磨機"
        },
        {
          "w": "extension ladder",
          "m": "伸縮はしご"
        },
        {
          "w": "sanding pad",
          "m": "研磨パッド"
        },
        {
          "w": "pack of ~",
          "m": "~個入り"
        },
        {
          "w": "late return fee",
          "m": "返却遅延料"
        },
        {
          "w": "agreed date",
          "m": "約束の日、取り決めた日"
        },
        {
          "w": "security deposit",
          "m": "保証金、預かり金"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "return",
          "m": "~を返却する、返金する"
        },
        {
          "w": "once",
          "m": "いったん~すると",
          "star": "★接続詞の once"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "Carter Home Repair について何が示唆されているか。",
          "correct": "Upland Equipment Rental から顧客の Carter Home Repair への請求書。表の【2】に Late return fee(返却遅延料)が計上されており、表の下の【3】に「床用研磨機が約束の日より1日遅れて返却された」とある。借りた品物を約束より長く手元に置いていたと判断できる。returned one day after the agreed date を、選択肢では kept an item too long と言い換えている。よって、(A)が正解。 agreed「取り決めた」",
          "choices": [
            {
              "label": "A",
              "jp": "品物を長く持ちすぎた。"
            },
            {
              "label": "B",
              "jp": "いくつかのパッドを返却する。",
              "why": "【5】には開封したパッドは返品できないとあるだけで、返却する予定は示されていない。"
            },
            {
              "label": "C",
              "jp": "床用研磨機を購入した。",
              "why": "床用研磨機はレンタルした品物で、購入したのではない。"
            },
            {
              "label": "D",
              "jp": "1週間道具を借りた。",
              "why": "【1】のレンタル期間は8月4日から6日の3日間で、1週間ではない。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "請求書によると、5営業日以内に何が起こるか。",
          "correct": "設問の within five business days がそのまま出てくる【4】を確認する。「保証金100ドルは5営業日以内にお客様のカードに返金される」とある。本文の will be returned to your card を、選択肢では will be refunded と言い換えている。よって、(A)が正解。 security deposit「保証金」 business day「営業日」",
          "choices": [
            {
              "label": "A",
              "jp": "保証金が返金される。"
            },
            {
              "label": "B",
              "jp": "遅延料が請求される。",
              "why": "遅延料は【3】で has been added(すでに加算されている)とあり、これから請求されるのではない。"
            },
            {
              "label": "C",
              "jp": "はしごが引き取られる。",
              "why": "はしごは表の品目として出てくるだけで、引き取りの話はない。"
            },
            {
              "label": "D",
              "jp": "新しい請求書が送られる。",
              "why": "新しい請求書の送付には言及がない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Grooming Services\n\nhttps://www.tulipgrooming.com/services\nHome | Services | Prices | Contact\n\n【1】Tulip Lane Pet Grooming has cared for dogs and cats in Fresno since 2012. Our groomers are trained to keep animals calm and comfortable during every visit.\n\n【2】The Basic package includes a bath, nail trimming, and ear cleaning. 【3】The Full package adds a haircut and teeth brushing. 【4】Both packages are available from Tuesday to Saturday, and most appointments last between one and two hours.\n\n【5】We use only gentle shampoos, but owners may bring their own products if their pet has sensitive skin. 【6】Prices begin at $40 for Basic and $65 for Full, depending on the size of the animal. 【7】Customers who book five visits in advance will receive a sixth visit at no charge.\n\nTo make an appointment, use the form on the Contact page or call us during business hours.",
      "bodyJp": "トリミングサービス\n\nhttps://www.tulipgrooming.com/services\nホーム | サービス | 料金 | お問い合わせ\n\n【1】Tulip Lane Pet Grooming は2012年からフレズノで犬と猫のお手入れをしてきました。当店のトリマーは、毎回のご来店で動物が落ち着いて快適に過ごせるよう訓練を受けています。\n\n【2】ベーシックコースには、入浴、爪切り、耳掃除が含まれます。【3】フルコースではさらにカットと歯みがきが加わります。【4】どちらのコースも火曜日から土曜日までご利用いただけ、ほとんどのご予約は1時間から2時間ほどです。\n\n【5】当店では刺激の少ないシャンプーのみを使用していますが、ペットの肌が敏感な場合は、飼い主様ご自身の製品をお持ち込みいただけます。【6】料金は動物の大きさにより、ベーシックが40ドルから、フルが65ドルからです。【7】事前に5回分をご予約いただいたお客様は、6回目が無料になります。\n\nご予約は、お問い合わせページのフォームをご利用いただくか、営業時間内にお電話ください。",
      "gloss": [
        {
          "w": "grooming",
          "m": "(ペットの)トリミング、お手入れ"
        },
        {
          "w": "care for ~",
          "m": "~の世話をする"
        },
        {
          "w": "groomer",
          "m": "トリマー"
        },
        {
          "w": "calm",
          "m": "落ち着いた"
        },
        {
          "w": "package",
          "m": "(サービスの)コース、セット"
        },
        {
          "w": "nail trimming",
          "m": "爪切り"
        },
        {
          "w": "ear cleaning",
          "m": "耳掃除"
        },
        {
          "w": "haircut",
          "m": "カット、散髪"
        },
        {
          "w": "available",
          "m": "利用できる"
        },
        {
          "w": "appointment",
          "m": "予約"
        },
        {
          "w": "gentle",
          "m": "刺激の少ない、やさしい"
        },
        {
          "w": "sensitive skin",
          "m": "敏感肌"
        },
        {
          "w": "product",
          "m": "製品",
          "star": "★ここではシャンプーなどの手入れ用品"
        },
        {
          "w": "depending on ~",
          "m": "~によって"
        },
        {
          "w": "in advance",
          "m": "事前に"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "business hours",
          "m": "営業時間"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "ベーシックコースに含まれていないものは何か。",
          "correct": "ペットのトリミング店のウェブページ。【2】に「ベーシックコースには入浴、爪切り、耳掃除が含まれる」とあり、(B)(C)(D)はここで述べられている。一方カットは、【3】で「フルコースではさらにカットと歯みがきが加わる」と、上のコースで追加される内容として書かれている。ベーシックには含まれないと判断できる。本文の haircut を、選択肢では Cutting hair と言い換えている。よって、(A)が正解。 nail trimming「爪切り」",
          "choices": [
            {
              "label": "A",
              "jp": "毛をカットすること"
            },
            {
              "label": "B",
              "jp": "爪を切ること",
              "why": "【2】の nail trimming にあたり、ベーシックコースに含まれる。"
            },
            {
              "label": "C",
              "jp": "耳を掃除すること",
              "why": "【2】の ear cleaning にあたり、ベーシックコースに含まれる。"
            },
            {
              "label": "D",
              "jp": "入浴させること",
              "why": "【2】の a bath にあたり、ベーシックコースに含まれる。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "Tulip Lane Pet Grooming について何が示されているか。",
          "correct": "【5】に「刺激の少ないシャンプーのみを使っているが、ペットの肌が敏感な場合は飼い主自身の製品を持ち込める」とある。文の前半がシャンプーの話なので、their own products は飼い主が持参するシャンプーを指すと分かる。持ち込みを認めていると判断できる。may bring their own products を、選択肢では lets owners bring shampoo と言い換えている。よって、(C)が正解。 sensitive skin「敏感肌」",
          "choices": [
            {
              "label": "A",
              "jp": "日曜日も営業している。",
              "why": "【4】で利用できるのは Tuesday to Saturday(火曜日から土曜日)とあり、日曜日は含まれない。"
            },
            {
              "label": "B",
              "jp": "すべてのペットに同じ料金を請求する。",
              "why": "【6】に depending on the size of the animal(動物の大きさによる)とあり、料金は一律ではない。"
            },
            {
              "label": "C",
              "jp": "飼い主にシャンプーの持ち込みを認めている。"
            },
            {
              "label": "D",
              "jp": "ペットフードも販売している。",
              "why": "ペットフードの販売については言及がない。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "5回分を予約した客は何を受け取るか。",
          "correct": "設問の book five visits は【7】と同じ表現なので、その文の後半を確認する。「事前に5回分を予約した客は、6回目が無料になる」とある。a sixth visit at no charge を、選択肢では A free visit と言い換えている。よって、(B)が正解。 at no charge「無料で」 in advance「事前に」",
          "choices": [
            {
              "label": "A",
              "jp": "シャンプー1本",
              "why": "shampoo は【5】の持ち込みの話で出てくるだけで、特典としてもらえるものではない。"
            },
            {
              "label": "B",
              "jp": "無料の来店1回"
            },
            {
              "label": "C",
              "jp": "店のギフトカード",
              "why": "ギフトカードについては言及がない。"
            },
            {
              "label": "D",
              "jp": "商品の割引",
              "why": "商品の割引については書かれていない。products は【5】の持ち込み品の話である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "To: All Staff\nFrom: Anna Lindqvist, Office Manager\nDate: April 14\nRe: Ordering supplies\n\n【1】Starting May 1, all requests for office supplies will be placed through a new ordering page on the company intranet. 【2】Until now, staff members have filled out paper forms and left them in the tray outside my office. 【3】This process has often caused delays, and a few forms have been lost before they reached me.\n\n【4】The new page carries the full range of items from our supplier, Yardley Office Products, including paper, ink, and desk accessories. 【5】Each order will go directly to your department head for approval. Once an order is approved, the items should arrive within three business days.\n\n【6】A short training session on the new page will be held on April 28 at 2:00 P.M. in Conference Room B. 【7】Attendance is optional, but I recommend it for anyone who places orders regularly. 【8】Please note that paper forms will no longer be accepted after April 30.",
      "bodyJp": "宛先: 全従業員\n差出人: Anna Lindqvist、オフィスマネージャー\n日付: 4月14日\n件名: 備品の注文について\n\n【1】5月1日から、事務用品の注文はすべて、社内イントラネット上の新しい注文ページを通じて行うことになります。【2】これまでは、従業員の皆さんが紙の用紙に記入し、私のオフィスの外にあるトレーに置いていました。【3】この手順ではたびたび遅れが生じ、私の手元に届く前に紛失した用紙も何枚かありました。\n\n【4】新しいページでは、当社の納入業者である Yardley Office Products の全品目を取り扱っており、用紙、インク、デスク用品などがそろっています。【5】各注文は、承認のため所属部署の責任者に直接送られます。注文が承認されれば、品物は3営業日以内に届くはずです。\n\n【6】新しいページについての短い研修会を、4月28日午後2時から会議室Bで行います。【7】出席は任意ですが、定期的に注文をする方にはお勧めします。【8】なお、紙の用紙は4月30日を過ぎると受け付けられなくなります。",
      "gloss": [
        {
          "w": "office supplies",
          "m": "事務用品"
        },
        {
          "w": "place a request",
          "m": "依頼を出す",
          "star": "★ place an order で「注文する」"
        },
        {
          "w": "intranet",
          "m": "社内ネットワーク、イントラネット"
        },
        {
          "w": "fill out",
          "m": "(用紙)に記入する"
        },
        {
          "w": "form",
          "m": "用紙、書式"
        },
        {
          "w": "tray",
          "m": "トレー、書類受け"
        },
        {
          "w": "delay",
          "m": "遅れ"
        },
        {
          "w": "carry",
          "m": "(商品)を扱っている、置いている"
        },
        {
          "w": "full range of ~",
          "m": "~の全種類"
        },
        {
          "w": "supplier",
          "m": "納入業者、供給業者"
        },
        {
          "w": "desk accessories",
          "m": "デスク用品"
        },
        {
          "w": "department head",
          "m": "部署の責任者、部長"
        },
        {
          "w": "approval",
          "m": "承認"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "training session",
          "m": "研修会"
        },
        {
          "w": "attendance",
          "m": "出席"
        },
        {
          "w": "optional",
          "m": "任意の"
        },
        {
          "w": "no longer",
          "m": "もはや~ない"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "このメモの目的は何か。",
          "correct": "宛名と署名より、オフィスマネージャーの Lindqvist さんから全従業員へのメモだと分かる。【1】で「5月1日から事務用品の注文はすべて新しい注文ページを通じて行う」と告げ、【2】【3】でこれまでの紙の手順の問題点、【5】で承認の流れ、【6】で研修会を説明している。注文の手順が変わることを知らせるのが目的だと判断できる。これを選択肢では a new ordering process と一段上の語でまとめている。よって、(B)が正解。 intranet「社内ネットワーク」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい納入業者を発表すること",
              "why": "【4】の Yardley Office Products は our supplier(当社の納入業者)として出てくるだけで、新しい業者の紹介ではない。"
            },
            {
              "label": "B",
              "jp": "新しい注文の手順を紹介すること"
            },
            {
              "label": "C",
              "jp": "備品の不足を報告すること",
              "why": "品切れや在庫不足については書かれていない。supplies という語から連想しないよう注意。"
            },
            {
              "label": "D",
              "jp": "研修についての意見を求めること",
              "why": "研修会は【6】で開催が案内されているだけで、意見を求めてはいない。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "第2段落・1行目にある \"carries\" に最も意味が近いのは",
          "correct": "【4】の The new page carries the full range of items from our supplier は、新しいページが業者の全品目を「扱っている、取りそろえている」という意味。carry には「運ぶ」のほかに、店などが商品を「置いている、扱っている」という意味がある。主語が注文ページで、続けて paper, ink, and desk accessories と品目が並ぶことから、ここでは後者の意味だと判断できる。これに最も近いのは offers「~を提供する」。よって、(B)が正解。 full range of ~「~の全種類」",
          "choices": [
            {
              "label": "A",
              "jp": "~を持ち上げる",
              "why": "lifts は物を持ち上げるという carry の物理的な意味に近い語で、ページが品目を扱うという文脈に合わない。"
            },
            {
              "label": "B",
              "jp": "~を提供する"
            },
            {
              "label": "C",
              "jp": "~を請求する",
              "why": "charges は料金を請求するという意味で、品物を取りそろえる意味にはならない。"
            },
            {
              "label": "D",
              "jp": "~を支える",
              "why": "supports は重さを支える、支援するという意味で、ページが品目を扱うという文脈に合わない。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "研修会について何が示されているか。",
          "correct": "【6】で新しいページについての研修会を4月28日に会議室Bで行うと述べ、【7】で「出席は任意だが、定期的に注文する人には勧める」と書いている。本文の Attendance is optional を、選択肢では It is not required と言い換えている。よって、(C)が正解。 optional「任意の」 attendance「出席」",
          "choices": [
            {
              "label": "A",
              "jp": "5月1日に予定されている。",
              "why": "研修会は【6】の4月28日。5月1日は【1】で新しいページを使い始める日で、日付のすり替えに注意。"
            },
            {
              "label": "B",
              "jp": "納入業者が指導する。",
              "why": "研修を誰が行うかは書かれていない。業者は【4】で品目の提供元として出てくるだけである。"
            },
            {
              "label": "C",
              "jp": "必須ではない。"
            },
            {
              "label": "D",
              "jp": "部署の責任者だけが対象である。",
              "why": "department head は【5】で注文を承認する人として出てくるだけで、研修の対象者ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Whitman College Conference Center\nOpen House for Local Businesses\n\n【1】The Whitman College Conference Center invites local business owners and event planners to an open house on Friday, June 12, from 4:00 to 7:00 P.M. — [1] — 【2】Over the past six months, the second floor of our main hall has been completely renovated. 【3】It now includes four meeting rooms of different sizes and a lounge with free Wi-Fi. — [2] — 【4】Each of them can be arranged for presentations, training sessions, or small receptions.\n\n【5】During the open house, members of our events team will lead short tours every thirty minutes. 【6】Guests are also welcome to sample dishes from the campus dining service's new catering menu. — [3] — 【7】Guests who book an event before leaving the open house will receive 15 percent off the room rental fee for any date before the end of the year.\n\n【8】Space is limited, so please reply by June 5 to Sofia Moreau at 555-0148. — [4] — 【9】Free parking will be available in the visitor lot next to the hall.",
      "bodyJp": "Whitman College カンファレンスセンター\n地元企業向けオープンハウス\n\n【1】Whitman College カンファレンスセンターは、地元の事業主ならびにイベントプランナーの皆様を、6月12日金曜日午後4時から7時までのオープンハウスにご招待いたします。 — [1] — 【2】この6か月間で、本館の2階を全面的に改装しました。【3】現在は、広さの異なる4つの会議室と、無料Wi-Fiのあるラウンジを備えています。 — [2] — 【4】いずれも、プレゼンテーション、研修会、小規模なレセプションに合わせて配置を変えられます。\n\n【5】オープンハウスの間、当センターのイベントチームのスタッフが30分ごとに短い見学ツアーをご案内します。【6】キャンパスの食堂サービスによる新しいケータリングメニューの料理もご試食いただけます。 — [3] — 【7】オープンハウスからお帰りになる前にイベントをご予約いただいたお客様には、年内のどの日程でも会場使用料を15パーセント割引いたします。\n\n【8】定員に限りがございますので、6月5日までに Sofia Moreau(555-0148)までご返信ください。 — [4] — 【9】ホール隣の来客用駐車場を無料でご利用いただけます。",
      "gloss": [
        {
          "w": "conference center",
          "m": "会議場、カンファレンスセンター"
        },
        {
          "w": "open house",
          "m": "(施設の)一般公開、見学会"
        },
        {
          "w": "local business",
          "m": "地元企業"
        },
        {
          "w": "event planner",
          "m": "イベントの企画者"
        },
        {
          "w": "renovate",
          "m": "~を改装する"
        },
        {
          "w": "main hall",
          "m": "本館"
        },
        {
          "w": "lounge",
          "m": "ラウンジ、休憩室"
        },
        {
          "w": "arrange",
          "m": "~を配置する、準備する"
        },
        {
          "w": "reception",
          "m": "歓迎会、レセプション"
        },
        {
          "w": "lead a tour",
          "m": "見学ツアーを案内する"
        },
        {
          "w": "be welcome to ~",
          "m": "自由に~してよい"
        },
        {
          "w": "sample",
          "m": "~を試食する"
        },
        {
          "w": "dining service",
          "m": "食堂サービス"
        },
        {
          "w": "catering",
          "m": "ケータリング、仕出し"
        },
        {
          "w": "room rental fee",
          "m": "会場使用料"
        },
        {
          "w": "space is limited",
          "m": "定員に限りがある"
        },
        {
          "w": "reply",
          "m": "返信する"
        },
        {
          "w": "visitor lot",
          "m": "来客用駐車場"
        },
        {
          "w": "hold",
          "m": "~を収容する"
        },
        {
          "w": "up to ~",
          "m": "最大~まで"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "この招待状の目的は何か。",
          "correct": "カンファレンスセンターから地元企業に宛てた招待状。【1】でオープンハウスに招き、【2】で本館の2階を全面的に改装したこと、【3】で広さの異なる4つの会議室とラウンジができたことを紹介している。さらに【5】で見学ツアーを案内しており、改装した会議スペースを見てもらうことが目的だと判断できる。completely renovated された会議室を、選択肢では updated meeting spaces と言い換えている。よって、(D)が正解。 renovate「~を改装する」",
          "choices": [
            {
              "label": "A",
              "jp": "使用料の値上げを知らせるため",
              "why": "【7】は会場使用料の15パーセント割引の話で、値上げとは逆。"
            },
            {
              "label": "B",
              "jp": "記念日を祝うため",
              "why": "記念日や創立の話は出てこない。"
            },
            {
              "label": "C",
              "jp": "イベント担当マネージャーを紹介するため",
              "why": "events team は【5】で見学ツアーの案内役として出てくるだけで、新任者の紹介ではない。"
            },
            {
              "label": "D",
              "jp": "新しくなった会議スペースを見せるため"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "オープンハウスから帰る前にイベントを予約した来場者は何を受け取るか。",
          "correct": "設問の book an event before leaving the open house は【7】と同じ表現なので、その文の後半を確認する。「年内のどの日程でも会場使用料が15パーセント割引になる」とある。15 percent off the room rental fee を、選択肢では A reduced rental fee と言い換えている。よって、(C)が正解。 rental fee「使用料」",
          "choices": [
            {
              "label": "A",
              "jp": "無料の駐車券",
              "why": "【9】の無料駐車は来場者全員が使えるもので、予約の特典ではない。"
            },
            {
              "label": "B",
              "jp": "無料の団体での食事",
              "why": "料理は【6】で当日の試食として全員に出るだけで、予約者への特典の食事ではない。"
            },
            {
              "label": "C",
              "jp": "割引された使用料"
            },
            {
              "label": "D",
              "jp": "部屋のグレードアップ",
              "why": "部屋のグレードアップについては言及がない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「これらの部屋のうち最も大きいものは、最大80人を収容できます。」",
          "correct": "挿入文の these rooms(これらの部屋)は、直前に複数の部屋が挙がっていることを前提とする。【3】で「広さの異なる4つの会議室と、無料Wi-Fiのあるラウンジを備えている」と述べた直後の[2]に入れると、大きさの違う部屋のうち最大の部屋の収容人数を補う流れになる。続く【4】の Each of them can be arranged も同じ部屋の話を続けており、自然につながる。よって、(B)が正解。 hold「~を収容する」 up to ~「最大~まで」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前はオープンハウスの日時を述べただけで、まだ部屋が出てきていない。these rooms が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3]はケータリングの試食と予約の特典の間で、話題が料理と料金に移っている。部屋の収容人数を述べる位置ではない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]は返信の締め切りと駐車場の案内の間で、部屋の話とつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Western Road Freight to Open New Center\n\n【1】SACRAMENTO (May 20) — Western Road Freight announced on Monday that it will open a new distribution center in the northern part of the city this fall. 【2】The 12,000-square-meter building is now being constructed on the site of a former paper factory.\n\n【3】According to company president Peter Novak, the center will allow the firm to deliver to customers across the region in one day instead of two. \"Our current warehouse has simply run out of space,\" Mr. Novak said. 【4】\"The new location also puts us much closer to most of our largest clients.\"\n\n【5】The facility will be equipped with an automated sorting system and charging stations for the company's growing fleet of electric trucks. 【6】Western Road Freight expects to hire about 150 workers, including drivers, forklift operators, and office staff. Applications will be accepted through the company's Web site starting in July.\n\n【7】Local officials have welcomed the project. 【8】City council member Nadia Ortiz noted that the property has been empty for nearly ten years since the paper factory closed. \"This will bring jobs and new activity to a neighborhood that really needs both,\" she said.",
      "bodyJp": "Western Road Freight、新センターを開設へ\n\n【1】サクラメント(5月20日)— Western Road Freight は月曜日、この秋に市の北部に新しい物流センターを開設すると発表した。【2】床面積1万2,000平方メートルの建物は、かつての製紙工場の跡地で現在建設中である。\n\n【3】社長の Peter Novak さんによると、このセンターにより、同社は地域全体の顧客へ2日ではなく1日で配送できるようになる。「現在の倉庫は、とにかくもう空きがないのです」と Novak さんは述べた。【4】「新しい場所なら、当社の大口顧客の大半にもずっと近くなります」\n\n【5】この施設には、自動仕分けシステムと、同社が増やしている電気トラックのための充電設備が備えられる。【6】Western Road Freight は、運転手、フォークリフト作業員、事務職員を含め、約150人を雇用する見込みだ。応募は7月から同社のウェブサイトで受け付ける。\n\n【7】地元の関係者はこの計画を歓迎している。【8】市議会議員の Nadia Ortiz さんは、製紙工場の閉鎖以来、この土地は10年近く空いたままだったと指摘した。「この計画は、雇用と新たな活気の両方を本当に必要としている地域に、その両方をもたらしてくれるでしょう」と彼女は語った。",
      "gloss": [
        {
          "w": "freight",
          "m": "貨物輸送"
        },
        {
          "w": "distribution center",
          "m": "物流センター"
        },
        {
          "w": "square meter",
          "m": "平方メートル"
        },
        {
          "w": "site",
          "m": "用地、跡地"
        },
        {
          "w": "former",
          "m": "かつての、以前の"
        },
        {
          "w": "paper factory",
          "m": "製紙工場"
        },
        {
          "w": "region",
          "m": "地域"
        },
        {
          "w": "warehouse",
          "m": "倉庫"
        },
        {
          "w": "run out of space",
          "m": "場所が足りなくなる"
        },
        {
          "w": "client",
          "m": "顧客、取引先"
        },
        {
          "w": "facility",
          "m": "施設"
        },
        {
          "w": "be equipped with ~",
          "m": "~を備えている"
        },
        {
          "w": "automated",
          "m": "自動化された"
        },
        {
          "w": "sorting system",
          "m": "仕分けシステム"
        },
        {
          "w": "charging station",
          "m": "充電設備"
        },
        {
          "w": "fleet",
          "m": "(会社が保有する)車両全体",
          "star": "★ fleet of trucks で「保有トラック」"
        },
        {
          "w": "forklift operator",
          "m": "フォークリフト作業員"
        },
        {
          "w": "application",
          "m": "応募、申し込み"
        },
        {
          "w": "local official",
          "m": "地元の当局者"
        },
        {
          "w": "city council member",
          "m": "市議会議員"
        },
        {
          "w": "property",
          "m": "土地、物件"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "この記事は主に何についてのものか。",
          "correct": "【1】で始まる第1文で「Western Road Freight はこの秋、市の北部に新しい物流センターを開設すると発表した」と述べ、以降も【3】【4】で開設の利点、【5】【6】で設備と雇用、【7】【8】で地元の反応と、すべて新センターの話が続く。記事の主題は新しい物流センターだと分かる。a new distribution center を、選択肢では A company's new facility と一段上の語でまとめている。よって、(A)が正解。 distribution center「物流センター」",
          "choices": [
            {
              "label": "A",
              "jp": "ある会社の新しい施設"
            },
            {
              "label": "B",
              "jp": "配送会社どうしの合併",
              "why": "合併については言及がない。"
            },
            {
              "label": "C",
              "jp": "市の新しい交通政策",
              "why": "市の政策は出てこない。市議会議員は【8】で計画を歓迎する立場として登場するだけである。"
            },
            {
              "label": "D",
              "jp": "製紙工場の閉鎖",
              "why": "製紙工場は【2】【8】で建設地のかつての用途として出てくるだけで、記事の主題ではない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "Novakさんによると、新しい場所の利点の一つは何か。",
          "correct": "【3】で社長の Novak さんの発言が紹介され、【4】で「新しい場所なら当社の大口顧客の大半にもずっと近くなる」と述べている。本文の puts us much closer to most of our largest clients を、選択肢では It is near major clients と言い換えている。よって、(D)が正解。 client「顧客、取引先」",
          "choices": [
            {
              "label": "A",
              "jp": "店舗用のスペースがある。",
              "why": "店舗については言及がない。run out of space は今の倉庫についての発言で、新しい場所に店を置く話ではない。"
            },
            {
              "label": "B",
              "jp": "古い場所より費用が安い。",
              "why": "費用の比較は記事に出てこない。"
            },
            {
              "label": "C",
              "jp": "駅の隣にある。",
              "why": "駅については言及がない。"
            },
            {
              "label": "D",
              "jp": "主要な顧客の近くにある。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "新しいセンターについて述べられていないことは何か。",
          "correct": "NOT問題なので、各選択肢を本文と照らし合わせる。【5】に「自動仕分けシステム」と「電気トラックのための充電設備」があり、(A)と(D)はここで述べられている。【6】に「約150人を雇用する見込み」とあり、(C)も述べられている。【6】に office staff(事務職員)を雇うとはあるが、顧客サービスの窓口を設けるという記述はどこにも見当たらない。よって、(B)が正解。 automated「自動化された」 fleet「保有車両」",
          "choices": [
            {
              "label": "A",
              "jp": "自動化されたシステムを使う。",
              "why": "【5】の an automated sorting system に一致する。"
            },
            {
              "label": "B",
              "jp": "顧客サービスの事務所を設ける。"
            },
            {
              "label": "C",
              "jp": "約150人を雇用する。",
              "why": "【6】の expects to hire about 150 workers に一致する。"
            },
            {
              "label": "D",
              "jp": "充電設備を備える。",
              "why": "【5】の charging stations に一致する。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "センターが建設されている土地について何が示唆されているか。",
          "correct": "【2】で建物はかつての製紙工場の跡地に建設中とあり、【8】で市議会議員の Ortiz さんが「製紙工場の閉鎖以来、この土地は10年近く空いたままだった」と指摘している。長年使われていなかった土地だと判断できる。has been empty for nearly ten years を、選択肢では has been unused for years と言い換えている。よって、(D)が正解。 property「土地」 former「かつての」",
          "choices": [
            {
              "label": "A",
              "jp": "市が所有していた。",
              "why": "市議会議員は計画を歓迎する立場で出てくるだけで、市が土地の持ち主だとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "住民によって選ばれた。",
              "why": "住民が場所を選んだという記述はない。"
            },
            {
              "label": "C",
              "jp": "市の中心部にある。",
              "why": "【1】に the northern part of the city(市の北部)とあり、中心部ではない。"
            },
            {
              "label": "D",
              "jp": "何年も使われていなかった。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "To: Luis Ibarra <libarra@willowcafe.com>\nFrom: Laura Jensen <ljensen@yorkfurniture.com>\nDate: September 9\nSubject: Your order #5617\n\nDear Mr. Ibarra,\n\n【1】Thank you for your recent order of 40 dining chairs and 10 tables. 【2】I am writing to let you know about a delay with part of your order. — [1] — 【3】The tables are ready and will be delivered as scheduled on September 18. 【4】However, the chairs will not arrive at our warehouse until early October. — [2] — 【5】The factory that makes them had to stop work for two weeks because of a problem with its machinery.\n\n【6】I understand that you plan to reopen your café on September 20. — [3] — 【7】If that date cannot be changed, we can lend you 40 folding chairs at no charge until your order arrives. 【8】Alternatively, you may replace your order with a similar chair that we currently have in stock. 【9】I have attached photos and prices of three such models. — [4] —\n\n【10】Please let me know which option you prefer by Friday. I apologize for any inconvenience this may cause.\n\nSincerely,\n\nLaura Jensen\nCustomer Service, York Commercial Furniture",
      "bodyJp": "宛先: Luis Ibarra <libarra@willowcafe.com>\n差出人: Laura Jensen <ljensen@yorkfurniture.com>\n日付: 9月9日\n件名: ご注文 #5617 について\n\nIbarra様\n\n【1】このたびはダイニングチェア40脚とテーブル10台をご注文いただき、ありがとうございます。【2】ご注文の一部に遅れが出ていることをお知らせするため、ご連絡いたしました。 — [1] — 【3】テーブルは準備ができており、予定どおり9月18日にお届けします。【4】しかし、いすは10月上旬まで当社の倉庫に入荷しません。 — [2] — 【5】いすを製造している工場で機械に不具合が生じ、2週間作業を止めなければならなかったためです。\n\n【6】9月20日にカフェを再開されるご予定と伺っております。 — [3] — 【7】その日程が変更できない場合は、ご注文の品が届くまで、折りたたみいす40脚を無料でお貸しいたします。【8】あるいは、現在在庫のある同様のいすにご注文を変更していただくこともできます。【9】そうしたモデル3種類の写真と価格を添付いたしました。 — [4] —\n\n【10】どちらをご希望か、金曜日までにお知らせください。ご不便をおかけし、申し訳ございません。\n\n敬具\n\nLaura Jensen\nYork Commercial Furniture カスタマーサービス",
      "gloss": [
        {
          "w": "recent",
          "m": "最近の"
        },
        {
          "w": "dining chair",
          "m": "ダイニングチェア"
        },
        {
          "w": "delay",
          "m": "遅れ"
        },
        {
          "w": "as scheduled",
          "m": "予定どおりに"
        },
        {
          "w": "warehouse",
          "m": "倉庫"
        },
        {
          "w": "machinery",
          "m": "機械(類)"
        },
        {
          "w": "reopen",
          "m": "~を再開する"
        },
        {
          "w": "lend",
          "m": "~を貸す"
        },
        {
          "w": "folding chair",
          "m": "折りたたみいす"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "alternatively",
          "m": "あるいは、代わりに"
        },
        {
          "w": "replace A with B",
          "m": "AをBに替える"
        },
        {
          "w": "in stock",
          "m": "在庫があって"
        },
        {
          "w": "attach",
          "m": "~を添付する"
        },
        {
          "w": "model",
          "m": "型、モデル"
        },
        {
          "w": "prefer",
          "m": "~のほうを好む"
        },
        {
          "w": "inconvenience",
          "m": "不便、迷惑"
        },
        {
          "w": "match",
          "m": "~に合う"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "このメールはなぜ送られたか。",
          "correct": "宛名と署名より、家具会社の Jensen さんから、カフェを営む顧客の Ibarra さんへのメールだと分かる。【2】で「注文の一部に遅れが出ていることを知らせるために連絡した」と用件を述べ、【4】【5】でいすの入荷が遅れる事情、【7】【8】で対応策を示している。配送の遅れを説明することが目的だと判断できる。a delay with part of your order を、選択肢では a delay in a delivery と言い換えている。よって、(D)が正解。 as scheduled「予定どおりに」",
          "choices": [
            {
              "label": "A",
              "jp": "家具の代金を請求するため",
              "why": "支払いの請求については書かれていない。"
            },
            {
              "label": "B",
              "jp": "住所の変更を確認するため",
              "why": "住所の変更には言及がない。"
            },
            {
              "label": "C",
              "jp": "カフェの開店を知らせるため",
              "why": "【6】のカフェ再開は Ibarra さん側の予定として触れられているだけで、それを知らせるためのメールではない。"
            },
            {
              "label": "D",
              "jp": "配送の遅れを説明するため"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "テーブルについて何が示されているか。",
          "correct": "【3】に「テーブルは準備ができており、予定どおり9月18日に届ける」とある。遅れているのは【4】のいすだけで、テーブルは予定どおり届くと分かる。本文の will be delivered as scheduled を、選択肢では will arrive on time と言い換えている。よって、(C)が正解。 as scheduled「予定どおりに」",
          "choices": [
            {
              "label": "A",
              "jp": "輸送中に破損した。",
              "why": "破損については言及がない。"
            },
            {
              "label": "B",
              "jp": "在庫切れである。",
              "why": "【3】でテーブルは ready(準備ができている)とあり、逆の内容。【8】の in stock から作った引っかけに注意。"
            },
            {
              "label": "C",
              "jp": "予定どおりに届く。"
            },
            {
              "label": "D",
              "jp": "いすと一緒に届く。",
              "why": "テーブルは9月18日、いすは【4】で10月上旬の入荷とあり、別々に届く。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "Jensenさんは何をすることを申し出ているか。",
          "correct": "【7】に「その日程が変更できない場合は、注文の品が届くまで折りたたみいす40脚を無料で貸す」とある。lend you 40 folding chairs ... until your order arrives を、選択肢では Provide temporary seating と一段上の語で、at no charge を at no cost と言い換えている。よって、(B)が正解。 lend「~を貸す」 seating「座席、いす」",
          "choices": [
            {
              "label": "A",
              "jp": "テーブルの値段を下げる",
              "why": "テーブルの値引きの申し出はない。テーブルは予定どおり届く。"
            },
            {
              "label": "B",
              "jp": "一時的な座席を無料で用意する"
            },
            {
              "label": "C",
              "jp": "カフェの開店日を変更する",
              "why": "【6】【7】の開店日は Ibarra さん側の予定で、Jensen さんが変えると申し出たのではない。"
            },
            {
              "label": "D",
              "jp": "直接カフェを訪問する",
              "why": "訪問の申し出はない。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「そのうちの2つは、ご注文のテーブルの色にも合います。」",
          "correct": "挿入文の Two of them(そのうちの2つ)は、直前に3つ以上のものが挙がっていることを前提とする。【8】で在庫のある同様のいすへの変更を提案し、【9】で「そうしたモデル3種類の写真と価格を添付した」と述べている。この直後の[4]に入れると、them が3種類のモデルを指し、そのうち2つはテーブルの色にも合うと補う流れになる。also は在庫があることに加えて色も合うという利点を足している。よって、(D)が正解。 match「~に合う」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前は遅れを知らせる文で、まだ複数のいすのモデルが出ていない。them が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2]は遅れているいすの話の途中で、まだ届かないいすの色を勧めることになり、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3]の前はカフェの再開日の話で、them が指す複数のものがない。"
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
      "key": "p7-172-175",
      "bodyEn": "Claire Fischer [9:02 A.M.]\n【1】The Linden Foods presentation starts at 2:00 today. Is everything ready?\n\nRaj Gupta [9:04 A.M.]\n【2】The slides are finished. I'm just adding the latest sales figures.\n\nTom Hughes [9:05 A.M.]\n【3】There's one problem. The projector in Room 3 isn't working.\n\nClaire Fischer [9:06 A.M.]\n【4】Could we move the meeting to another room, then?\n\nTom Hughes [9:08 A.M.]\n【5】Room 5 is free, but it only seats eight people.\n\nClaire Fischer [9:09 A.M.]\n【6】Linden is sending six people, plus the three of us.\n\nRaj Gupta [9:11 A.M.]\n【7】What about borrowing the portable projector from the design team?\n\nTom Hughes [9:12 A.M.]\n【8】I already asked. Kate Kowal is bringing it up at noon.\n\nClaire Fischer [9:13 A.M.]\n【9】Perfect. Then we can stay in Room 3 as planned.\n\nRaj Gupta [9:15 A.M.]\n【10】I'll send you both the final slides by eleven.\n\nClaire Fischer [9:16 A.M.]\n【11】Thanks, Raj. I'll order lunch for everyone attending.",
      "bodyJp": "Claire Fischer [午前9時02分]\n【1】Linden Foods へのプレゼンは今日の2時からです。準備はすべて整っていますか。\n\nRaj Gupta [午前9時04分]\n【2】スライドはできています。今、最新の売上の数字を加えているところです。\n\nTom Hughes [午前9時05分]\n【3】一つ問題があります。3号室のプロジェクターが動かないんです。\n\nClaire Fischer [午前9時06分]\n【4】では、会議を別の部屋に移せますか。\n\nTom Hughes [午前9時08分]\n【5】5号室が空いていますが、8人しか座れません。\n\nClaire Fischer [午前9時09分]\n【6】Linden からは6人来ますし、私たち3人もいます。\n\nRaj Gupta [午前9時11分]\n【7】デザインチームの携帯用プロジェクターを借りるのはどうでしょう。\n\nTom Hughes [午前9時12分]\n【8】もう頼んであります。Kate Kowal さんが正午に持って来てくれます。\n\nClaire Fischer [午前9時13分]\n【9】完璧です。それなら予定どおり3号室のままでいけますね。\n\nRaj Gupta [午前9時15分]\n【10】お二人に最終版のスライドを11時までに送ります。\n\nClaire Fischer [午前9時16分]\n【11】ありがとう、Raj さん。出席者全員の昼食は私が注文しておきます。",
      "gloss": [
        {
          "w": "presentation",
          "m": "プレゼンテーション、発表"
        },
        {
          "w": "slide",
          "m": "(発表用の)スライド"
        },
        {
          "w": "latest",
          "m": "最新の"
        },
        {
          "w": "sales figures",
          "m": "売上の数字"
        },
        {
          "w": "projector",
          "m": "プロジェクター"
        },
        {
          "w": "work",
          "m": "(機械が)正常に動く"
        },
        {
          "w": "move A to B",
          "m": "AをBに移す"
        },
        {
          "w": "free",
          "m": "空いている"
        },
        {
          "w": "seat",
          "m": "(人数)を収容する、座らせる",
          "star": "★ only seats eight people で「8人しか座れない」"
        },
        {
          "w": "portable",
          "m": "持ち運びできる"
        },
        {
          "w": "design team",
          "m": "デザインチーム"
        },
        {
          "w": "bring ~ up",
          "m": "~を(上の階へ)持って来る"
        },
        {
          "w": "as planned",
          "m": "予定どおりに"
        },
        {
          "w": "final",
          "m": "最終の"
        },
        {
          "w": "attend",
          "m": "出席する"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "書き手たちは主に何について話し合っているか。",
          "correct": "【1】で Fischer さんが「Linden Foods へのプレゼンは今日の2時から。準備はすべて整っているか」と切り出し、【2】のスライド、【3】から【9】の部屋とプロジェクターの問題、【11】の昼食と、すべて午後のプレゼンの準備の話が続く。【6】で Linden からは6人来るとあり、社外の取引先だと分かる。The Linden Foods presentation を、選択肢では a client meeting と言い換えている。よって、(C)が正解。 presentation「プレゼンテーション」",
          "choices": [
            {
              "label": "A",
              "jp": "売上報告の結果",
              "why": "【2】の売上の数字はスライドに加える中身として出てくるだけで、話し合いの中心ではない。"
            },
            {
              "label": "B",
              "jp": "デザインチームの採用",
              "why": "デザインチームは【7】でプロジェクターを借りる相手として出てくるだけで、採用の話はない。"
            },
            {
              "label": "C",
              "jp": "取引先との会議の準備"
            },
            {
              "label": "D",
              "jp": "社員の昼食の計画",
              "why": "昼食は【11】で最後に触れられるだけで、しかも取引先を含む出席者全員の分である。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "5号室がプレゼンに適していないのはなぜか。",
          "correct": "【5】で Hughes さんが「5号室は空いているが8人しか座れない」と書き、【6】で Fischer さんが「Linden からは6人来るし、私たち3人もいる」と返している。出席者は合計9人で、8人までの5号室では足りないと判断できる。only seats eight people を、選択肢では too small for the group と言い換えている。よって、(C)が正解。 seat「(人数)を収容する」",
          "choices": [
            {
              "label": "A",
              "jp": "プロジェクターがない。",
              "why": "プロジェクターが動かないのは【3】の3号室の話で、5号室のことではない。"
            },
            {
              "label": "B",
              "jp": "ほかのチームが使っている。",
              "why": "【5】で5号室は free(空いている)とあり、逆の内容。"
            },
            {
              "label": "C",
              "jp": "グループには狭すぎる。"
            },
            {
              "label": "D",
              "jp": "受付から遠い。",
              "why": "受付からの距離は話題にされていない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "午前9時12分に、Hughesさんは \"I already asked\" という発言で、何を意図していると考えられるか。",
          "correct": "直前の【7】で Gupta さんが「デザインチームの携帯用プロジェクターを借りるのはどうか」と提案している。それに対して Hughes さんは【8】で「もう頼んである」と答え、続けて「Kate Kowal さんが正午に持って来てくれる」と書いている。プロジェクターを借りる手配をすでに済ませているという意味だと考えられる。実際に【9】で Fischer さんが3号室のままでいけると応じている。the portable projector を、選択肢では some equipment と一般化している。よって、(A)が正解。 portable「持ち運びできる」",
          "choices": [
            {
              "label": "A",
              "jp": "彼は機器を借りる手配をした。"
            },
            {
              "label": "B",
              "jp": "彼はもっと広い会議室を頼んだ。",
              "why": "広い部屋の話は【4】【5】で出たが、直前の【7】はプロジェクターを借りる提案で、この発言はそれへの返答である。"
            },
            {
              "label": "C",
              "jp": "彼は取引先に来る人数を減らすよう頼んだ。",
              "why": "人数は【6】で確認されただけで、減らすよう頼んだという話はない。"
            },
            {
              "label": "D",
              "jp": "彼は取引先がいつ到着するかを確認した。",
              "why": "取引先の到着時刻は話題にされていない。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "Guptaさんは何をすると言っているか。",
          "correct": "【10】で Gupta さんが「お二人に最終版のスライドを11時までに送る」と書いている。the final slides を、選択肢では some files と、you both(Fischer さんと Hughes さん)を his coworkers と言い換えている。よって、(A)が正解。 final「最終の」",
          "choices": [
            {
              "label": "A",
              "jp": "同僚にファイルを送る"
            },
            {
              "label": "B",
              "jp": "プロジェクターを3号室に運ぶ",
              "why": "プロジェクターを持って来るのは【8】の Kate Kowal さんで、人のすり替えに注意。"
            },
            {
              "label": "C",
              "jp": "日程について Linden Foods に電話する",
              "why": "取引先への電話は話題にされていない。"
            },
            {
              "label": "D",
              "jp": "グループの昼食を注文する",
              "why": "【11】で昼食を注文すると言っているのは Fischer さんである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nWillow Lane Cleaning Services\nInvoice\n\nInvoice number: 8203\nInvoice date: May 31\nCustomer: Birch Street Dental, 18 Fulton Avenue\nBilling period: May 1-31\n\n| Service | Date | Amount |\n| Evening office cleaning | May 5 | $160.00 |\n| Evening office cleaning | May 12 | $160.00 |\n| Evening office cleaning | May 19 | $160.00 |\n| Evening office cleaning | May 26 | $160.00 |\n| 【1】Window washing | May 14 | $180.00 |\n| Carpet cleaning (waiting room) | May 22 | $150.00 |\n| 【2】Supply refill (paper towels and soap) | May 31 | $45.00 |\n\nTotal due: $1,015.00\nPayment due date: June 15\n\n【3】Customers with an annual contract receive a 10 percent discount on window washing and carpet cleaning. 【4】Payments can be made by bank transfer or through the customer portal on our Web site. Please call our billing office at 555-0182 with any questions about this invoice.\n\n[DOCUMENT 2]\nTo: billing@willowlanecleaning.com\nFrom: Priya Nair <pnair@birchstreetdental.com>\nDate: June 3\nSubject: Invoice 8203\n\nHello,\n\nI am writing about the invoice we received for your cleaning services in May. First, I want to say that our staff has been very pleased with the work of your evening crew.\n\n【5】However, I noticed two problems with the charges. 【6】Our office signed an annual contract with your company in January, but 【7】no discount appears anywhere on the invoice. 【8】In addition, the charge dated May 31 is for something that we never requested. Our staff orders those items from another supplier every month.\n\n【9】Could you please send a corrected invoice before the payment is due? I would also like to know whether your crew could clean the carpets in our treatment rooms in July. If so, please let me know the price in advance.\n\nThank you,\nPriya Nair\nOffice Manager, Birch Street Dental",
      "bodyJp": "[文書1]\nWillow Lane Cleaning Services\n請求書\n\n請求書番号: 8203\n請求日: 5月31日\n顧客: Birch Street Dental、18 Fulton Avenue\n請求対象期間: 5月1日〜31日\n\n| サービス | 日付 | 金額 |\n| 夜間のオフィス清掃 | 5月5日 | 160.00ドル |\n| 夜間のオフィス清掃 | 5月12日 | 160.00ドル |\n| 夜間のオフィス清掃 | 5月19日 | 160.00ドル |\n| 夜間のオフィス清掃 | 5月26日 | 160.00ドル |\n| 【1】窓の清掃 | 5月14日 | 180.00ドル |\n| カーペット清掃(待合室) | 5月22日 | 150.00ドル |\n| 【2】消耗品の補充(ペーパータオルと石けん) | 5月31日 | 45.00ドル |\n\n請求額合計: 1,015.00ドル\nお支払い期日: 6月15日\n\n【3】年間契約のお客様は、窓の清掃とカーペット清掃が10パーセント割引になります。【4】お支払いは銀行振込、または当社ウェブサイトの顧客ポータルから行えます。この請求書についてご不明な点は、請求担当部署 555-0182 までお電話ください。\n\n[文書2]\n宛先: billing@willowlanecleaning.com\n差出人: Priya Nair <pnair@birchstreetdental.com>\n日付: 6月3日\n件名: 請求書8203\n\nご担当者様\n\n5月の清掃サービスについて受け取った請求書の件でご連絡しています。まず、当院のスタッフは夜間の清掃チームの仕事ぶりにとても満足していることをお伝えします。\n\n【5】しかし、料金に2つ問題があることに気づきました。【6】当院は1月に貴社と年間契約を結びましたが、【7】請求書のどこにも割引が記載されていません。【8】また、5月31日付の料金は、当院が一度も依頼していないものです。当院のスタッフはそれらの品を毎月別の業者から注文しています。\n\n【9】支払期日の前に、訂正した請求書を送っていただけますか。また、7月に貴社のチームに当院の診療室のカーペットを清掃していただけるかどうかも知りたいです。可能でしたら、事前に料金をお知らせください。\n\nよろしくお願いします。\nPriya Nair\nBirch Street Dental 事務長",
      "gloss": [
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "billing period",
          "m": "請求対象期間"
        },
        {
          "w": "amount",
          "m": "金額"
        },
        {
          "w": "supply refill",
          "m": "消耗品の補充"
        },
        {
          "w": "total due",
          "m": "請求額合計"
        },
        {
          "w": "payment due date",
          "m": "支払期日"
        },
        {
          "w": "annual contract",
          "m": "年間契約"
        },
        {
          "w": "discount",
          "m": "割引"
        },
        {
          "w": "bank transfer",
          "m": "銀行振込"
        },
        {
          "w": "customer portal",
          "m": "顧客用ポータル(顧客専用のページ)"
        },
        {
          "w": "crew",
          "m": "作業班、チーム"
        },
        {
          "w": "charge",
          "m": "料金、請求額"
        },
        {
          "w": "request",
          "m": "〜を依頼する"
        },
        {
          "w": "supplier",
          "m": "供給業者、仕入れ先"
        },
        {
          "w": "corrected invoice",
          "m": "訂正した請求書"
        },
        {
          "w": "treatment room",
          "m": "診療室"
        },
        {
          "w": "in advance",
          "m": "事前に"
        },
        {
          "w": "appear",
          "m": "(文書・画面に)載る、表示される",
          "star": "★「〜のように見える」(seem)の意味もあるが、Q180 では「載っている」の意味。"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "Willow Lane Cleaning Services について何が示されているか。",
          "correct": "文書1は Willow Lane Cleaning Services が Birch Street Dental に宛てた請求書。末尾の段落の【4】に Payments can be made by bank transfer or through the customer portal on our Web site「支払いは銀行振込か、当社ウェブサイトの顧客ポータルで行える」とある。ウェブサイト上で支払いができることを accepts payments online「オンラインでの支払いを受け付けている」と言い換えている。よって、(C)が正解。 customer portal「顧客用ポータル」 accept「〜を受け付ける」",
          "choices": [
            {
              "label": "A",
              "jp": "夜間の作業に追加料金を請求する。",
              "why": "夜間のオフィス清掃は1回160ドルで一律に請求されているだけで、割増料金の記述はない。evening に惑わされないよう注意。"
            },
            {
              "label": "B",
              "jp": "2週間ごとに請求書を送る。",
              "why": "請求対象期間は May 1-31 の1か月分。2週間ごとに請求するという記述はない。"
            },
            {
              "label": "C",
              "jp": "オンラインでの支払いを受け付けている。"
            },
            {
              "label": "D",
              "jp": "消耗品を割引価格で販売している。",
              "why": "【3】の割引の対象は窓の清掃とカーペット清掃。【2】の消耗品の補充は割引の対象に挙がっていない。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "Nair さんはなぜEメールを書いたのか。",
          "correct": "文書2のEメールは、署名より Birch Street Dental の事務長 Priya Nair さんが清掃会社の請求担当に宛てたもの。件名は Invoice 8203。【5】で I noticed two problems with the charges「料金に2つ問題があることに気づいた」と書き、割引の漏れと依頼していない料金を挙げたうえで、【9】で訂正した請求書を求めている。この内容を question charges on an invoice「請求書の料金に疑問を呈する」と言い換えている。よって、(B)が正解。 question「〜に疑問を呈する」 charge「料金、請求額」",
          "choices": [
            {
              "label": "A",
              "jp": "年間の清掃契約を解約するため",
              "why": "【6】で年間契約を1月に結んだと述べているだけで、解約の話は出てこない。むしろ契約による割引を求めている。"
            },
            {
              "label": "B",
              "jp": "請求書の料金について問い合わせるため"
            },
            {
              "label": "C",
              "jp": "清掃チームを推薦するため",
              "why": "第1段落で夜間の清掃チームを褒めているが、本題に入る前の前置き。推薦が用件ではない。"
            },
            {
              "label": "D",
              "jp": "ペーパータオルと石けんを注文するため",
              "why": "【8】の後で、それらの品は毎月別の業者から注文していると述べている。注文ではなく請求の取り消しを求める側。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Nair さんは、自分の事務所がどのサービスを依頼していないと言っているか。",
          "correct": "2つの文書を組み合わせる問題。まず文書2のEメールの【8】に the charge dated May 31 is for something that we never requested「5月31日付の料金は一度も依頼していないものだ」とある。次に文書1の請求書で5月31日の行を確認すると、【2】Supply refill (paper towels and soap) | May 31 | $45.00 で、消耗品の補充である。メールの続きの Our staff orders those items from another supplier の those items もペーパータオルと石けんを指しており、話がつながる。よって、(B)が正解。 supply refill「消耗品の補充」 supplier「供給業者、仕入れ先」",
          "choices": [
            {
              "label": "A",
              "jp": "夜間のオフィス清掃",
              "why": "夜間清掃は5月5日・12日・19日・26日の分。メールの第1段落では仕事ぶりを褒めており、依頼していないとは言っていない。"
            },
            {
              "label": "B",
              "jp": "消耗品の補充"
            },
            {
              "label": "C",
              "jp": "カーペット清掃",
              "why": "カーペット清掃(5月22日)は【3】の割引が付いていないことが問題なだけで、依頼していないとは言っていない。"
            },
            {
              "label": "D",
              "jp": "窓の清掃",
              "why": "【1】の窓の清掃(5月14日)も割引の漏れが問題の行。5月31日付ではないので「依頼していない」料金には当たらない。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "割引されるべきだったサービスが提供されたのは何日か。",
          "correct": "2つの文書を組み合わせる問題。文書2のEメールの【6】に Our office signed an annual contract with your company in January とあり、Birch Street Dental は年間契約の客だと分かる。文書1の【3】には Customers with an annual contract receive a 10 percent discount on window washing and carpet cleaning とあり、年間契約の客は窓の清掃とカーペット清掃が10パーセント引きになる。請求書で日付を確認すると、【1】Window washing | May 14 と Carpet cleaning | May 22。選択肢にあるのは May 14 だけ。よって、(A)が正解。なお割引額は 180ドル×10%=18ドルと 150ドル×10%=15ドルの計33ドルで、依頼していない45ドルも除くと、訂正後の合計は 1,015−45−33=937ドルになる。 annual contract「年間契約」 discount「割引」",
          "choices": [
            {
              "label": "A",
              "jp": "5月14日"
            },
            {
              "label": "B",
              "jp": "5月5日",
              "why": "5月5日は夜間のオフィス清掃の日。【3】の割引は窓の清掃とカーペット清掃だけが対象で、夜間清掃は含まれない。"
            },
            {
              "label": "C",
              "jp": "5月26日",
              "why": "5月26日も夜間のオフィス清掃の日で、割引の対象外。毎週並ぶ清掃の日付に惑わされないよう注意。"
            },
            {
              "label": "D",
              "jp": "5月31日",
              "why": "5月31日は【2】の消耗品の補充の日付。【8】で「依頼していない」とされた料金で、割引ではなく請求の取り消しが問題。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Eメールの第2段落・2行目にある \"appears\" に最も意味が近いのは",
          "correct": "文書2の【7】no discount appears anywhere on the invoice は「請求書のどこにも割引が記載されていない」という意味。この appear は「(文書などに)載っている、表示されている」の意味で、is shown「示されている」が最も近い。no discount is shown anywhere on the invoice としても文意は変わらない。よって、(A)が正解。 appear「(文書・画面に)載る、表示される」",
          "choices": [
            {
              "label": "A",
              "jp": "示されている"
            },
            {
              "label": "B",
              "jp": "〜のように見える",
              "why": "seem は appear のふだんの意味の一つだが、no discount seems anywhere on the invoice では文が成り立たない。"
            },
            {
              "label": "C",
              "jp": "到着する",
              "why": "arrive は「届く」。請求書の上に割引が「届く」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "演じる、遂行する",
              "why": "perform は「演じる、(作業を)行う」。「載っている」の意味にはならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nUpper Bay Hotel\nNew Staff Orientation: Week of September 7\n\n| Day | Time | Session | Leader |\n| Monday | 9:00 A.M.-12:00 P.M. | Welcome and building tour | Julia Holm |\n| Tuesday | 9:00 A.M.-11:30 A.M. | Reservation system training | Marcus Lund |\n| Wednesday | 1:00 P.M.-4:00 P.M. | Guest service standards | Julia Holm |\n| 【1】Thursday | 9:00 A.M.-12:00 P.M. | Safety and emergency procedures | Oliver Engel |\n| Friday | 2:00 P.M.-3:30 P.M. | Questions and uniform fitting | Aiko Inoue |\n\nAll sessions take place in the Harbor Room on the second floor unless otherwise noted. 【2】Lunch is provided in the staff cafeteria after the sessions on Monday and Thursday. 【3】All new employees must complete every session before they can work their first shift. 【4】Anyone who misses a session should contact Aiko Inoue in the human resources office to arrange another time.\n\n[DOCUMENT 2]\nTo: New front desk staff\nFrom: Julia Holm\nDate: September 3\nSubject: Orientation week\n\nWelcome to Upper Bay Hotel! I am looking forward to meeting all of you on Monday morning.\n\n【5】Please note one change to the schedule that you received with your offer letter. A large business group has booked the Harbor Room for the whole day on Thursday. 【6】As a result, the session on that day will be held in the Garden Room on the ground floor. The start time and the lunch arrangements will stay the same.\n\n【7】Also, please bring a photo ID and your signed employment forms on the first day. Ms. Inoue will collect them and give each of you a staff badge. You will need this badge to use the employee entrance and the locker rooms.\n\n【8】Finally, parking in the guest garage is not available to hotel staff. 【9】However, a free shuttle runs from the Central Station bus stop every fifteen minutes from 6:30 A.M.\n\nBest regards,\nJulia Holm\nFront Office Manager",
      "bodyJp": "[文書1]\nUpper Bay Hotel\n新入社員研修: 9月7日の週\n\n| 曜日 | 時間 | 内容 | 担当 |\n| 月曜日 | 午前9時〜午後12時 | 歓迎の挨拶と館内見学 | Julia Holm |\n| 火曜日 | 午前9時〜午前11時30分 | 予約システムの研修 | Marcus Lund |\n| 水曜日 | 午後1時〜午後4時 | 接客の基準 | Julia Holm |\n| 【1】木曜日 | 午前9時〜午後12時 | 安全と緊急時の手順 | Oliver Engel |\n| 金曜日 | 午後2時〜午後3時30分 | 質疑応答と制服の採寸 | Aiko Inoue |\n\n特に記載がない限り、すべての研修は2階の Harbor Room で行います。【2】月曜日と木曜日は、研修の後に社員食堂で昼食が出ます。【3】新入社員は全員、最初の勤務に就く前にすべての研修を修了しなければなりません。【4】研修を欠席した人は、人事部の Aiko Inoue に連絡して別の日時を決めてください。\n\n[文書2]\n宛先: フロントデスクの新しいスタッフ\n差出人: Julia Holm\n日付: 9月3日\n件名: 研修週間\n\nUpper Bay Hotel へようこそ! 月曜日の朝に皆さんにお会いできるのを楽しみにしています。\n\n【5】採用通知書と一緒に受け取った予定表について、1つ変更がありますのでご注意ください。大規模なビジネス団体が木曜日の終日、Harbor Room を予約しました。【6】そのため、その日の研修は1階の Garden Room で行います。開始時刻と昼食の手配は変わりません。\n\n【7】また、初日には写真付きの身分証明書と署名済みの雇用書類をお持ちください。Inoue さんがそれを回収し、皆さん一人一人に社員証を渡します。社員用の通用口とロッカールームを使うには、この社員証が必要です。\n\n【8】最後に、客用の駐車場はホテルのスタッフは利用できません。【9】ただし、午前6時30分から15分おきに、Central Station のバス停から無料のシャトルが出ています。\n\nよろしくお願いします。\nJulia Holm\nフロントオフィス・マネージャー",
      "gloss": [
        {
          "w": "orientation",
          "m": "(新人向けの)研修、オリエンテーション"
        },
        {
          "w": "session",
          "m": "(研修などの)1回分、会合"
        },
        {
          "w": "building tour",
          "m": "館内見学"
        },
        {
          "w": "reservation system",
          "m": "予約システム"
        },
        {
          "w": "guest service standards",
          "m": "接客の基準"
        },
        {
          "w": "emergency procedures",
          "m": "緊急時の手順"
        },
        {
          "w": "uniform fitting",
          "m": "制服の採寸、試着"
        },
        {
          "w": "unless otherwise noted",
          "m": "特に記載がない限り"
        },
        {
          "w": "staff cafeteria",
          "m": "社員食堂"
        },
        {
          "w": "complete",
          "m": "〜を修了する"
        },
        {
          "w": "shift",
          "m": "勤務時間帯、シフト"
        },
        {
          "w": "human resources office",
          "m": "人事部"
        },
        {
          "w": "arrange",
          "m": "〜を手配する、取り決める"
        },
        {
          "w": "offer letter",
          "m": "採用通知書"
        },
        {
          "w": "book",
          "m": "〜を予約する"
        },
        {
          "w": "ground floor",
          "m": "1階",
          "star": "★この文書では2階が second floor、1階が ground floor。"
        },
        {
          "w": "photo ID",
          "m": "写真付きの身分証明書"
        },
        {
          "w": "employment forms",
          "m": "雇用書類"
        },
        {
          "w": "staff badge",
          "m": "社員証"
        },
        {
          "w": "shuttle",
          "m": "(近距離の)往復便、シャトル"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "研修について何が示されているか。",
          "correct": "文書1は Upper Bay Hotel の新入社員研修の予定表。表の下の【3】に All new employees must complete every session before they can work their first shift「新入社員は全員、最初の勤務の前にすべての研修を修了しなければならない」とある。must complete を is required for「〜に義務付けられている」と、all new employees を all new staff と言い換えている。よって、(B)が正解。 be required for「〜にとって必須である」 shift「勤務時間帯、シフト」",
          "choices": [
            {
              "label": "A",
              "jp": "2週間にわたって行われる。",
              "why": "予定表は Week of September 7 の月曜日から金曜日までの1週間分。2週間にわたるという記述はない。"
            },
            {
              "label": "B",
              "jp": "新しいスタッフ全員に義務付けられている。"
            },
            {
              "label": "C",
              "jp": "1人のマネージャーが進行する。",
              "why": "担当欄には Holm、Lund、Engel、Inoue の4人の名前があり、1人で進行するわけではない。"
            },
            {
              "label": "D",
              "jp": "毎日昼食が出る。",
              "why": "【2】で昼食が出るのは月曜日と木曜日だけ。daily「毎日」ではない。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "予定表によると、研修を欠席した社員は何をすべきか。",
          "correct": "文書1の予定表の最後の文【4】に Anyone who misses a session should contact Aiko Inoue in the human resources office to arrange another time「研修を欠席した人は人事部の Aiko Inoue に連絡して、別の日時を決めること」とある。担当者名を省いて部署名だけで Contact the human resources office と言い換えている。よって、(A)が正解。 miss「〜を欠席する」 human resources office「人事部」",
          "choices": [
            {
              "label": "A",
              "jp": "人事部に連絡する"
            },
            {
              "label": "B",
              "jp": "研修の録画を見る",
              "why": "録画(recording)についての言及はない。欠席したときの対応は【4】の連絡だけ。"
            },
            {
              "label": "C",
              "jp": "次の研修週間に参加する",
              "why": "【4】は別の日時を決めるよう求めているだけで、次の研修週間に出るとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "マネージャーに配布資料を求める",
              "why": "配布資料(handouts)は話題にされていない。連絡先もマネージャーではなく人事部の Inoue さん。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Holm さんはなぜEメールを送ったのか。",
          "correct": "文書2のEメールは、署名よりフロントオフィス・マネージャーの Julia Holm さんがフロントデスクの新しいスタッフに宛てたもの。第2段落の【5】で Please note one change to the schedule と予定の変更を知らせ、【6】で the session on that day will be held in the Garden Room on the ground floor「その日の研修は1階の Garden Room で行う」と会場の変更を伝えている。これを explain a change of room「部屋の変更を説明する」と言い換えている。よって、(A)が正解。 as a result「その結果」 ground floor「1階」",
          "choices": [
            {
              "label": "A",
              "jp": "部屋の変更を説明するため"
            },
            {
              "label": "B",
              "jp": "安全研修の講師を紹介するため",
              "why": "木曜日の安全の研修の担当(Engel さん)はメールで紹介されていない。変わるのは場所だけ。"
            },
            {
              "label": "C",
              "jp": "最新の連絡先を求めるため",
              "why": "【7】で初日に持参するよう求めているのは写真付きの身分証明書と雇用書類で、連絡先の更新ではない。"
            },
            {
              "label": "D",
              "jp": "最初の研修を延期するため",
              "why": "冒頭で月曜日の朝に会うのを楽しみにしていると述べており、初日は予定どおり。延期の話はない。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Garden Room で行われる研修は誰が担当するか。",
          "correct": "2つの文書を組み合わせる問題。文書2のEメールの【5】【6】によると、ビジネス団体が木曜日に Harbor Room を終日予約したため、the session on that day「その日(木曜日)の研修」が Garden Room に移る。文書1の予定表で木曜日の行を見ると、【1】Thursday | 9:00 A.M.-12:00 P.M. | Safety and emergency procedures | Oliver Engel で、担当は Oliver Engel さん。つまり Garden Room の研修を担当するのは Engel さんと判断できる。よって、(B)が正解。 emergency procedures「緊急時の手順」 lead「(会などを)進行する」",
          "choices": [
            {
              "label": "A",
              "jp": "Holm さん",
              "why": "Holm さんはメールの書き手で、担当は月曜日と水曜日の研修。会場が変わるのは木曜日なので該当しない。"
            },
            {
              "label": "B",
              "jp": "Engel さん"
            },
            {
              "label": "C",
              "jp": "Lund さん",
              "why": "Lund さんは火曜日の予約システムの研修の担当。火曜日の会場は変わらない。"
            },
            {
              "label": "D",
              "jp": "Inoue さん",
              "why": "Inoue さんは金曜日の研修と【7】の書類の回収の担当。木曜日の研修とは関係しない。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Eメールによると、社員が利用できるものは何か。",
          "correct": "文書2のEメールの最終段落を確認する。【8】で客用の駐車場はスタッフは使えないとした後、【9】で However, a free shuttle runs from the Central Station bus stop every fifteen minutes from 6:30 A.M.「午前6時30分から15分おきに Central Station のバス停から無料のシャトルが出ている」と述べている。これを A free shuttle bus service と言い換えている。よって、(C)が正解。 shuttle「(近距離の)往復便」 every fifteen minutes「15分おきに」",
          "choices": [
            {
              "label": "A",
              "jp": "客用駐車場の駐車スペース",
              "why": "【8】に parking in the guest garage is not available to hotel staff とあり、スタッフは使えない。本文の語を使った引っかけ。"
            },
            {
              "label": "B",
              "jp": "電車の1か月定期券",
              "why": "Central Station はバス停の場所として出てくるだけで、電車の定期券は話題にされていない。"
            },
            {
              "label": "C",
              "jp": "無料のシャトルバスのサービス"
            },
            {
              "label": "D",
              "jp": "自転車を置く場所",
              "why": "自転車置き場についての言及はない。【7】のロッカールームとも別の話。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nCorner Street Furniture Rental\n\nSetting up a temporary office for a busy season? Corner Street Furniture Rental supplies quality desks, chairs, and storage units for short-term business needs. 【1】We deliver anywhere in the metro area and handle all assembly at no extra charge.\n\n| 【2】Package | Contents | Monthly rate |\n| Starter | 4 desks, 4 chairs | $180 |\n| Team | 8 desks, 8 chairs, 2 filing cabinets | $340 |\n| Office | 12 desks, 12 chairs, 4 filing cabinets | $490 |\n| Office Plus | 12 standing desks, 12 chairs, 4 filing cabinets | $640 |\n\n【3】The minimum rental period is one month, and you can change your package at the start of any month. Weekday deliveries are free, while 【4】Saturday deliveries carry a charge of $40.\n\n[DOCUMENT 2]\nCorner Street Furniture Rental\nRental Order Form\n\nCustomer name: Samir Malik\nCompany: Little Bridge Tax Services\nDelivery address: 400 Harmon Street, Suite 12\nOrder date: January 26\n\n【5】Package (check one): [ ] Starter [X] Team [ ] Office [ ] Office Plus\n\nRental start date: February 1\n【6】Requested delivery: Saturday, January 31\n\nComments: We are opening a temporary office for the tax season. 【7】Please call me thirty minutes before the truck arrives, as the loading area of our building must be reserved.\n\n[DOCUMENT 3]\nTo: orders@cornerstreetfurniture.com\nFrom: Samir Malik <smalik@littlebridgetax.com>\nDate: February 18\nSubject: Change to our rental\n\nHello,\n\nThank you for setting up our furniture so quickly last month. Your team was careful and polite, and the desks have been very comfortable.\n\nOur business has grown faster than expected this tax season. 【8】We have hired four more tax preparers, so we now have twelve people in the office. I would like to change to a package with enough desks and chairs for everyone. 【9】None of our staff has asked for a standing desk, so regular desks will be fine.\n\nPlease make this change starting March 1. 【10】Now that we are open for business, our office is closed on weekends, so please deliver the new furniture on a weekday.\n\nBest regards,\nSamir Malik",
      "bodyJp": "[文書1]\nCorner Street Furniture Rental\n\n繁忙期に向けて臨時の事務所を立ち上げますか? Corner Street Furniture Rental は、短期間のビジネス需要に向けて、質の良い机、椅子、収納家具を提供しています。【1】都市圏内ならどこへでもお届けし、組み立てもすべて追加料金なしで行います。\n\n| 【2】パッケージ | 内容 | 月額料金 |\n| Starter | 机4台、椅子4脚 | 180ドル |\n| Team | 机8台、椅子8脚、書類棚2台 | 340ドル |\n| Office | 机12台、椅子12脚、書類棚4台 | 490ドル |\n| Office Plus | スタンディングデスク12台、椅子12脚、書類棚4台 | 640ドル |\n\n【3】最短のレンタル期間は1か月で、パッケージは毎月の初めに変更できます。平日の配達は無料ですが、【4】土曜日の配達には40ドルの料金がかかります。\n\n[文書2]\nCorner Street Furniture Rental\nレンタル注文書\n\n顧客名: Samir Malik\n会社名: Little Bridge Tax Services\n配達先住所: 400 Harmon Street, Suite 12\n注文日: 1月26日\n\n【5】パッケージ(1つにチェック): [ ] Starter [X] Team [ ] Office [ ] Office Plus\n\nレンタル開始日: 2月1日\n【6】配達希望日: 1月31日(土)\n\nコメント: 税務申告の時期に向けて臨時の事務所を開きます。【7】トラックが到着する30分前に私にお電話ください。当ビルの荷さばき場は予約が必要なためです。\n\n[文書3]\n宛先: orders@cornerstreetfurniture.com\n差出人: Samir Malik <smalik@littlebridgetax.com>\n日付: 2月18日\n件名: レンタル内容の変更\n\nこんにちは。\n\n先月は家具を手早く設置していただき、ありがとうございました。貴社のチームは丁寧で礼儀正しく、机もとても快適です。\n\n今年の税務申告の時期、当社の事業は予想以上の速さで伸びています。【8】税務申告の担当者を新たに4人雇ったので、現在事務所には12人います。全員分の机と椅子があるパッケージに変更したいと思います。【9】スタンディングデスクを希望したスタッフはいないので、普通の机で構いません。\n\n3月1日からこの変更をお願いします。【10】営業を始めた今、当社の事務所は週末は閉まっているので、新しい家具は平日に配達してください。\n\nよろしくお願いします。\nSamir Malik",
      "gloss": [
        {
          "w": "temporary",
          "m": "臨時の、一時的な"
        },
        {
          "w": "short-term",
          "m": "短期の"
        },
        {
          "w": "storage unit",
          "m": "収納家具"
        },
        {
          "w": "metro area",
          "m": "都市圏"
        },
        {
          "w": "assembly",
          "m": "組み立て"
        },
        {
          "w": "at no extra charge",
          "m": "追加料金なしで"
        },
        {
          "w": "filing cabinet",
          "m": "書類整理棚"
        },
        {
          "w": "monthly rate",
          "m": "月額料金"
        },
        {
          "w": "minimum rental period",
          "m": "最短のレンタル期間"
        },
        {
          "w": "carry a charge",
          "m": "料金がかかる"
        },
        {
          "w": "order form",
          "m": "注文書"
        },
        {
          "w": "check one",
          "m": "1つにチェックする"
        },
        {
          "w": "tax season",
          "m": "税務申告の時期",
          "star": "★米国では毎年1月〜4月半ばが個人の確定申告の時期。"
        },
        {
          "w": "loading area",
          "m": "荷さばき場"
        },
        {
          "w": "tax preparer",
          "m": "税務申告の代行者"
        },
        {
          "w": "standing desk",
          "m": "立ったまま使う机"
        },
        {
          "w": "regular",
          "m": "普通の、標準の"
        },
        {
          "w": "now that",
          "m": "今や〜なので"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "Corner Street Furniture Rental について何が示されているか。",
          "correct": "文書1は家具レンタル会社の広告。第1段落の【1】に We deliver anywhere in the metro area and handle all assembly at no extra charge「都市圏内どこへでも配達し、組み立てもすべて追加料金なしで行う」とある。handle all assembly at no extra charge を sets up furniture for free「無料で家具を組み立てる」と言い換えている。よって、(D)が正解。 assembly「組み立て」 at no extra charge「追加料金なしで」",
          "choices": [
            {
              "label": "A",
              "jp": "3か月のレンタルを必須としている。",
              "why": "【3】で最短のレンタル期間は one month「1か月」。3か月という条件はない。"
            },
            {
              "label": "B",
              "jp": "中古の事務家具を販売している。",
              "why": "広告はレンタル(rental)の案内で、販売の話は出てこない。used「中古の」も言及がない。"
            },
            {
              "label": "C",
              "jp": "平日しか配達しない。",
              "why": "【4】で土曜日も40ドルの料金で配達すると分かる。平日だけではない。"
            },
            {
              "label": "D",
              "jp": "無料で家具を組み立てる。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "注文書によると、Malik さんは会社に何をするよう頼んでいるか。",
          "correct": "文書2の注文書は、顧客名欄より Little Bridge Tax Services の Samir Malik さんが出したもの。コメント欄の【7】に Please call me thirty minutes before the truck arrives「トラックが到着する30分前に電話してほしい」とある。call me を Phone him と、before the truck arrives を before making the delivery と言い換えている。よって、(A)が正解。 loading area「荷さばき場」 phone「〜に電話する」",
          "choices": [
            {
              "label": "A",
              "jp": "配達の前に彼に電話する"
            },
            {
              "label": "B",
              "jp": "平日に品物を配達する",
              "why": "注文書の【6】の配達希望日は Saturday, January 31 で土曜日。平日の配達を頼むのは文書3のメールで、注文書ではない。"
            },
            {
              "label": "C",
              "jp": "彼のために荷さばき場を予約する",
              "why": "荷さばき場の予約が必要だというのは電話を頼む理由。予約を会社に頼んではいない。"
            },
            {
              "label": "D",
              "jp": "請求書をEメールで送る",
              "why": "請求書の送り方は注文書で話題にされていない。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Malik さんの注文について何が示されているか。",
          "correct": "2つの文書を組み合わせる問題。文書2の注文書の【6】で配達希望日は Saturday, January 31 で、土曜日である。文書1の広告の【4】には Saturday deliveries carry a charge of $40「土曜日の配達には40ドルの料金がかかる」とある。この2つから、Malik さんの注文には40ドルの配達料がかかったと判断できる。a charge of $40 を a delivery charge と言い換えている。よって、(A)が正解。 carry a charge「料金がかかる」 delivery charge「配達料」",
          "choices": [
            {
              "label": "A",
              "jp": "配達料が含まれていた。"
            },
            {
              "label": "B",
              "jp": "書類棚が4台含まれていた。",
              "why": "【5】でチェックされているのは Team。【2】の表で Team の書類棚は2台で、4台は Office と Office Plus の内容。"
            },
            {
              "label": "C",
              "jp": "2月に出された。",
              "why": "注文日は January 26。February 1 はレンタル開始日で、注文した日ではない。"
            },
            {
              "label": "D",
              "jp": "平日に配達された。",
              "why": "【6】の配達希望日は土曜日。平日の配達を求めているのは3月からの変更についての文書3の【10】。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Malik さんは3月からどのパッケージを借りると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【8】に we now have twelve people in the office とあり、12人分の机と椅子が必要になる(注文時の Team は8人分で、8+4=12)。さらに【9】で None of our staff has asked for a standing desk, so regular desks will be fine と、普通の机でよいとしている。文書1の【2】の表で12人分の机と椅子があるのは Office と Office Plus だが、Office Plus は standing desks。普通の机12台・椅子12脚の Office が条件に合うと判断できる。よって、(C)が正解。 standing desk「立ったまま使う机」 regular「普通の、標準の」",
          "choices": [
            {
              "label": "A",
              "jp": "Starter パッケージ",
              "why": "Starter は机4台・椅子4脚で、12人には足りない。"
            },
            {
              "label": "B",
              "jp": "Team パッケージ",
              "why": "Team は【5】で最初に選んだ今のパッケージで、机8台・椅子8脚。4人増えて12人になったので足りない。"
            },
            {
              "label": "C",
              "jp": "Office パッケージ"
            },
            {
              "label": "D",
              "jp": "Office Plus パッケージ",
              "why": "12人分はあるが、机がスタンディングデスク。【9】で誰も希望していないと述べており、条件に合わない。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Little Bridge Tax Services について何が示されているか。",
          "correct": "文書3のメールは、署名とアドレスより Little Bridge Tax Services の Samir Malik さんが家具会社に宛てたもの。最終段落の【10】に our office is closed on weekends「当社の事務所は週末は閉まっている」とあり、そのため平日の配達を求めている。本文の表現がほぼそのまま選択肢になっている。よって、(D)が正解。 now that「今や〜なので」 weekday「平日」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい社員を12人雇った。",
              "why": "【8】で新しく雇ったのは four more tax preparers の4人。twelve は事務所の全体の人数。"
            },
            {
              "label": "B",
              "jp": "自社の家具を購入する予定だ。",
              "why": "家具を買う話は出てこない。3月からもパッケージを変えてレンタルを続ける。"
            },
            {
              "label": "C",
              "jp": "より広い事務所に移転する。",
              "why": "人数が増えたとは書いているが、移転についての言及はない。"
            },
            {
              "label": "D",
              "jp": "事務所は週末は閉まっている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nCity Market Hall Reopens After Renovation\n\nCOLUMBUS (April 20)—The city's historic market hall on Front Street reopened to the public on April 6 after an eighteen-month renovation. 【1】City council member Owen Blake and several local business owners attended the opening ceremony. 【2】The building is a short walk from the main train station.\n\n【3】The renovated hall now has sixty stalls, nearly twice as many as before. Farmers, bakers, and other food producers sell their goods there from 7:00 A.M. to 6:00 P.M., six days a week. A new cold storage area allows vendors to keep fresh products on site overnight.\n\n\"We want restaurants and shops to buy directly from local producers,\" 【4】said market manager Nadia Ahmed. She added that she will personally guide business owners who want to learn how the market can supply them.\n\n[DOCUMENT 2]\nTo: Martin Doyle <mdoyle@plumtreerestaurants.com>\nFrom: Diane Farrow <dfarrow@citymarkethall.org>\nDate: May 4\nSubject: Your visit on May 12\n\nDear Mr. Doyle,\n\nThank you for agreeing to visit the City Market Hall on Tuesday, May 12. Our goal is to help restaurant groups like yours find reliable local suppliers. 【5】I have attached the plan for the day so that you can review it in advance. 【6】Our market manager will lead the tour and answer your questions about ordering from our vendors.\n\n【7】I understand that you need to leave for the airport by 2:00 P.M. to catch your flight home. I will send you a short summary of any session that you are unable to attend.\n\nSincerely,\nDiane Farrow\nBusiness Relations Coordinator\n\n[DOCUMENT 3]\nVisit Itinerary: Martin Doyle, Plum Tree Restaurants\nTuesday, May 12\n\n| Time | Activity | Location |\n| 9:30 A.M. | Welcome and coffee | Visitor center |\n| 10:00 A.M. | Tour of the vendor stalls and cold storage area | Main hall |\n| 11:30 A.M. | Talk on the market's supplier program | Meeting Room 2 |\n| 12:15 P.M. | Lunch | Food court |\n| 【8】1:00 P.M. | Tasting with local farmers, hosted by Ana Costa | Demonstration kitchen |\n| 【9】2:30 P.M. | Meeting with the delivery service team | Meeting Room 2 |\n\n【10】Visitors must wear the hairnet provided at the visitor center before they enter the demonstration kitchen.",
      "bodyJp": "[文書1]\nCity Market Hall、改装を終えて再開\n\nCOLUMBUS(4月20日)— Front Street にある市の歴史的な市場ホールが、18か月にわたる改装を終え、4月6日に一般向けに再開した。【1】市議会議員の Owen Blake さんと地元の事業主数人が開場式に出席した。【2】建物は中央駅から歩いてすぐの場所にある。\n\n【3】改装後のホールには、以前のほぼ2倍となる60の売り場がある。農家やパン屋、その他の食品生産者が、週6日、午前7時から午後6時まで商品を販売する。新しい冷蔵保管エリアにより、出店者は生鮮品を夜通し施設内に保管できるようになった。\n\n「飲食店や小売店に、地元の生産者から直接仕入れてほしいのです」と【4】市場の責任者 Nadia Ahmed さんは語った。さらに、市場がどのように仕入れ先になれるかを知りたい事業主には、自ら案内するという。\n\n[文書2]\n宛先: Martin Doyle <mdoyle@plumtreerestaurants.com>\n差出人: Diane Farrow <dfarrow@citymarkethall.org>\n日付: 5月4日\n件名: 5月12日のご訪問について\n\nDoyle 様\n\n5月12日(火)に City Market Hall をご訪問いただけることになり、ありがとうございます。私たちの目標は、貴社のようなレストラングループが信頼できる地元の仕入れ先を見つけるお手伝いをすることです。【5】事前にご確認いただけるよう、当日の計画を添付しました。【6】当市場の責任者がツアーを案内し、出店者への発注についてのご質問にお答えします。\n\n【7】お帰りの飛行機に乗るため、午後2時までに空港へ出発する必要があると承知しています。ご出席になれない回については、私から短い要約をお送りします。\n\n敬具\nDiane Farrow\n取引関係コーディネーター\n\n[文書3]\n訪問日程: Martin Doyle 様、Plum Tree Restaurants\n5月12日(火)\n\n| 時刻 | 内容 | 場所 |\n| 午前9時30分 | 歓迎とコーヒー | ビジターセンター |\n| 午前10時 | 売り場と冷蔵保管エリアの見学 | メインホール |\n| 午前11時30分 | 市場の仕入れ先プログラムについての講演 | 第2会議室 |\n| 午後12時15分 | 昼食 | フードコート |\n| 【8】午後1時 | 地元農家との試食会(進行: Ana Costa) | 実演キッチン |\n| 【9】午後2時30分 | 配送サービスチームとの打ち合わせ | 第2会議室 |\n\n【10】実演キッチンに入る前に、ビジターセンターで配られるヘアネットを着用してください。",
      "gloss": [
        {
          "w": "reopen",
          "m": "再開する"
        },
        {
          "w": "historic",
          "m": "歴史的な"
        },
        {
          "w": "renovation",
          "m": "改装"
        },
        {
          "w": "council member",
          "m": "(市)議会議員"
        },
        {
          "w": "opening ceremony",
          "m": "開場式、開所式"
        },
        {
          "w": "stall",
          "m": "売り場、露店"
        },
        {
          "w": "food producer",
          "m": "食品生産者"
        },
        {
          "w": "vendor",
          "m": "出店者、売り手"
        },
        {
          "w": "cold storage",
          "m": "冷蔵保管"
        },
        {
          "w": "on site",
          "m": "施設内で、現地で"
        },
        {
          "w": "overnight",
          "m": "夜通し、一晩"
        },
        {
          "w": "buy directly from",
          "m": "〜から直接仕入れる"
        },
        {
          "w": "reliable",
          "m": "信頼できる"
        },
        {
          "w": "attach",
          "m": "〜を添付する"
        },
        {
          "w": "summary",
          "m": "要約"
        },
        {
          "w": "itinerary",
          "m": "旅程、日程表"
        },
        {
          "w": "demonstration kitchen",
          "m": "実演用キッチン"
        },
        {
          "w": "hairnet",
          "m": "ヘアネット",
          "star": "★選択肢では head covering「頭を覆うもの」と上位語で言い換えている。"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "市場ホールについて述べられていないことは何か。",
          "correct": "NOT問題なので、文書1の記事と選択肢を1つずつ照合する。(A)は【2】の a short walk from the main train station、(C)は【3】の from 7:00 A.M. to 6:00 P.M., six days a week、(D)は【3】の sixty stalls で述べられている。改装については an eighteen-month renovation と期間が書かれているだけで、かかった費用はどこにも出てこない。よって、(B)が正解。 stall「売り場、露店」 renovation「改装」",
          "choices": [
            {
              "label": "A",
              "jp": "駅からどれくらい近いか",
              "why": "【2】に The building is a short walk from the main train station とあり、述べられている。"
            },
            {
              "label": "B",
              "jp": "改装にいくらかかったか"
            },
            {
              "label": "C",
              "jp": "買い物客に開いているのはいつか",
              "why": "【3】に from 7:00 A.M. to 6:00 P.M., six days a week と営業時間が述べられている。"
            },
            {
              "label": "D",
              "jp": "現在いくつの売り場があるか",
              "why": "【3】に sixty stalls とあり、売り場の数は述べられている。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Farrow さんはなぜEメールを送ったのか。",
          "correct": "文書2のEメールは、署名より City Market Hall の取引関係コーディネーター Diane Farrow さんが Plum Tree Restaurants の Martin Doyle さんに宛てたもの。件名は Your visit on May 12。【5】で当日の計画を添付したと述べ、【6】で案内役、【7】で途中で帰る場合の扱いを伝えている。訪問についての詳しい案内なので、これを provide details about a visit「訪問の詳細を伝える」と言い換えている。よって、(B)が正解。 attach「〜を添付する」 in advance「前もって」",
          "choices": [
            {
              "label": "A",
              "jp": "航空券の予約を確認するため",
              "why": "【7】の flight は Doyle さんの帰りの都合として触れているだけで、予約の確認ではない。"
            },
            {
              "label": "B",
              "jp": "訪問についての詳細を伝えるため"
            },
            {
              "label": "C",
              "jp": "新しい市場の責任者を発表するため",
              "why": "【6】の market manager は案内役として出てくるだけで、新しく着任したとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "ツアーの日付を変更するため",
              "why": "日付は件名と本文のとおり5月12日で、変更の話はない。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Doyle さんのツアーを案内するのは誰だと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの【6】に Our market manager will lead the tour とあり、ツアーの案内役は市場の責任者。文書1の記事の【4】に said market manager Nadia Ahmed とあり、市場の責任者は Nadia Ahmed さんだと分かる。記事の最後で Ahmed さん自身が事業主を案内すると述べている点とも合う。よって、(D)が正解。 lead a tour「ツアーを案内する」 market manager「市場の責任者」",
          "choices": [
            {
              "label": "A",
              "jp": "Blake さん",
              "why": "【1】で Blake さんは開場式に出席した市議会議員。ツアーの案内役ではない。"
            },
            {
              "label": "B",
              "jp": "Costa さん",
              "why": "【8】で Costa さんは午後1時の試食会の進行役。ツアーを案内するのは市場の責任者。"
            },
            {
              "label": "C",
              "jp": "Farrow さん",
              "why": "Farrow さんはメールの書き手で、案内は市場の責任者が行うと【6】で述べている。"
            },
            {
              "label": "D",
              "jp": "Ahmed さん"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Doyle さんが参加できない可能性が高いのは、訪問のどの部分か。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの【7】に you need to leave for the airport by 2:00 P.M. とあり、Doyle さんは午後2時までに出発しなければならない。文書3の日程表で午後2時以降に始まるのは、【9】の 2:30 P.M. | Meeting with the delivery service team | Meeting Room 2 だけなので、Doyle さんはこの打ち合わせに出られないと判断できる。the meeting with the delivery service team を the meeting with the delivery team と言い換えている。よって、(C)が正解。 itinerary「日程表」 delivery service「配送サービス」",
          "choices": [
            {
              "label": "A",
              "jp": "仕入れ先プログラムについての講演",
              "why": "講演は午前11時30分からで、午後2時の出発より前。出席できる。"
            },
            {
              "label": "B",
              "jp": "フードコートでの昼食",
              "why": "昼食は午後12時15分から。午後2時の出発には間に合う。"
            },
            {
              "label": "C",
              "jp": "配送チームとの打ち合わせ"
            },
            {
              "label": "D",
              "jp": "地元農家との試食会",
              "why": "【8】の試食会は午後1時開始で、2時より前に始まる。同じ午後の予定でも時刻を確認すること。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "日程表によると、訪問者は実演キッチンで何をしなければならないか。",
          "correct": "文書3の日程表の下の【10】に Visitors must wear the hairnet provided at the visitor center before they enter the demonstration kitchen「実演キッチンに入る前に、ビジターセンターで配られるヘアネットを着用すること」とある。wear the hairnet provided を Put on the head covering provided と言い換えており、hairnet を head covering という上位語で表している。よって、(D)が正解。 put on「〜を身に着ける」 head covering「頭を覆うもの」",
          "choices": [
            {
              "label": "A",
              "jp": "ツアーの案内役のそばにいる",
              "why": "案内役のそばにいるよう求める記述はない。"
            },
            {
              "label": "B",
              "jp": "ビジターセンターに荷物を預ける",
              "why": "visitor center はヘアネットを受け取る場所で、荷物を預ける話は出てこない。本文の語を使った引っかけ。"
            },
            {
              "label": "C",
              "jp": "食べ物の写真を撮らない",
              "why": "写真撮影についての言及はない。試食会から連想して選ばないよう注意。"
            },
            {
              "label": "D",
              "jp": "用意された頭を覆うものを着ける"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nTo: All Quarry Hill Insurance staff\nFrom: Ruth Golden, Human Resources Director\nDate: October 1\nSubject: Start time survey\n\nAs many of you know, the company is considering a change to our standard working hours. 【1】At present, all office staff work from 9:00 A.M. to 5:00 P.M. Many employees have told us that a different schedule would make their commute easier.\n\n【2】Starting in January, we plan to offer one new schedule in addition to the current one. The option chosen by the largest number of employees will be offered to all departments. 【3】Please complete the short online survey by October 15.\n\n[DOCUMENT 2]\nQuarry Hill Insurance\nStart Time Survey Results\n\n【4】Option A: 7:30 A.M. to 3:30 P.M.\nOption B: 8:00 A.M. to 4:00 P.M.\nOption C: 10:00 A.M. to 6:00 P.M.\n\n| Department | Staff | Responses | Option A | Option B | Option C |\n| Claims | 48 | 44 | 10 | 21 | 13 |\n| Customer Service | 36 | 30 | 6 | 9 | 15 |\n| 【5】Sales | 40 | 34 | 15 | 12 | 7 |\n| 【6】Accounting | 30 | 12 | 3 | 5 | 4 |\n| 【7】Total | 154 | 120 | 34 | 47 | 39 |\n\n[DOCUMENT 3]\nTo: Ruth Golden\nFrom: Michael Osei\nDate: October 30\nSubject: Survey results\n\nHi Ruth,\n\nThank you for sending the survey results this morning. 【8】I was surprised to see that fewer than half of the people in my department took part. Many of them were away at a training course in early October, so the survey was easy to miss.\n\n【9】I don't think a second survey is necessary, because the winning option was clearly ahead. However, my team should have a chance to ask questions before the new schedule begins. 【10】Could someone from your office attend our department meeting on November 18?\n\nI will also ask Ms. Kerr, our office coordinator, to post the details in the break room.\n\nRegards,\nMichael",
      "bodyJp": "[文書1]\n宛先: Quarry Hill Insurance 全従業員\n差出人: Ruth Golden、人事部長\n日付: 10月1日\n件名: 始業時刻の調査\n\nご存じの方も多いと思いますが、当社は標準の勤務時間の変更を検討しています。【1】現在、事務職員は全員、午前9時から午後5時まで勤務しています。多くの従業員から、別の勤務時間であれば通勤が楽になるという声が寄せられています。\n\n【2】1月から、現在の勤務時間に加えて新しい勤務時間を1つ設ける予定です。最も多くの従業員に選ばれた案を、全部署に導入します。【3】10月15日までに、短いオンライン調査に回答してください。\n\n[文書2]\nQuarry Hill Insurance\n始業時刻調査の結果\n\n【4】案A: 午前7時30分〜午後3時30分\n案B: 午前8時〜午後4時\n案C: 午前10時〜午後6時\n\n| 部署 | 職員数 | 回答数 | 案A | 案B | 案C |\n| 保険金請求 | 48 | 44 | 10 | 21 | 13 |\n| 顧客サービス | 36 | 30 | 6 | 9 | 15 |\n| 【5】営業 | 40 | 34 | 15 | 12 | 7 |\n| 【6】経理 | 30 | 12 | 3 | 5 | 4 |\n| 【7】合計 | 154 | 120 | 34 | 47 | 39 |\n\n[文書3]\n宛先: Ruth Golden\n差出人: Michael Osei\n日付: 10月30日\n件名: 調査結果\n\nRuth さん\n\n今朝は調査結果を送っていただき、ありがとうございました。【8】私の部署で調査に参加した人が半数に満たなかったのを見て驚きました。多くの者が10月初めに研修で不在だったので、調査を見落としやすかったのです。\n\n【9】勝った案ははっきりと上回っていたので、再調査は必要ないと思います。ただ、新しい勤務時間が始まる前に、私のチームが質問できる機会を設けるべきです。【10】11月18日の部の会議に、あなたの部署からどなたか出席していただけませんか。\n\nまた、事務コーディネーターの Kerr さんに、休憩室に詳細を掲示するよう頼んでおきます。\n\nよろしくお願いします。\nMichael",
      "gloss": [
        {
          "w": "standard working hours",
          "m": "標準の勤務時間"
        },
        {
          "w": "at present",
          "m": "現在"
        },
        {
          "w": "commute",
          "m": "通勤"
        },
        {
          "w": "in addition to",
          "m": "〜に加えて"
        },
        {
          "w": "option",
          "m": "選択肢、案"
        },
        {
          "w": "offer",
          "m": "〜を提供する、導入する"
        },
        {
          "w": "department",
          "m": "部署"
        },
        {
          "w": "survey",
          "m": "調査、アンケート"
        },
        {
          "w": "claims",
          "m": "(保険金の)請求",
          "star": "★保険会社の Claims は「保険金請求」を扱う部署。"
        },
        {
          "w": "response",
          "m": "回答"
        },
        {
          "w": "take part",
          "m": "参加する"
        },
        {
          "w": "training course",
          "m": "研修"
        },
        {
          "w": "miss",
          "m": "〜を見落とす"
        },
        {
          "w": "be ahead",
          "m": "上回っている、リードしている"
        },
        {
          "w": "office coordinator",
          "m": "事務コーディネーター"
        },
        {
          "w": "post",
          "m": "〜を掲示する"
        },
        {
          "w": "break room",
          "m": "休憩室"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "メモの目的は何か。",
          "correct": "文書1のメモは、差出人欄より人事部長の Ruth Golden さんが全従業員に宛てたもの。件名は Start time survey。【2】で1月から新しい勤務時間を1つ加える計画を伝え、【3】で Please complete the short online survey by October 15「10月15日までに短いオンライン調査に回答してほしい」と求めている。調査への回答を求めることを request feedback from employees「従業員に意見を求める」と言い換えている。よって、(D)が正解。 survey「調査、アンケート」 feedback「意見」",
          "choices": [
            {
              "label": "A",
              "jp": "調査の結果を報告するため",
              "why": "メモの時点で調査はこれから行うもの。結果は文書2で、メモでは報告していない。"
            },
            {
              "label": "B",
              "jp": "新しい部署長を紹介するため",
              "why": "新しい部署長についての言及はない。差出人の Golden さんは人事部長だが、紹介の話ではない。"
            },
            {
              "label": "C",
              "jp": "勤務時間の延長を発表するため",
              "why": "【2】は今の勤務時間に別の時間帯を加える話で、【4】の案もすべて8時間。延長ではない。"
            },
            {
              "label": "D",
              "jp": "従業員に意見を求めるため"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "営業部について何が示されているか。",
          "correct": "文書2の調査結果の表で、【5】の Sales の行は Option A が15、B が12、C が7で、A が最も多い。表の上の【4】によると Option A は 7:30 A.M. to 3:30 P.M. で、三つの案の中で始業が最も早い。これを preferred the earliest start time「最も早い始業時刻を好んだ」と言い換えている。よって、(D)が正解。 prefer「〜を好む」 response rate「回答率」",
          "choices": [
            {
              "label": "A",
              "jp": "職員数が最も多い。",
              "why": "職員数が最も多いのは Claims の48人。Sales は40人。"
            },
            {
              "label": "B",
              "jp": "回答率が最も低かった。",
              "why": "Sales は40人中34人(85%)が回答。最も低いのは【6】の Accounting で、30人中12人(40%)。"
            },
            {
              "label": "C",
              "jp": "Claims と同じ案を選んだ。",
              "why": "Claims で最も多いのは Option B の21で、Sales の Option A とは異なる。"
            },
            {
              "label": "D",
              "jp": "最も早い始業時刻を好んだ。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "1月から導入される可能性が高い勤務時間はどれか。",
          "correct": "2つの文書を組み合わせる問題。文書1のメモの【2】に The option chosen by the largest number of employees will be offered to all departments「最も多くの従業員が選んだ案を全部署に導入する」とある。文書2の【7】の Total の行を見ると、Option A は34、B は47、C は39で、B が最多(34+47+39=120 で回答数の合計と一致する)。【4】で Option B は 8:00 A.M. to 4:00 P.M.。よって、(C)が正解。 option「選択肢、案」 offer「〜を提供する、導入する」",
          "choices": [
            {
              "label": "A",
              "jp": "午前7時30分〜午後3時30分",
              "why": "Option A は Sales で最も多かったが、全体では34で最多ではない。"
            },
            {
              "label": "B",
              "jp": "午前9時〜午後5時",
              "why": "【1】の現在の勤務時間。新しく加える案ではない。"
            },
            {
              "label": "C",
              "jp": "午前8時〜午後4時"
            },
            {
              "label": "D",
              "jp": "午前10時〜午後6時",
              "why": "Option C は Customer Service で最も多かった案だが、全体では39で B の47に届かない。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Osei さんはどの部署を率いていると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【8】に fewer than half of the people in my department took part「私の部署で参加した人は半数に満たなかった」とある。文書2の表で回答数を職員数と比べると、Claims は48人中44人、Customer Service は36人中30人、Sales は40人中34人で、いずれも半数を超える。半数に満たないのは【6】の Accounting の30人中12人だけなので、Osei さんは経理部を率いていると判断できる。よって、(A)が正解。 take part「参加する」 fewer than half「半数未満」",
          "choices": [
            {
              "label": "A",
              "jp": "経理部"
            },
            {
              "label": "B",
              "jp": "顧客サービス部",
              "why": "36人中30人が回答しており、半数を超えている。案Cが最多の部署という点に惑わされないよう注意。"
            },
            {
              "label": "C",
              "jp": "営業部",
              "why": "【5】のとおり40人中34人が回答し、半数を大きく超えている。"
            },
            {
              "label": "D",
              "jp": "保険金請求部",
              "why": "48人中44人が回答しており、回答の割合は4部署で最も高い。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Osei さんは Golden さんに何をするよう頼んでいるか。",
          "correct": "文書3のメールは、宛先と署名より Michael Osei さんが人事部長の Ruth Golden さんに宛てたもの。第2段落の【10】に Could someone from your office attend our department meeting on November 18?「11月18日の部の会議に、あなたの部署からどなたか出席してもらえないか」とある。someone from your office を a staff member と、attend our department meeting を Send ... to a meeting と言い換えている。よって、(C)が正解。 attend「〜に出席する」 department meeting「部の会議」",
          "choices": [
            {
              "label": "A",
              "jp": "休憩室に掲示をする",
              "why": "休憩室への掲示は最終段落で事務コーディネーターの Kerr さんに頼む仕事で、Golden さんへの依頼ではない。"
            },
            {
              "label": "B",
              "jp": "職員に再調査をする",
              "why": "【9】で a second survey は necessary ではないと述べており、逆の内容。"
            },
            {
              "label": "C",
              "jp": "会議に職員を1人送る"
            },
            {
              "label": "D",
              "jp": "調査の締め切りを延ばす",
              "why": "締め切りは【3】の10月15日で、メールの時点で既に過ぎている。延長の話は出てこない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_10;
