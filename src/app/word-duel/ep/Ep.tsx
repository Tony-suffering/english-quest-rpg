'use client';
/**
 * 1日1話の縦読み漫画。第1話「990番の紙」。
 * 台詞は quest-story.json の rail_haru を そのまま(1文字も変えない)絵の中に描かせてある。足したのは 竜の場面の地の文2つと、言葉を当てる札。
 * 絵は白黒の漫画のページ(scripts/duel-ep-manga.mjs。字なしの p1… を下絵に、吹き出しと台詞ごと描いた m1… が public/duel/ep/1)。字は1文字ずつ目で照らしてある。
 * 絵柄は2つ(薄い -u が今の表、濃い 無印 が前の版。右下で切りかえ)。英語版(-ue)にも切りかえられ、吹き出しを押すと その下に もう片方の言葉が出る。
 * 言葉を当てるまで 続きのコマは出ない。音は鳴らさない(電車で読む)。言葉の声は、終わりの札で 押した時だけ。
 */
import { useMemo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import type { Scene as GaranSc } from '../quest/GaranScene';
import { KAI } from './kaisetsu';
import { track } from '@/lib/duel-track';
import { logItem } from '@/components/toeic/scoreMeter';
import { wordItem } from '@/components/toeic/toeicIrt';

const INK = '#14110D', PAPER = '#F8F6F0', serif = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
const fc = (s: string, n?: string) => { try { track('quest', s, n); } catch { /* 送れなくても読める */ } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** 1ページ = 字入りの漫画の1枚(吹き出しと台詞は絵の中)。間に「消えた言葉」の札 */
type P =
    | { k: 'page'; src: string }
    | { k: 'word'; id: string; en: string; ja: string; ng: [string, string]; band: number; /** 「勝負をはさむ」を選んだ人には、この札の代わりに 短い勝負が出る */ fight?: boolean }
    | { k: 'art'; src: string; pos?: string; /** 旅(ゲーム)の その場面の演出を そのまま動かす。灯り・雨・波・泡(quest/GaranScene)。本人「既にストーリーも演出もエフェクトもある。それをミックス」 */ live?: GaranSc }
    | { k: 'nod' };
const PANELS1: P[] = [
    { k: 'page', src: 'm1' },
    { k: 'word', id: 'tw883', en: 'remove', ja: '取り除く', ng: ['replace', 'reduce'], band: 600 },
    { k: 'page', src: 'm2' },
    { k: 'word', id: 'tw878', en: 'protect', ja: '守る', ng: ['permit', 'postpone'], band: 600 },
    { k: 'page', src: 'm3b' },
    { k: 'word', id: 'tw290', en: 'repair', ja: '直す', ng: ['renew', 'review'], band: 500 },
    { k: 'art', src: '/duel/story/o1.webp', pos: '50% 30%' },
    { k: 'page', src: 'm4' },
    { k: 'page', src: 'm4b' },
    { k: 'word', id: 'tw474', en: 'recover', ja: '取り戻す', ng: ['reduce', 'reject'], band: 600, fight: true },
    { k: 'page', src: 'm5' },
    { k: 'word', id: 'tw330', en: 'absent', ja: '不在の', ng: ['ancient', 'absorb'], band: 500 },
    { k: 'art', src: '/duel/story/o5.webp', pos: '50% 24%' },
    { k: 'page', src: 'm6' },
    { k: 'nod' },
];
/** 吹き出し1つ = 絵の中の場所(1024x1536 の中の 左・上・右・下)と、日本語・英語。押すと もう片方の言葉が出る */
type B = { r: [number, number, number, number]; ja: string; en: string };
const TALK1: Record<string, B[]> = {
    m1: [{ r: [790, 30, 1000, 390], ja: '森の入り口。\n紙でできた竜が、道をふさいでいた。', en: 'The forest entrance.\nA dragon made of paper was blocking the road.' }],
    m2: [
        { r: [725, 30, 955, 235], ja: '相棒が、ひと声鳴いた。\n竜は白い紙を一枚落とし、森の奥へ消えた。', en: 'My partner gave one cry.\nThe dragon dropped a single white sheet and vanished into the forest.' },
        { r: [35, 305, 305, 540], ja: '森の入り口。\n老人がひとり、茶をいれていた。\n茶碗は二つ。\n座っているのは、一人。', en: 'The forest entrance.\nAn old man was making tea, alone.\nTwo bowls.\nOnly one person sitting.' },
        { r: [60, 585, 375, 945], ja: '竜を追い払ったのは、おまえか。\n……その手の紙、見せてみろ。', en: 'So you drove off the dragon.\n...That paper in your hand. Show me.' },
        { r: [28, 1168, 285, 1320], ja: '竜が落としていった、白い紙。\nすみに小さく「990」と番号が打ってある。\n字は、どこにもない。', en: 'The white sheet the dragon dropped.\nIn the corner, a small number: 990.\nNot a single word on it.' },
        { r: [465, 1175, 665, 1505], ja: 'おれはホサク。\nこの島の札守だ。\n言葉を札に書いて、守る仕事をしていた。', en: 'I am Hosaku, the card keeper of this island.\nI wrote words on cards.\nMy job was to protect them.' },
    ],
    m3b: [
        { r: [805, 50, 1000, 400], ja: 'この島ではな、言葉に力がある。', en: 'On this island, words have power.' },
        { r: [585, 100, 810, 470], ja: '「直す」と言えば 物が直る。\n「届ける」と言えば 荷が届く。', en: "Say 'repair' and a thing is repaired.\nSay 'deliver' and the goods arrive." },
        { r: [640, 470, 835, 830], ja: '正しく言えた者にだけ、だ。', en: 'But only for those who say it right.' },
    ],
    m4: [
        { r: [765, 30, 1005, 300], ja: 'ひと月前の朝、白い服の連中が 空いっぱいに紙を広げた。\n白紙団だ。', en: 'One month ago, in the morning, people in white spread paper all across the sky.\nThe Blank Paper Order.' },
        { r: [655, 225, 880, 480], ja: '島の言葉を 990、ぜんぶ 紙に吸いとっていった。', en: 'They took 990 words from this island and sucked them all into paper.' },
        { r: [565, 570, 740, 790], ja: '言葉をなくした物は、止まる。\n荷車も、船も、時計も。', en: 'A thing that loses its word stops.\nCarts, ships, clocks.' },
        { r: [555, 790, 705, 1020], ja: '人も、言おうとした事が 口から出なくなる。', en: 'People too.\nWhat they try to say will not come out.' },
        { r: [28, 565, 200, 885], ja: 'きみは 答えようとした。\n声が、出なかった。\nひと月前の あの朝から、ずっと そうだ。', en: 'You tried to answer.\nNo voice came out.\nIt has been that way since that morning a month ago.' },
        { r: [70, 1085, 360, 1470], ja: '……声が出んのか。\nあの朝、広場の まん中にいた子だな。', en: '...You cannot speak?\nYou are the kid who stood in the middle of the square that morning.' },
    ],
    m4b: [
        { r: [780, 25, 1000, 330], ja: '紙の渦の、真下に。\n言葉を いちばん多く 持っていかれた。', en: 'Right under the paper vortex.\nYou lost more words than anyone.' },
        { r: [680, 545, 960, 810], ja: '案ずるな。\n英語で一つ当てるたびに、おまえの言葉も 一つ戻る。', en: 'Do not worry.\nEach time you get one right in English, you recover one of your words.' },
        { r: [600, 800, 880, 1100], ja: '声は、いちばん最後だ。\nいちばん言いたい事が 決まったときに、出る。', en: 'Your voice comes last.\nIt comes out when you have decided what you most want to say.' },
        { r: [790, 1140, 985, 1380], ja: '紙は、野生の子らが くわえて逃げた。', en: 'The wild ones ran off with the sheets in their mouths.' },
        { r: [85, 1135, 350, 1430], ja: '勝負で その言葉を当てりゃ、紙は破れて、言葉が戻る。\nさっき おまえの相棒が やったようにな。', en: 'Get the word right in a match and the sheet tears. The word returns.\nJust as your partner did back there.' },
    ],
    m5: [
        { r: [145, 40, 350, 300], ja: '老人は、白い紙を 夕日にかざした。', en: 'The old man held the white sheet up to the evening sun.' },
        { r: [545, 75, 770, 390], ja: '990 の言葉には 番号がある。\n1番から順に、むずかしくなる。', en: 'The 990 words are numbered.\nFrom No. 1 on, they get harder.' },
        { r: [520, 375, 740, 710], ja: 'おれは若いころ、989番まで言えた。\n島で、いちばんだった。', en: 'When I was young, I could say up to No. 989.\nI was the best on the island.' },
        { r: [660, 840, 990, 1110], ja: 'これが、その次だ。\n990番。最後の一つ。\n……意味も、つづりも 知っとる。\n口が、言わねえんだ。', en: 'This is the next one.\nNo. 990. The last one.\n...I know what it means. I know how to spell it.\nMy mouth just will not say it.' },
        { r: [805, 1130, 1000, 1420], ja: '老人は、だれもいない席の さめた茶碗を見た。', en: "The old man looked at the cold tea bowl in front of the absent one's seat." },
    ],
    m6: [
        { r: [270, 20, 665, 300], ja: '王城の塔のてっぺんで、990 ぜんぶ言えた者は「言葉の王」と呼ばれる。\nまだ、だれも なっとらん。', en: 'At the top of the royal tower, whoever can say all 990 is called the King of Words.\nNo one has made it yet.' },
        { r: [15, 480, 320, 730], ja: 'この紙は、おまえが持ってけ。\nおれには開けられん。', en: 'Take this sheet with you.\nI cannot open it.' },
        { r: [390, 810, 640, 1065], ja: '……おまえ、やるか。', en: '...Will you do it?' },
    ],
};
/**
 * 第2話「百回呼んだ名前」(2026-12-24)。台詞は rail_kai / rail_takibi / rail_steal / rail_vow の頭 のまま。絵は scripts/duel-ep2-manga.mjs(1回で字入りの中間を描く)。
 * つかみ = 知らない少年が走ってきて、相棒の名前を呼ぶと 相棒が笑う。おわり = その名前が、目の前で消える。色は 巻頭と、色が消える最後のページの上のコマだけ。
 */
const PANELS2: P[] = [
    { k: 'page', src: 'm1' },
    { k: 'word', id: 'tw886', en: 'respond', ja: '返答する', ng: ['resign', 'restore'], band: 600 },
    { k: 'page', src: 'm2' },
    { k: 'word', id: 'tw340', en: 'frequently', ja: 'しばしば', ng: ['formerly', 'fortunately'], band: 500 },
    { k: 'art', src: '/duel/rail/vs.webp', pos: '50% 20%' },
    { k: 'page', src: 'm3' },
    { k: 'page', src: 'm4' },
    { k: 'page', src: 'm5' },
    { k: 'word', id: 'tw881', en: 'recognize', ja: '見分ける', ng: ['recommend', 'reorganize'], band: 600 },
    { k: 'page', src: 'm6' },
    { k: 'word', id: 'tw397', en: 'improve', ja: 'よくなる', ng: ['approve', 'involve'], band: 500 },
    { k: 'page', src: 'm7' },
    { k: 'word', id: 'tw304', en: 'apologize', ja: '謝る', ng: ['appreciate', 'organize'], band: 500 },
    { k: 'page', src: 'm8' },
    { k: 'nod' },
];
const TALK2: Record<string, B[]> = {
    m1: [
        { r: [730, 20, 990, 400], ja: 'おーい！\nおまえも、相棒もらったのか！', en: 'Heeey!\nDid you get a partner too?' },
        { r: [765, 880, 1005, 1165], ja: 'おれはトワキ。こいつはコハク。', en: 'I am Towaki. This is Kohaku.' },
        { r: [28, 885, 345, 1185], ja: '名前を呼ぶとさ、笑うんだぜ。\nコハク！　ほらな！', en: 'When I call his name, he smiles.\nKohaku! See?' },
    ],
    m2: [
        { r: [705, 36, 968, 400], ja: '今朝からもう、百回呼んだ。', en: 'I have called him a hundred times since this morning.' },
        { r: [448, 655, 685, 985], ja: '……よし、勝負だ。どっちが早いか！', en: "...All right, a match. Let's see who is faster!" },
        { r: [690, 1185, 978, 1495], ja: 'くっそー、負けた！\nコハク、帰って特訓だ！', en: 'Aargh, I lost!\nKohaku, we are going home to train!' },
    ],
    m3: [
        { r: [700, 34, 1004, 352], ja: 'ジムを出ると、日が暮れていた。\n森のはずれで、トワキが火を起こしている。', en: 'When you left the gym, the sun had set.\nAt the edge of the forest, Towaki was making a fire.' },
        { r: [48, 565, 390, 930], ja: 'おう。勝ったんだろ。顔に書いてある。\n……座れよ。', en: 'Hey. You won, right? It is written on your face.\n...Sit down.' },
        { r: [758, 1118, 1004, 1455], ja: 'コハクは トワキのひざで、もう半分 寝ていた。', en: "Kohaku was on Towaki's lap, already half asleep." },
    ],
    m4: [
        { r: [735, 16, 1016, 328], ja: 'おれさ。七つまで、しゃべれなかったんだ。', en: 'You know... I could not speak until I was seven.' },
        { r: [400, 515, 1022, 835], ja: '言葉は ここまで来てんのに、最初の音で つっかえる。\n「お、お、お」って。みんな笑った。だから、黙ってた。', en: 'The words came right up to here, but I got stuck on the first sound.\n"O, o, o." Everyone laughed. So I stayed quiet.' },
        { r: [30, 815, 300, 1315], ja: '黙ってると、楽だぞ。だれにも笑われない。\n……だれにも、呼んでもらえないけどな。', en: 'Staying quiet is easy. No one laughs at you.\n...No one calls your name, either.' },
        { r: [812, 1332, 970, 1526], ja: '火が、ぱちりと はぜた。', en: 'The fire popped.' },
    ],
    m5: [
        { r: [400, 22, 978, 364], ja: '七つの冬に、こいつが うちの納屋に迷いこんできた。\nやせて、ふるえてて。追い出されると思ったんだろうな。すみっこで かたまってた。', en: 'The winter I was seven, this one wandered into our barn.\nHe was thin and shaking. I guess he thought we would throw him out. He froze in the corner.' },
        { r: [628, 695, 966, 1026], ja: '呼んでやりたかった。こっち来い、って。\nでも「こ」で つっかえた。「こ、こ、こ」', en: 'I wanted to call him. Come here.\nBut I got stuck on "ko." "Ko, ko, ko."' },
        { r: [22, 1082, 364, 1496], ja: 'そしたら こいつ、しっぽ振って 寄ってきたんだ。\n「こ、こ」が、自分の名前だと 思ったらしい。', en: 'Then he wagged his tail and came over.\nI guess he thought "ko, ko" was his name.' },
    ],
    m6: [
        { r: [30, 28, 246, 346], ja: 'トワキは笑った。\n眠ったままのコハクの耳が、ぴくりと動いた。', en: "Towaki laughed.\nKohaku's ear twitched in his sleep." },
        { r: [18, 480, 354, 1064], ja: '笑わなかったのは、こいつが初めてだ。だから、ちゃんと 呼んでやろうと思って、毎日 練習した。\nこ、は、く。コハク。', en: 'He was the first one who did not laugh. So I wanted to call him properly, and I practiced every day.\nKo, ha, ku. Kohaku.' },
        { r: [36, 1202, 282, 1508], ja: '生まれて初めて、つっかえずに言えた 言葉なんだ。\nこいつの名前が。', en: 'It was the first word in my life I said without getting stuck.\nHis name.' },
    ],
    m7: [
        { r: [790, 28, 998, 352], ja: 'きみは 何も言わなかった。\nトワキも、それ以上は 言わなかった。', en: 'You said nothing.\nTowaki said nothing more.' },
        { r: [735, 545, 1016, 1064], ja: '……おまえ、しゃべんねえな。いいな、それ。\nおれは 黙るのが、まだ 少し こわい。', en: '...You do not talk. I like that.\nMe, I am still a little afraid of being quiet.' },
        { r: [820, 1154, 980, 1496], ja: '火が小さくなった。\n森が、静かすぎた。', en: 'The fire grew small.\nThe forest was too quiet.' },
    ],
    m8: [
        { r: [798, 28, 1008, 288], ja: '顔を上げると、月の下に 白い服の女が立っていた。', en: 'When you looked up, a woman in white stood under the moon.' },
        { r: [352, 198, 604, 764], ja: 'ごめんね。この子の名前、もらっていく。\n名前がなければ、呼ばれて傷つくことも ないでしょう。', en: "I am sorry. I am taking this one's name.\nWithout a name, he can never be hurt by being called." },
        { r: [32, 22, 308, 334], ja: '女が、白い紙を一枚 閉じた。\nコハクから、色が消えていく。', en: 'The woman closed one white sheet.\nThe colour drained from Kohaku.' },
        { r: [652, 928, 1012, 1424], ja: 'こ……。こ、こ……。……出ねえ。\nなんて、名前だっけ。百回、呼んだのに。', en: 'Ko... Ko, ko... ...It will not come out.\nWhat was his name? I called it a hundred times.' },
    ],
};
/** 声の国「海は、静かですか」前編(ガランドン)。台詞は quest/Garan.tsx の NIGHT / DOWN / MEM のまま */
const PANELS3: P[] = [
    { k: 'page', src: 'm1' },
    { k: 'word', id: 'tw320', en: 'resident', ja: '住民', ng: ['president', 'resistant'], band: 500 },
    { k: 'page', src: 'm2' },
    { k: 'art', src: '/duel/garan/out.webp', pos: '50% 40%', live: 'out' },
    { k: 'word', id: 'tw281', en: 'deliver', ja: '配達する', ng: ['delete', 'delay'], band: 500 },
    { k: 'page', src: 'm3' },
    { k: 'page', src: 'm4' },
    { k: 'word', id: 'tw005', en: 'confirm', ja: '確認する', ng: ['conform', 'conflict'], band: 500 },
    { k: 'page', src: 'm5' },
    { k: 'art', src: '/duel/garan/seabed.webp', pos: '50% 50%', live: 'seabed' },
    { k: 'page', src: 'm6' },
    { k: 'word', id: 'tw553', en: 'retrieve', ja: '回収する', ng: ['relieve', 'retire'], band: 700 },
    { k: 'page', src: 'm7' },
    { k: 'art', src: '/duel/garan/sink.webp', pos: '50% 50%', live: 'sink' },
    { k: 'word', id: 'tw878', en: 'protect', ja: '守る', ng: ['project', 'protest'], band: 600 },
    { k: 'page', src: 'm8' },
    { k: 'nod' },
];
const TALK3: Record<string, B[]> = {
    m1: [
        { r: [702, 470, 1002, 865], ja: '港に、ばけものが出た。\n夜中に、家の戸を 一軒ずつ たたいて回るんだと。', en: 'A monster showed up in the harbor.\nThey say it knocks on every door, one by one, at midnight.' },
        { r: [258, 560, 414, 810], ja: '……出たら、どうなるの。', en: '...What happens when it comes?' },
        { r: [758, 1120, 996, 1460], ja: 'じっと顔を見て、頭を下げて、となりの家へ行く。', en: 'It stares at your face, bows, and goes to the next house.' },
        { r: [20, 1125, 136, 1380], ja: '礼儀正しいな。', en: 'How polite.' },
    ],
    m2: [
        { r: [820, 30, 994, 178], ja: 'コン、コン。', en: 'Knock, knock.' },
        { r: [502, 306, 676, 565], ja: '……おまえ、出ろよ。', en: '...You get it.' },
        { r: [10, 300, 190, 588], ja: 'ここ、あんたの部屋でしょ。', en: 'This is your room, right?' },
        { r: [788, 710, 970, 970], ja: '戸の外に、海が 立っていた。', en: 'Outside the door, the sea was standing.' },
    ],
    m3: [
        { r: [762, 30, 970, 342], ja: 'さびた鎧。すきまから、花。\n胸に、小さな灯り。', en: 'Rusted armor. Flowers in the cracks.\nA small light in its chest.' },
        { r: [848, 636, 974, 912], ja: '……中、からっぽだぞ。', en: '...It is empty inside.' },
        { r: [26, 672, 188, 948], ja: '……そとは、どうなってるの。', en: '...What is it like outside?' },
        { r: [770, 1098, 932, 1380], ja: '声は、胸のところでしか しなかった。', en: 'The voice came only from the chest.' },
    ],
    m4: [
        { r: [24, 36, 282, 324], ja: '見えてるものを、そのまま言ってやれ。', en: 'Tell it what you see, just as it is.' },
        { r: [24, 504, 360, 768], ja: 'うそが ひとつでも混じると、こいつは しまる。', en: 'If even one lie gets in, this one shuts.' },
        { r: [60, 816, 350, 1270], ja: '町の窓を、ひとつずつ のぞこう。\n声が4つ する。ほんとうを言ってるのは、ひとつだけ。', en: "Let's look into the town's windows, one by one.\nYou will hear four voices. Only one tells the truth." },
    ],
    m5: [
        { r: [778, 30, 968, 360], ja: '……だれ。', en: '...Who is it?' },
        { r: [664, 564, 982, 888], ja: 'トワキだ。おまえが いま、たたいた戸のやつ。', en: 'Towaki. The one whose door you just knocked on.' },
        { r: [694, 1110, 910, 1464], ja: 'そとは、こわい。うそを つくから。', en: 'Outside is scary. Because it lies.' },
    ],
    m6: [
        { r: [766, 30, 974, 336], ja: '鎧は、海の底を 歩いて帰ってきた。何十年も。', en: 'The armor walked home along the bottom of the sea. For decades.' },
        { r: [50, 708, 248, 960], ja: 'ずっと、ゴツン、ゴツンって。', en: 'All that time. Thud, thud.' },
        { r: [14, 1062, 218, 1428], ja: '足音だ。……ずっと、中で聞いてたんだ。', en: 'Footsteps. ...All that time, listening from inside.' },
    ],
    m7: [
        { r: [84, 30, 492, 324], ja: '……この鎧は、沈んだ船を引き上げる、潜水の鎧だ。\nおれの おやじが着てた。', en: '...This armor is a diving suit for pulling up sunken ships.\nMy father wore it.' },
        { r: [732, 1038, 996, 1380], ja: 'あの夜。おやじの乗った船が、沈んだ。', en: 'That night, the ship my father was on went down.' },
    ],
    m8: [
        { r: [820, 30, 994, 336], ja: '鎧は、ひとり用だった。', en: 'The armor was made for one.' },
        { r: [22, 510, 238, 960], ja: 'おやじは 鎧を脱いで、いちばん小さい子を 中に入れた。', en: 'My father took it off and put the smallest child inside.' },
    ],
};
/** 1話ぶんの材料。読み方(言葉・絵・札・ゲームの絵・勝負)は 全部の話で同じ物を使う(PREF)。どこまで読んだかは 話ごと */
type EpData = { no: number; title: string; key: string; dir: string; cover: string; coverPos: string; panels: P[]; talk: Record<string, B[]>; color: string[]; /** 薄い・濃い の絵がある話か */ inks: boolean; /** 全ページの色の絵がある話か。無い話は 必要な所だけ色(2026-12-24 本人「必要なところだけカラーでいい」) */ full: boolean; nod: string; /** 「第N話」の代わりに出す呼び名(別の入口の話) */ tag?: string; endArt: string; endPos: string; next: { title: string; href?: string } };
const EPS: Record<number, EpData> = {
    1: { no: 1, title: '990番の紙', key: 'duel:ep1:v1', dir: '/duel/ep/1/', cover: '/duel/first/key/kv1.webp', coverPos: '50% 30%', panels: PANELS1, talk: TALK1, color: ['m1'], inks: true, full: true, nod: 'うなずく', endArt: '/duel/story/o3.webp', endPos: '50% 20%', next: { title: '第2話　百回呼んだ名前', href: '/word-duel/ep/2' } },
    2: { no: 2, title: '百回呼んだ名前', key: 'duel:ep2:v1', dir: '/duel/ep/2/', cover: '/duel/rail/vs.webp', coverPos: '50% 22%', panels: PANELS2, talk: TALK2, color: ['m1', 'm8'], inks: false, full: true, nod: '腕をつかむ', endArt: '/duel/story/o4.webp', endPos: '50% 40%', next: { title: '第3話　連れてけ' } },
    3: { no: 3, tag: '声の国　前編', title: '海は、静かですか', key: 'duel:ep3:v1', dir: '/duel/ep/garan1/', cover: '/duel/garan/out.webp', coverPos: '50% 30%', panels: PANELS3, talk: TALK3, color: ['m1', 'm8'], inks: false, full: true, nod: '胸の扉に 手を当てる', endArt: '/duel/garan/doors.webp', endPos: '50% 50%', next: { title: '後編　さんぜん、ろく' } },
};
const PREF = 'duel:ep:pref';
type Lang = 'ja' | 'en';
type Save = { w: string[]; nod?: boolean; done?: string; exam?: string; lang?: Lang; koi?: boolean; /** 絵柄。無し=中間(表・2026-12-24 本人「中間のがいいに決まってて、時々カラーをはさむ」)、u=薄い、k=濃い。前の koi は k と同じ */ ink?: 'u' | 'k' | 'c' | 'w'; /** 英語の札を当てずに 読むだけ */ read?: boolean; /** ゲームの色の絵を 途中にはさむ */ art?: boolean; /** 途中に 短い勝負をはさむ */ game?: boolean; pk?: string[]; en?: boolean };
const load = (key: string): Save => { let s: Save = { w: [] }; try { const j = JSON.parse(localStorage.getItem(key) || 'null'); if (j && Array.isArray(j.w)) s = j; const pf = JSON.parse(localStorage.getItem(PREF) || 'null'); if (pf && typeof pf === 'object') s = { ...s, ...pf }; } catch { /* 読めなければ最初から */ } return s; };

function Word({ p, got, onGot }: { p: Extract<P, { k: 'word' }>; got: boolean; onGot: (miss: number) => void }) {
    const [ng, setNg] = useState<string[]>([]), [opts] = useState(() => [p.en, ...p.ng].sort(() => Math.random() - .5));
    if (got) return <div data-ep-got style={{ margin: '34px auto', textAlign: 'center', animation: 'ep-in .5s both' }}><div style={{ display: 'inline-block', padding: '9px 28px', borderTop: `2px solid ${INK}`, borderBottom: `2px solid ${INK}`, fontFamily: serif, color: INK }}><div style={{ fontSize: 27, fontWeight: 900, letterSpacing: 2 }}>{p.en}</div><div style={{ fontSize: 12, color: '#6B6355', marginTop: 1 }}>{p.ja}</div></div></div>;
    return (
        <div data-ep-word style={{ margin: '34px 14px 60px', padding: '24px 18px 14px', background: INK, color: '#fff', textAlign: 'center', animation: 'ep-in .5s both' }}>
            <div style={{ fontSize: 11, letterSpacing: 4, color: '#B9B2A2' }}>消えた言葉</div>
            <div style={{ fontFamily: serif, fontSize: 32, fontWeight: 900, margin: '6px 0 18px' }}>{p.ja}</div>
            {opts.map(w => { const no = ng.includes(w); return <button key={w} data-ep-pick={w === p.en ? 'ok' : 'ng'} disabled={no} onClick={() => { if (w === p.en) onGot(ng.length); else setNg(a => [...a, w]); }} style={{ display: 'block', width: '100%', margin: '0 0 8px', padding: '13px 0', borderRadius: 0, border: `1.5px solid ${no ? '#4A443A' : '#fff'}`, background: no ? 'transparent' : '#fff', color: no ? '#6B6355' : INK, fontSize: 19, fontWeight: 800, letterSpacing: 1, fontFamily: 'inherit', textDecoration: no ? 'line-through' : undefined, cursor: 'pointer' }}>{w}</button>; })}
            <div style={{ fontSize: 11, color: '#B9B2A2', marginTop: 8 }}>当てると、続きが出る</div>
        </div>
    );
}

/**
 * 漫画の途中の 短い勝負(2026-12-24 本人「途中にゲームが入ったっていい。でも漫画が核で」)。「読み方を変える」で選んだ人にだけ出る。
 * ホサクの台詞「勝負で その言葉を当てりゃ、紙は破れて、言葉が戻る」の直後。野生の子が 紙をくわえている。3つ当てると 紙が破れる。
 * 前の2問は この話で もう当てた言葉(おさらい)、最後が 新しい言葉。音は鳴らさない。
 */
function Fight({ qs, onWin }: { qs: Extract<P, { k: 'word' }>[]; onWin: (miss: number) => void }) {
    const [i, setI] = useState(0), [ng, setNg] = useState<string[]>([]), [hit, setHit] = useState(0), [miss, setMiss] = useState(0), [won, setWon] = useState(false);
    const q = qs[i], opts = useMemo(() => [q.en, ...q.ng].sort((a, c) => (a.charCodeAt(1) + i * 7) % 5 - (c.charCodeAt(1) + i * 7) % 5), [q, i]);
    const pick = (w: string) => {
        if (won || hit) return;
        if (w !== q.en) { setNg(a => [...a, w]); setMiss(m => m + 1); return; }
        setHit(1); window.setTimeout(() => { setHit(0); setNg([]); if (i + 1 < qs.length) setI(i + 1); else { setWon(true); window.setTimeout(() => onWin(miss), 1500); } }, 700);
    };
    return (
        <div data-ep-fight={i} style={{ position: 'relative', margin: '34px 0 60px', color: '#fff', background: '#0B0907 url(/duel/arena/501.webp) 50% 60% / cover', overflow: 'hidden', animation: 'ep-in .5s both' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,9,7,.25), rgba(11,9,7,.1) 40%, rgba(11,9,7,.92) 74%)' }} />
            <div style={{ position: 'relative', padding: '16px 16px 14px', textAlign: 'center' }}>
                <div style={{ fontSize: 11, letterSpacing: 4, textShadow: '0 1px 6px #000' }}>野生の子が 紙をくわえている</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 8 }}>{qs.map((_, k) => <i key={k} data-ep-tear={k < i || won ? 1 : 0} style={{ width: 34, height: 5, background: k < i || won ? '#F6C85F' : 'rgba(255,255,255,.35)', transition: 'background .3s' }} />)}</div>
                <div style={{ position: 'relative', height: 210, margin: '6px 0 0' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/study-monster/dark-1.webp" alt="" style={{ display: 'block', height: '100%', margin: '0 auto', objectFit: 'contain', filter: `drop-shadow(0 10px 18px rgba(0,0,0,.6))${hit ? ' brightness(2.2)' : ''}`, animation: won ? 'ep-run .9s .5s ease-in both' : hit ? 'ep-hit .5s both' : 'ep-bob 1.8s ease-in-out infinite' }} />
                    <i aria-hidden style={{ position: 'absolute', left: '50%', top: '52%', width: 40, height: 52, marginLeft: 54, background: '#FFFDF4', boxShadow: '0 0 18px rgba(255,240,190,.9)', rotate: '14deg', clipPath: won ? 'polygon(0 0, 46% 0, 34% 100%, 0 100%)' : undefined, animation: won ? 'ep-tear .9s both' : undefined }} />
                </div>
                {won ? <div data-ep-fight-won style={{ padding: '22px 0 26px', fontFamily: serif, animation: 'ep-in .4s both' }}><div style={{ fontSize: 12, letterSpacing: 4 }}>紙が破れた</div><div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 2, color: '#FFE9A0', marginTop: 4 }}>{qs[qs.length - 1].en}</div></div> : <>
                    <div style={{ fontSize: 11, letterSpacing: 4, color: '#D9D0BC', marginTop: 6 }}>{i + 1 < qs.length ? 'もう当てた言葉' : '消えた言葉'}</div>
                    <div style={{ fontFamily: serif, fontSize: 30, fontWeight: 900, margin: '2px 0 12px', textShadow: '0 2px 10px #000' }}>{q.ja}</div>
                    {opts.map(w => { const no = ng.includes(w); return <button key={w} data-ep-fpick={w === q.en ? 'ok' : 'ng'} disabled={no} onClick={() => pick(w)} style={{ display: 'block', width: '100%', margin: '0 0 8px', padding: '12px 0', borderRadius: 0, border: `1.5px solid ${no ? 'rgba(255,255,255,.2)' : '#fff'}`, background: no ? 'transparent' : 'rgba(255,255,255,.96)', color: no ? 'rgba(255,255,255,.35)' : INK, fontSize: 19, fontWeight: 800, letterSpacing: 1, fontFamily: 'inherit', cursor: 'pointer', textDecoration: no ? 'line-through' : undefined }}>{w}</button>; })}
                </>}
            </div>
        </div>
    );
}

/** 漫画の1ページ。吹き出しを押すと、その下に もう片方の言葉が出る(もう1度押すか 絵を押すと消える) */
/** 色で見せるページ(巻頭カラー)。ほかは白黒 */
/** 旅の演出を 漫画の間に はさむ。画面に入った時だけ動かす(電池と熱のため)。音は鳴らさない */
const GaranLive = dynamic(() => import('../quest/GaranScene'), { ssr: false });
function Live({ sc, src, pos }: { sc: GaranSc; src: string; pos: string }) {
    const box = useRef<HTMLDivElement | null>(null), [on, setOn] = useState(false);
    useEffect(() => { const el = box.current; if (!el || !('IntersectionObserver' in window)) return; const io = new IntersectionObserver(es => setOn(es.some(e => e.isIntersecting)), { rootMargin: '120px 0px' }); io.observe(el); return () => io.disconnect(); }, []);
    return <div ref={box} data-ep-live={on ? sc : ''} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: `#0B0907 url(${src}) ${pos} / cover` }}>{on && <GaranLive sc={sc} v={{ open: 0 }} />}</div>;
}
function Page({ d, src, lang, ink, mark, onPeek, dbg }: { d: EpData; src: string; lang: Lang; ink: '' | 'u' | 'k' | 'c' | 'w'; mark: { 'data-ep-after'?: string }; onPeek: (id: string) => void; dbg: boolean }) {
    const [at, setAt] = useState(-1), bs = d.talk[src] || [], b = bs[at], kai = b ? KAI[d.no]?.[`${src}-${at}`] : undefined;
    // 解説は 画面の下に1つだけ。ほかのページの吹き出しを押したら こちらは閉じる
    useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent).detail !== src) setAt(-1); }; window.addEventListener('ep-peek', f); return () => window.removeEventListener('ep-peek', f); }, [src]);
    // 表は中間の白黒。色は巻頭の1ページ(COLOR)だけ。英語版は 表の絵柄だけ
    const col = ink === 'c' || (ink !== 'w' && d.color.includes(src)), file = lang === 'en' ? `${src}${col ? '-ce' : '-ne'}` : ink === 'u' ? `${src}-u` : ink === 'k' ? src : `${src}${col ? '-c' : '-n'}`, low = b ? b.r[3] > 1150 : false;
    return (
        <div {...mark} data-ep-page={file} onClick={() => setAt(-1)} style={{ position: 'relative', margin: '10px 0 0', animation: 'ep-in .7s both' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${d.dir}${file}.webp`} alt="" width={1024} height={1536} style={{ display: 'block', width: '100%', height: 'auto' }} />
            {bs.map((s, i) => <button key={i} data-ep-spot aria-label={lang === 'en' ? '日本語を見る' : '英語を見る'} onClick={e => { e.stopPropagation(); if (at === i) setAt(-1); else { setAt(i); onPeek(`${src}-${i}`); window.dispatchEvent(new CustomEvent('ep-peek', { detail: src })); } }} style={{ position: 'absolute', left: `${s.r[0] / 10.24}%`, top: `${s.r[1] / 15.36}%`, width: `${(s.r[2] - s.r[0]) / 10.24}%`, height: `${(s.r[3] - s.r[1]) / 15.36}%`, padding: 0, border: dbg ? '2px solid red' : 0, background: 'transparent', cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }} />)}
            {b && !kai && <div data-ep-yaku lang={lang === 'en' ? 'ja' : 'en'} style={{ position: 'absolute', zIndex: 3, left: '5%', right: '5%', ...(low ? { bottom: `${100 - b.r[1] / 15.36 + 1}%` } : { top: `${b.r[3] / 15.36 + 1}%` }), padding: '12px 15px', background: INK, color: '#fff', fontSize: lang === 'en' ? 15 : 16, fontWeight: 700, lineHeight: 1.75, whiteSpace: 'pre-line', boxShadow: '0 8px 26px rgba(0,0,0,.35)', animation: 'ep-in .25s both' }}>{lang === 'en' ? b.ja : b.en}</div>}
            {b && kai && createPortal(<div data-ep-kai onClick={e => e.stopPropagation()} style={{ position: 'fixed', zIndex: 200, fontFamily: 'inherit', left: 0, right: 0, bottom: 0, margin: '0 auto', maxWidth: 560, maxHeight: '64dvh', overflowY: 'auto', background: '#fbf8f1', color: INK, borderTop: `3px solid ${INK}`, padding: '12px 16px calc(20px + env(safe-area-inset-bottom))', boxShadow: '0 -12px 34px rgba(0,0,0,.32)', animation: 'ep-in .25s both', textAlign: 'left' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div data-ep-yaku lang={lang === 'en' ? 'ja' : 'en'} style={{ flex: 1, fontSize: 14, fontWeight: 800, lineHeight: 1.7, whiteSpace: 'pre-line' }}>{lang === 'en' ? b.ja : b.en}</div>
                    <button data-ep-kai-close onClick={() => setAt(-1)} style={{ flex: 'none', padding: '4px 10px', border: `1px solid ${INK}`, background: 'transparent', color: INK, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>閉じる</button>
                </div>
                <div style={{ margin: '10px 0 0', fontSize: 10, letterSpacing: '.16em', fontWeight: 800, opacity: .55 }}>前から順に読む</div>
                <div style={{ margin: '4px 0 0', borderTop: '1px solid rgba(0,0,0,.14)' }}>
                    {kai.c.map(([en, ja], i) => <div key={i} style={{ display: 'grid', gridTemplateColumns: '46% 1fr', gap: 10, padding: '6px 0', borderBottom: '1px solid rgba(0,0,0,.14)', alignItems: 'baseline' }}>
                        <span lang="en" style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.45 }}>{en}</span>
                        <span style={{ fontSize: 12.5, lineHeight: 1.55, opacity: .82 }}>{ja}</span>
                    </div>)}
                </div>
                <div style={{ margin: '12px 0 0', padding: '10px 12px', background: '#fff', border: '1px solid rgba(0,0,0,.16)' }}>
                    {kai.h && <div style={{ fontSize: 13.5, fontWeight: 900, lineHeight: 1.5 }}>{kai.h}</div>}
                    <div style={{ margin: '4px 0 0', fontSize: 12.5, lineHeight: 1.8 }}>{kai.p}</div>
                    {kai.k && <div style={{ margin: '8px 0 0', fontSize: 12.5, lineHeight: 1.8 }}><b style={{ fontSize: 10, letterSpacing: '.16em', marginRight: 8, opacity: .55 }}>コツ</b>{kai.k}</div>}
                    {kai.e && <div style={{ margin: '8px 0 0', paddingTop: 8, borderTop: '1px dashed rgba(0,0,0,.22)' }}>
                        <div style={{ fontSize: 10, letterSpacing: '.16em', fontWeight: 800, opacity: .55 }}>同じ形で もう1つ</div>
                        <div lang="en" style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.6 }}>{kai.e[0]}</div>
                        <div style={{ fontSize: 12.5, lineHeight: 1.6, opacity: .82 }}>{kai.e[1]}</div>
                    </div>}
                </div>
            </div>, document.body)}
        </div>
    );
}

export default function Ep({ ep = 1 }: { ep?: number }) {
    const D = EPS[ep] || EPS[1], T = `ep${D.no}`, PANELS = D.panels, WORDS = useMemo(() => D.panels.filter((x): x is Extract<P, { k: 'word' }> => x.k === 'word'), [D]), WORD_PS = WORDS, TALKS = useMemo(() => Object.values(D.talk).reduce((n, a) => n + a.length, 0), [D]);
    const [sv, setSv] = useState<Save | null>(null), [exam, setExam] = useState(''), fresh = useRef<string>(''), [dbg, setDbg] = useState(false);
    useEffect(() => { setDbg(new URLSearchParams(location.search).has('waku')); }, []);
    useEffect(() => { const s = load(D.key); setSv(s); setExam(s.exam || ''); fc(s.done && s.done !== today() ? `${T}_back` : s.w.length ? `${T}_again` : `${T}_open`); }, [D, T]);
    const keep = (s: Save) => { setSv(s); try { localStorage.setItem(D.key, JSON.stringify(s)); localStorage.setItem(PREF, JSON.stringify({ lang: s.lang, koi: s.koi, ink: s.ink, read: s.read, art: s.art, game: s.game })); } catch { /* 書けなくても読める */ } };
    useEffect(() => { if (!fresh.current) return; const el = document.querySelector(`[data-ep-after="${fresh.current}"]`); fresh.current = ''; el?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [sv]);
    if (!sv) return <div style={{ minHeight: '100dvh', background: PAPER }} />;
    const lang: Lang = sv.lang || 'ja';
    const raw = sv.ink || (sv.koi ? 'k' : ''), INKV: '' | 'u' | 'k' | 'c' | 'w' = (!D.inks && (raw === 'u' || raw === 'k')) || (!D.full && raw === 'c') ? '' : raw, hasFight = WORDS.some(w => w.fight);
    const out: React.ReactNode[] = []; let open = true, after = '';
    for (const [n, p] of PANELS.entries()) {
        if (!open) break;
        const mark: { 'data-ep-after'?: string } = after ? { 'data-ep-after': after } : {}; after = '';
        if (p.k === 'page') out.push(<Page key={n} d={D} src={p.src} lang={lang} ink={INKV} mark={mark} dbg={dbg} onPeek={id => { if (lang === 'en' && !(sv.pk || []).includes(id)) keep({ ...sv, pk: [...(sv.pk || []), id] }); }} />);
        else if (p.k === 'art') { if (sv.art) out.push(<div key={n} data-ep-art {...mark} style={{ position: 'relative', margin: '10px 0 0', aspectRatio: '4 / 5', background: `#0B0907 url(${p.src}) ${p.pos || '50% 30%'} / cover`, animation: 'ep-in .9s both' }}>{p.live && <Live sc={p.live} src={p.src} pos={p.pos || '50% 30%'} />}</div>); else after = mark['data-ep-after'] || ''; }
        else if (p.k === 'word') { const got = !!sv.read || sv.w.includes(p.id); const onGot = (miss: number) => { logItem(`${T}-${p.id}`, [1.2, wordItem(p.band)[1], .5], miss === 0); fc(`${T}_w${sv.w.length + 1}`, `${p.en} まちがい${miss}`); fresh.current = p.id; keep({ ...sv, w: [...sv.w, p.id] }); };
            if (p.fight && sv.game && !got) { out.push(<div key={n} {...mark}><Fight qs={[...WORD_PS.filter(w => w.id !== p.id).slice(0, 2), p]} onWin={miss => { fc(`${T}_fight`, `まちがい${miss}`); onGot(miss); }} /></div>); open = false; continue; }
            out.push(<div key={n} {...mark}><Word p={p} got={got} onGot={miss => { logItem(`${T}-${p.id}`, [1.2, wordItem(p.band)[1], .5], miss === 0); fc(`${T}_w${sv.w.length + 1}`, `${p.en} まちがい${miss}`); fresh.current = p.id; keep({ ...sv, w: [...sv.w, p.id] }); }} /></div>); if (!got) open = false; else after = p.id; }
        else if (p.k === 'nod') { if (!sv.nod) { out.push(<div key={n} style={{ margin: '40px 18px 70px', textAlign: 'center' }}><button data-ep-nod onClick={() => { fc(`${T}_done`); fresh.current = 'nod'; keep({ ...sv, nod: true, done: sv.done || today(), en: sv.en || lang === 'en' }); }} style={{ padding: '15px 56px', border: `2px solid ${INK}`, background: INK, color: '#fff', fontFamily: serif, fontSize: 19, fontWeight: 900, letterSpacing: 8, cursor: 'pointer' }}>{D.nod}</button></div>); open = false; } else after = 'nod'; }
    }
    const days = exam ? Math.ceil((new Date(`${exam}T00:00:00`).getTime() - new Date(`${today()}T00:00:00`).getTime()) / 86400000) : null;
    return (
        <div data-ep style={{ minHeight: '100dvh', background: PAPER, color: INK }}>
            <div style={{ maxWidth: 480, margin: '0 auto', paddingBottom: 80 }}>
                <header data-ep-cover style={{ position: 'relative', height: 'min(100dvh, 760px)', color: '#FFF8E2', backgroundImage: `linear-gradient(180deg, rgba(11,9,7,.1) 40%, rgba(11,9,7,.85) 78%, #0B0907), url(${D.cover})`, backgroundSize: 'cover', backgroundPosition: D.coverPos }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(env(safe-area-inset-top) + 16px)', textAlign: 'center', fontFamily: serif, fontSize: 11, letterSpacing: 5, fontWeight: 900, color: '#FFE9A0', textShadow: '0 2px 10px #000' }}>WORD MONSTERS</div>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 54, textAlign: 'center', fontFamily: serif, textShadow: '0 3px 18px #000' }}>
                        <div style={{ fontSize: 13, letterSpacing: 6, color: '#FFE9A0' }}>{D.tag || `第${D.no}話`}</div>
                        <h1 style={{ margin: '6px 0 10px', fontSize: 32, fontWeight: 900, letterSpacing: 3 }}>{D.title}</h1>
                        <div style={{ fontSize: 12, color: '#CFC6AE', letterSpacing: 1 }}>3分・きょうの言葉 5つ</div>
                        <div style={{ fontSize: 11, color: '#CFC6AE', marginTop: 8 }}>吹き出しを押すと 英語と日本語が入れかわる</div>
                    </div>
                    <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontSize: 11, color: '#CFC6AE', letterSpacing: 4, animation: 'ep-bob 1.6s ease-in-out infinite' }}>下へ</div>
                </header>
                <details data-ep-set style={{ margin: '0 0 6px', padding: '0 16px', borderBottom: `1px solid ${INK}` }}>
                    <summary style={{ minHeight: 46, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: serif, fontSize: 12, letterSpacing: 4, fontWeight: 900, cursor: 'pointer', listStyle: 'none' }}><span>読み方を変える</span><span style={{ fontFamily: 'inherit', fontSize: 10.5, letterSpacing: 1, fontWeight: 500, color: '#6B6355' }}>カラー・読むだけ・ゲームの絵・勝負</span></summary>
                    {([
                        ['言葉', 'lang', [['ja', '日本語'], ['en', 'English']], lang],
                        ['絵', 'ink', [['', 'ミックス'], ['w', '白黒'], ...(D.full ? [['c', 'カラー']] : []), ...(lang === 'ja' && D.inks ? [['u', '薄い'], ['k', '濃い']] : [])], INKV],
                        ['英語の札', 'read', [['', '当てて進む'], ['1', '読むだけ']], sv.read ? '1' : ''],
                        ['ゲームの演出', 'art', [['', 'はさまない'], ['1', 'はさむ']], sv.art ? '1' : ''],
                        ...(hasFight ? [['勝負', 'game', [['', 'はさまない'], ['1', 'はさむ']], sv.game ? '1' : '']] : []),
                    ] as [string, string, string[][], string][]).map(([name, key, opts, now]) => (
                        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 7px' }}>
                            <span style={{ flex: '0 0 74px', fontSize: 11.5, color: '#6B6355' }}>{name}</span>
                            <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {opts.map(([v, t]) => <button key={v} data-ep-opt={`${key}:${v}`} aria-pressed={now === v} onClick={() => { fc(`${T}_set_${key}`, v || 'def'); keep(key === 'lang' ? { ...sv, lang: v as Lang } : key === 'ink' ? { ...sv, koi: false, ink: (v || undefined) as Save['ink'] } : key === 'read' ? { ...sv, read: !!v } : key === 'game' ? { ...sv, game: !!v } : { ...sv, art: !!v }); }} style={{ padding: '7px 11px', border: `1px solid ${INK}`, background: now === v ? INK : 'transparent', color: now === v ? '#fff' : INK, fontSize: 12, fontWeight: now === v ? 800 : 500, fontFamily: 'inherit', cursor: 'pointer' }}>{t}</button>)}
                            </span>
                        </div>
                    ))}
                    <div style={{ height: 10 }} />
                </details>
                {out}
                <div style={{ position: 'fixed', zIndex: 20, right: 10, bottom: 'calc(env(safe-area-inset-bottom) + 12px)', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <button data-ep-toset onClick={() => { const d = document.querySelector<HTMLDetailsElement>('[data-ep-set]'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }} style={{ padding: '7px 11px', border: `1px solid ${INK}`, background: 'rgba(248,246,240,.94)', color: INK, fontSize: 11, fontFamily: 'inherit', cursor: 'pointer' }}>読み方</button>
                    <button data-ep-lang onClick={() => { fc(`${T}_lang`, lang === 'en' ? 'ja' : 'en'); keep({ ...sv, lang: lang === 'en' ? 'ja' : 'en' }); }} style={{ padding: '10px 14px', border: `1.5px solid ${INK}`, background: INK, color: '#fff', fontSize: 13, fontWeight: 800, letterSpacing: 1, fontFamily: 'inherit', cursor: 'pointer', boxShadow: '0 6px 18px rgba(0,0,0,.3)' }}>{lang === 'en' ? '日本語で読む' : 'Read in English'}</button>
                </div>
                {sv.nod && (
                    <div data-ep-after="nod" data-ep-end style={{ animation: 'ep-in .8s both' }}>
                        <div style={{ position: 'relative', aspectRatio: '4 / 5', marginTop: 34, color: '#FFF8E2', backgroundImage: `linear-gradient(180deg, rgba(11,9,7,.5), rgba(11,9,7,.25) 50%, rgba(11,9,7,.92)), url(${D.endArt})`, backgroundSize: 'cover', backgroundPosition: D.endPos, filter: 'grayscale(1) contrast(1.15)' }}>
                            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: serif, textShadow: '0 3px 16px #000' }}>
                                <div style={{ fontSize: 11, letterSpacing: 6 }}>次回</div>
                                <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2, margin: '6px 0 8px' }}>{D.next.title}</div>
                                {D.next.href && sv.done && sv.done !== today() ? <a data-ep-next href={D.next.href} onClick={() => fc(`${T}_next`)} style={{ display: 'inline-block', padding: '10px 26px', border: '1.5px solid #FFF8E2', color: '#FFF8E2', fontSize: 14, fontWeight: 900, letterSpacing: 3, textDecoration: 'none' }}>読む</a> : <div style={{ fontSize: 13 }}>{D.next.href ? 'あす届く。' : 'つづく'}</div>}
                            </div>
                        </div>
                        <div style={{ margin: '36px 22px 0', textAlign: 'center' }}>
                            <div style={{ fontFamily: serif, fontSize: 13, letterSpacing: 6, fontWeight: 900 }}>{D.tag || `第${D.no}話`}　おわり</div>
                            {sv.en && <div data-ep-enread style={{ margin: '22px 0 0', fontFamily: serif, fontSize: 15, fontWeight: 900, lineHeight: 1.8 }}>英語で読んだ。<br />日本語を見ずに読めた吹き出し {TALKS - (sv.pk || []).length} / {TALKS}</div>}
                            <div style={{ fontSize: 11, letterSpacing: 2, color: '#6B6355', margin: '24px 0 8px' }}>きょう戻った言葉</div>
                            {WORDS.map(w => <button key={w.id} data-ep-hear onClick={() => { try { void new Audio(`/duel/voice/w-${w.id}.mp3?v=2`).play(); } catch { /* 鳴らせなくてもよい */ } }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%', padding: '11px 6px', border: 0, borderBottom: '1px solid rgba(20,17,13,.18)', background: 'none', color: INK, fontFamily: 'inherit', cursor: 'pointer' }}><b style={{ fontSize: 18, letterSpacing: 1 }}>{w.en}</b><span style={{ fontSize: 12, color: '#6B6355' }}>{w.ja}</span></button>)}
                            <div style={{ fontSize: 10.5, color: '#8F877A', marginTop: 6 }}>押すと声が出る</div>
                            <div style={{ margin: '24px 0 4px', fontFamily: serif, fontSize: 32, fontWeight: 900 }}>{sv.w.length}<span style={{ fontSize: 14, color: '#6B6355' }}> / 990</span></div>
                            <div style={{ height: 3, background: 'rgba(20,17,13,.14)' }}><i style={{ display: 'block', height: 3, width: `${Math.max(1.5, sv.w.length / 9.9)}%`, background: INK }} /></div>
                            <label style={{ display: 'block', margin: '36px 0 0', fontSize: 13 }}>TOEICはいつ受ける？
                                <input data-ep-exam type="date" min={today()} value={exam} onChange={e => { setExam(e.target.value); keep({ ...sv, exam: e.target.value }); if (e.target.value) fc(`${T}_exam`); }} style={{ display: 'block', margin: '10px auto 0', padding: '10px 14px', border: `1.5px solid ${INK}`, borderRadius: 0, background: '#fff', color: INK, fontSize: 16, fontFamily: 'inherit' }} />
                            </label>
                            {days !== null && days >= 0 && <div data-ep-days style={{ marginTop: 14, fontFamily: serif, fontSize: 16, fontWeight: 900, lineHeight: 1.9 }}>試験まであと{days}日。<br />1日1話で{Math.min(990, (days + 1) * 5)}語。</div>}
                            <a data-ep-main href={`/word-duel/first?utm_source=${T}`} onClick={() => fc(`${T}_to_main`)} style={{ display: 'inline-block', marginTop: 36, fontSize: 12, color: '#6B6355', textDecoration: 'underline', textUnderlineOffset: 3 }}>待てない人は、旅の本編へ</a>
                        </div>
                    </div>
                )}
            </div>
            <style>{`@keyframes ep-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } } @keyframes ep-bob { 50% { transform: translateY(5px); } } @keyframes ep-hit { 20% { transform: translateX(-12px) rotate(-5deg); } 50% { transform: translateX(10px) rotate(4deg); } 80% { transform: translateX(-4px); } } @keyframes ep-run { to { transform: translateX(130%) scale(.8); opacity: 0; } } @keyframes ep-tear { from { transform: none; opacity: 1; } to { transform: translate(-26px, 44px) rotate(-38deg); opacity: 0; } } body { background: ${PAPER}; }`}</style>
        </div>
    );
}
