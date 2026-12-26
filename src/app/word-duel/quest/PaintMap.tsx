'use client';

import { loaded } from './warp';
import Coin from './Coin';
import Atmos from './Atmos';
import MinatoMap from './MinatoMap';
import { TUFT } from './Encounter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dest, Npc, Wild } from './WalkMap';
import DEX from '@/data/monster-dex-lite.json';
import { tx } from './MonKit';
import { SPELLS, spellImg, spellOf } from './forest';

/**
 * 描いた一枚絵の上を歩く地図(はじまりの森)。本人(2026-12-08)「ブラウザのまま、見た目を青木さんの水準まで上げる」。
 * WalkMap と同じ受け口。ちがうのは見た目だけ: ドットの地図をやめて、描いた森の絵(/study-monster/map.webp)の上を、描いた主人公が歩く。相棒は後ろをついてくる。
 * どこを歩けるかは、絵を 24×36 のマスに切って手で書いた(下の ROWS)。T = 木・岩・家・柵、w = 池、g = 背の高い草むら、s = 水辺(桟橋・岸)、r = 岩場、. = 歩ける。野生は属性ごとに住む場所が違う(水・氷 = 水辺、地・火 = 岩場、空 = 岩場と水辺、ほか = 草むら)。水に面した . も水辺。
 * 絵があるのは森だけ。ほかの土地は絵ができるまで WalkMap のまま。
 */
type P = { x: number; y: number };
type Gem = { id: number; x: number; y: number; gold: boolean; /** コインに書いてある言葉(2026-12-25 本人「英単語にすればいいじゃん」) */ w?: { w: string; j: string } };
type Roam = { id: number; k: string; img: string; dark: boolean; x: number; y: number; face: number; /** 気性: 臆病な子は近づくと逃げる、好奇心の強い子は寄ってくる */ mood?: 'shy' | 'bold'; /** いま こっちに気づいている */ see?: boolean; /** 逃げた回数(3回で 息が切れて止まる) */ fled?: number };

const W = 24, H = 36;
const ROWS_500 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTT.TTTTTTTTTTTT',
    'TTTTTTTTTT...TTTTTTTTTTT',
    'TTTTTTT.TT.....TTTTTTTTT',
    'TTTTTT..TT...TT...TTTTTT',
    'T..TT.......TTTTTTTTTTTT',
    'T.......T....T.TTTTTTTTT',
    '.TTTTT.TT......TTTT....T',
    '..........T.....TT...TTT',
    'T.gggggggg.........TTTTT',
    '.gggggggggg.......TTTTTT',
    '.gggggggggg.....TTwwwTTT',
    '.gggggggggg...TTwwwwwwTT',
    '.gggggggggg....wwwwwwwTT',
    '.gggggggggg...swwwwwwwwT',
    '.gggggggggg...swwwwwwwwT',
    'TT.gggggggg....swwwwwwwT',
    'T..ggggggg......sTwwTTTT',
    'TT.gggggg........ssssTTT',
    'T..T................TT..',
    '...TTTT.......T...TTTT..',
    'T..TTTT.T.....T...TTrrrr',
    'T..TTTTT........T.rrrrTr',
    'T.TTTTTTT......TTTrrrTTr',
    'T.TTTTTTT......TTTrTrrrr',
    'TTTTTTTTTT.....TT..T..TT',
    'TTTTTTTTTTT.....TT....TT',
    'TT.TTT..TT......T..TTTTT',
    'TTT.....T......TT..TTTTT',
    'T.TT...............TTTTT',
    '...TTTTTTT....TTTTTTTTTT',
    '.........T.......TT.TTTT',
    '...TT...............TTTT',
    '...TT...............TTTT',
];
// ことのは町(507): 森のふもとの町。上に駅、左上に学校、右上に銀行と役場、まんなかに噴水、左下に市場とパン屋、右下に球場、下に町の門。野生は出ない(草むら無し)
const ROWS_507 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTT.TT............TTTTT',
    '........................',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTT.TT.TT....T.TTTT.TTT',
    '........................',
    '...........TT...........',
    'TTTTT.TTT..TT..TTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTT..............',
    'TTTTTTTTTT....T.TT.TTTTT',
    'TTTTTT.TTT....T.TTTTTTTT',
    '..............T.......TT',
    'TTT.TTTTTT....T.......TT',
    'TTTTTTTTTT....T.......TT',
    'TTTTTTTTTT....T.......TT',
    'TTTTTTTTTT....T.......TT',
    'TTTTTTTTTT....TTTTTTTTTT',
    'TTTTTTTTTTT.........TTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
];
type Pts = Record<'start' | Dest['at'], P>;
type Zone = 'g' | 's' | 'r';
/** 土地の中の場所どうしをつなぐ道(2026-12-13)。このマスに乗ると to の場所の at に出る。同じ道を2マスで書くときは、2つ目に hide */
export type Link = { x: number; y: number; to: number; at: P; label: string; hide?: boolean; /** 行き先に一度着くまで出さない */ secret?: boolean };
/** 立て札など、読める物。乗ると文が出る */
/** kind: pick = 毎日生える拾い物(その日に拾ったら消える) / rune = 言葉の水晶(w の英語が上に出る。順に触れる謎) / door = 謎で開く扉。無ければ読むだけ */
/** fish = 釣り場(dx はウキを出す向き) / ore = 光る岩(毎日) / npc = 人(img・name。ぶつかると話す) */
export type Find = { x: number; y: number; id: string; t: string; kind?: 'pick' | 'rune' | 'door' | 'fish' | 'ore' | 'npc' | 'spell'; w?: string; open?: string; stones?: number; img?: string; name?: string; dx?: number; dy?: number };
type MapDef = { /** その場所のぬし(色違い)。このマスに立ちはだかり、触れると勝負。仲間にするまで先へ通さない */ lord?: { x: number; y: number; k: string }; name?: string; links?: Link[]; finds?: Find[]; Z?: (Zone | null)[][]; art: string; G: string[][]; PTS: Pts; SPOTS: Record<Npc['at'], P>; BOXES: P[]; glints: number[][]; mist?: P; motes: number[][] };
// 港町(2026-12-09)。絵は scripts/duel-map-generate.mjs 600 で3案作って B を採用(森の絵を手本に渡し、骨組みを森にそろえた)。
// マスは絵に 24×36 の線を重ねて手で書いた。右は海、中ほどの桟橋は歩ける、上の灯台の館がジム
const ROWS_600 = [
    'TTTTTTTTTTTTTwwwwwwwwwww',
    'TTTTTTTTTTTTTwwwwwwwwwww',
    'TTTTTTTTTTTTTTTTwwwwwwww',
    'TTTTTTTTTTTTTTTTTwwwwwww',
    'TTTTTTTTTTTTTTTTTTwwwwww',
    'TTTTT.....TTTTTTTTTTwwww',
    'TTT.......TTT.TTTTTTwwww',
    'TT....TTT......rTTTTTwww',
    'TT..gggTT......rrTTTTwww',
    '.ggggggggg....rrrTTTTwww',
    '.gggggggggg...rrrTTTTwww',
    '.gggggggggg...rrrTTTTTww',
    'ggggggggggg...TTTsssssss',
    'ggggggggggg...sssssswwww',
    'gggggggggg....ssswwwwwww',
    'gggggggggg....Twwwwwwwww',
    'gggggggggg....Twwwwwwwww',
    'Tggggggggg....TTwwwwwwww',
    'T.gggggggg.....TTTwwwwww',
    '..ggggggg......TTTwwwwww',
    'T..ggggg.......TTTwwwwww',
    'TT....TTTTT....TTTwwwwww',
    'TTTTTTTTT......rrTTTwwww',
    'TTTTTTTTT.....TrrTTTwwww',
    'TTTTTTTTT......rrTTTwwww',
    'TTTTTTTTTT.....rrTTTwwww',
    'TTTTTTTTTTTT...TTTTTTwww',
    'TTTTTTTTTTTT...TTTTTTwww',
    'TTTTTTTTTTTT...TTTTTTwww',
    'TTTT.....TT....TTTTTTTww',
    'TTTT......T....TTTTTTTww',
    'TTTTTTTTT......TTTTTTTTw',
    'TTTTTTTTT......TTTTTTTTT',
    'TTT.............TTTTTTTT',
    'TTT.............TTTTTTTT',
    'TT..............TTTTTTTT',
];
// 時計塔(700): 上に塔(ジム)、左に荒れた庭の草むら、右に細い水路と石の橋、右下に崩れた壁のがれき(岩場)、左下に鐘つきの家
const ROWS_700 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTT.........TTTTTTT',
    'TTTTT..............TTTTT',
    'TT................TTTTTT',
    'TTTTgggggggg....TwwwTTTT',
    'TTTggggggTggT...TwwwTTTT',
    'TTTgggggggggT...TwwwTTTT',
    'TTTgTgggggTgT...TwwwTTTT',
    'TTTgggggggggT...TwwwTTTT',
    'TTTggggggggg....TwwwTTTT',
    'TTggggTggggg..........TT',
    'TTgggggggggg....wwwwTTTT',
    'TTgggggggggg....wwwwTTTT',
    'TTgTgggggggg....wwwwTTTT',
    'TTgggggggggg....wwwwTTTT',
    'TTTggggggggg....wwwwTTTT',
    'TTTTTTTTTTTT...rrrrrrTTT',
    'TTTTTTTTTTTT...rrrrrrTTT',
    'TTTTTTTTTTTT...rrrrrrTTT',
    'TTTTTTTTT......rrrrrrTTT',
    'TTTTTTTTT......rrrrrrTTT',
    'TTTTTTTTT.......TrrrrTTT',
    'TTTTTTTTT.......TrrrrTTT',
    'TTTTTTTTT.......TrrrrTTT',
    'TTTTTTTTT.......TrrrrTTT',
    'TTTTT...........TrrrrTTT',
    'TTTTT.........T.TrrrTTTT',
    'TTTTTTTTTTTT........TTTT',
    'TT..................TTTT',
    'TT..................TTTT',
    'TT..............TTTTTTTT',
];
// 雪の峠(800): 上に救助隊の小屋(ジム)、左に霜の草むら、右に湖と凍った岸(氷の子)、右下に岩の雪原、左下に山小屋。左下の端が王城へ
const ROWS_800 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTT...........TTTTTTT',
    'TTTTTT.T..........TTTTTT',
    'TTT.....T.......TTTTTTTT',
    'TTTTT.....T.....TTTTTTTT',
    'TTTTTgggggg.....TT...TTT',
    'Tgggggggggg..........TTT',
    'Tgggggggggg.......TT.TTT',
    'Tgggggggggg..........TTT',
    'Tgggggggggg....sswwwwwTT',
    'Tgggggggggg...ssswwwwwTT',
    'Tgggggggggg...ssswwwwwTT',
    'Tgggggggggg...ssswwwwwTT',
    'Tgggggggggg...ssswwwwwTT',
    'Tgggggggggg...ssswwwwwTT',
    'TTTgggggggg...ssssswwwTT',
    'TTTTTTTTT.....rrrrrrrTTT',
    'TTTTTTTTT.T...rrrTTrrTTT',
    'TTTTTTTTT.....rrrTTrrTTT',
    'TTTTTTTTT.....rTrrrrrrrT',
    'TTTTTTTTT.....rTrrrTTrrT',
    'TTTTTTTTT.....rrrrrTTTTT',
    'TTTTTTTTT.....rrTTrrrTTT',
    'TTTTTTTTT.....rrTTrrrTTT',
    'TTTTTTT.......rrrrrrrTTT',
    'TTTTTTTTTTT...rrrrrrTTTT',
    'TTTTTTTTTTT...rrrTTrTTTT',
    'TTTTTTTTTTT...TTrTTrTTTT',
    '..............TTrrrrTTTT',
    '..............rrrrrrTTTT',
    '..............rrrrrrTTTT',
];
// 王城(900): 上に城門(ジム)、左に王の庭の草むら、右に堀と石の河岸(水の子)、右下に崩れた外壁のがれき(白紙団の旗)、左下に番小屋
const ROWS_900 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
    'TTTTTTTTTTT...TTT.......',
    'TTTTTTTTTTT...TTT.....ww',
    'TgggggggggT...TT....wwww',
    'TgggggggggTT...T...wwwww',
    'TgggggggggTT...T...wwwww',
    'TgggggggggTT...T...wwwww',
    'TgggggggggTT...T...wwwww',
    'TgggggggggTT...T...wwwww',
    'TgggggggggTT...T...wwwww',
    'Tgggggggggg.......wwwwww',
    'Tgggggggggg.......wwwwww',
    'TTTTTTTTTTT...rrrrwwwwww',
    'TT............rrrrrTTTTT',
    'TTTTTTTTT.....rrTTrTTTTT',
    'TTTTTTTTT.....rrrrrTTTTT',
    'TTTTTTTTT.....rrrrrrTTTT',
    'TTTTTTTTT.....rrrrrrTTTT',
    'TTTTTTTTTT....rrrrrrTTTT',
    'TTTTTTTTTT....rrrTTrTTTT',
    'TTTTTTTTT.....rTrTTrTTTT',
    'TTTT..........rrrTTrrTTT',
    'TTTT..........rrrrrrrTTT',
    'TTTT..........rTTrrrrTTT',
    'TTTTTTTTTTT...rTTrrTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
    'TTTTTTTTTTT...TTTTTTTTTT',
];
// ── 森の奥(2026-12-13 本人「MAPの充実度がまったくたりない。冒険している感が全くない。すべてがはりぼて」) ──
// 5つの土地は同じ骨組みの絵が1枚ずつだった。森に、骨組みの違う場所を3つ足し、絵の端の道でつなぐ: 森の入口(500) ─ こもれび渓流(501) ─ 大樹の根もと(502) / ほたるの洞窟(503)。
// 絵は scripts/duel-area-generate.mjs で2案ずつ作って選んだ。マスは絵に 24×36 の線を重ねて手で書いた。番号の百の位が土地。
const ROWS_501 = [
    'TTTTTTTTTTTT.TTTTTTTTTTT',
    'TTTTTTTTTTTT.TTTTTTTTTTT',
    'TTTTTTTTTTTT.TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTgggg...TTTTTTTTTTT',
    'TTTTTTggggg...TTTTTTTTTT',
    'TTggggggggg..TTwwwwwwTTT',
    'ggggggggggg...TwwwwwwTTT',
    'ggggggggggg...TwwwwwTTTT',
    'ggggggggggg....wwwwwTTTT',
    'Tggggggggg....TwwwwTTTTT',
    'ggggggggggT...TwwwTTTTTT',
    '..gggggggg....TwwTTTTTTT',
    '.....T........wwwTTTTTTT',
    '............Twww.TTTTTTT',
    '...........TTww.....T..T',
    '............www.......TT',
    '......................TT',
    '....TT...ww...........TT',
    '...TTT..TwwwwT.....TTTTT',
    'TT.T.TT.wwwwT.....TTTTTT',
    'TT..TTTwwwwTTrrrrrrrTTTT',
    'TTT.TTwwwwTrrrrrrrrrrrTT',
    'TTT..wwwwTrrrrrrrrrrrrTT',
    'TTTT...wwrTTrrrrrTTrrrTT',
    'TTTTT..wrrrrrrrrTTrrrrTT',
    'TTTwwwwTTrrrrrrrrrrrr.TT',
    'TTTwwwwTrrrrrrrrrrrr..TT',
    'TTTwwwT..TTrrrrrTTTT..TT',
    'TTTwwwT...rrrrrrTTTT..TT',
    'TTwwwTT........TTTTTTTTT',
    'TwwwwTT.......TTTTTTTTTT',
    'TwwwwT........TTTTTTTTTT',
    'TwwwTT.......TTTTTTTTTTT',
    'TwwwTT......TTTTTTTTTTTT',
    'TwwTTT.....TTTTTTTTTTTTT',
];
const ROWS_502 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTT.TTTTTTTTTTT',
    'TT.TTTTTTTTT.TTTTTTTTTTT',
    'TT.TTTTTTTTT.TTTTTTTTTTT',
    'TT.TTTTTTTT..TTTgggggggT',
    'TT.TTTTTTT.....ggggggggT',
    '......TT....T.gggggggggg',
    '.............ggggggggggg',
    '.............ggggggggggg',
    'TT...........ggggggggggg',
    'TT..TT.......ggggggggggg',
    '.T..TTT......ggggggggggg',
    '.T..T..TT....ggggggggggg',
    '....T..T.....ggggggggggg',
    'T...TT..T....ggggggggggg',
    '.T..T.T..T.....ggggggggg',
    '....T..T.T..........TTTT',
    'T..TT....T.........TTTTT',
    '..TT....T.......TTTTTTTT',
    '.....T..........TTwwwwww',
    '.....T..........Twwwwwww',
    '...T............wwwwwwww',
    '...T............wwwwwwww',
    'TT..............wwwwwwww',
    'TT..............TTTTTTTT',
    'TT....TT.......TTTTTTTTT',
    'TT...TTT......TTTTTTTTTT',
    'TTT..TTT......TTTTTTTTTT',
    'TTTTTTTT......TTTTTTTTTT',
    'TTTTTTTTTT...TTTTTTTTTTT',
];
const ROWS_503 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTT.TTTTTTTTTTT',
    'TTTTggggTTT..TTTTTTTTTTT',
    'TTTgggggTTT..TTTTTTTTTTT',
    'TTggggggT.......TTTTTTTT',
    'TTggggggT.......TTTrrrTT',
    'TTggggggT.......rTTrTrTT',
    'TTgggggT........rrrrTrTT',
    'TT..............TrrTTTTT',
    'TTTwwwww........TrrTrTTT',
    'TTwwwwwww.TT....rrTTrTTT',
    'Twwwwwwww.......rrrTrTTT',
    'TwwwwwwwwT......TrrrrTTT',
    'TwwwwwwwTT......rrrrrTTT',
    'Twwwwwww.......rrrrrrTTT',
    'TTTwwwwww.....rrTrrrrrTT',
    'TTTwwwwww.....rrTrrTTrTT',
    'TTTTwwwwwT.....rrrrTTrTT',
    'TTTTTwww.T.....rrrrTTrTT',
    'TTTTTww........rrrrrrrTT',
    'TTTTT..........rrrrrTrTT',
    'TTTTTT........TTrTrrTrTT',
    'TTTTTTT.......TrTTrrrrTT',
    'TTTTTTT.......rrrTrrrrTT',
    'TTTTTTT.......rrrrrTrrTT',
    'TTTTTTTT......rrrTrTrTTT',
    'TTTTTTTTTTT....rrTTTTTTT',
    'TTTTTTTTT.....TTTTTTTTTT',
    'TTTTTTTTT.....TTTTTTTTTT',
    'TTTTTTTTT.....TTTTTTTTTT',
    'TTTTTTTTTT...TTTTTTTTTTT',
    'TTTTTTTTTT..TTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
];
// 大樹のうろ(504): 丸い広間。上に根の玉座と樹液の池、左に本棚と机、右にシダの茂みと小さな泉、下に出口
const ROWS_504 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTT....TTTggTTTTT',
    'TTTTTTTT........TgggTTTT',
    'TTTTTTT..........ggggTTT',
    'TTTTTT...........ggggTTT',
    'TTTTTT...........gggggTT',
    'TTTTT............ggwwgTT',
    'TTTTT............ggwwgTT',
    'TTTTT............gggggTT',
    'TTTTTT...........gggggTT',
    'TTTTTT...........gggggTT',
    'TTTTTT...........gggggTT',
    'TTTTT............ggggTTT',
    'TTTTT............ggggTTT',
    'TTTTTT............TTTTTT',
    'TTTTTT............TTTTTT',
    'TTTTTTT..........TTTTTTT',
    'TTTTTTTT........TTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
];
// 落ち橋の谷(505): 上から道、左上に見張り塔、まんなかを谷が横切り つり橋、左下に金色の草むら、右下に鉱石の岩場、右はしへ道
const ROWS_505 = [
    'TTTTTTTTTT...TTTTTTTTTTT',
    'TTTTTTTTTT...TTTTTTTTTTT',
    'TTTTTTTTTT...TTTTTTTTTTT',
    'TTTTTTTTTT...TTTTTTTTTTT',
    'TTTTTTTT........TTTTTTTT',
    'TTTTTTTT........TTTTTTTT',
    'TTTT............TTTTTTTT',
    'TTTT............TTTTTTTT',
    'TTTTT...........TTTTTTTT',
    'TTTTTTTT........TTTTTTTT',
    'TTTTTTTT........TTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'TTTTTTTTTTT..TTTTTTTTTTT',
    'gggggggggTT.TTTTTTT.....',
    'ggggggggg......TTTT.....',
    'ggggggggg......T.......T',
    'ggggggggg..............T',
    'gggggggggT....TTrrrrrrTT',
    'gggggggggg....rrrrrrTTTT',
    'gggggggggg....rrrrrrTTrT',
    'gggggggggg....rrTTrrrrrT',
    'gggggggggg....rrrrrrrrrT',
    'gggggggggg....rrrrrrrrrT',
    'gggggggggg......rrrrrrrT',
    'ggggggggggTT....rrrrrrrT',
    'ggggggggggTT....rrTTrrrT',
    'gggggggggTTT....rrrrrrrT',
    'gggggggggTTT....rrrrrTTT',
    'gggggggggTTT....rrrrrrrT',
    'TTTTTTTTTTTT....TTTTTTTT',
    'TTTTTTTTTTTT....TTTTTTTT',
];
// 月見の花畑(506): 夜の高台。まんなかに石の輪と石碑、上に月の池、右にすすきの茂み、左下に大きな木、下は崖
const ROWS_506 = [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTwwwwwwTTTTTTTTT',
    'TTTTTTTTTwwwwwwTTTTTTTTT',
    'TTTTTTTTTwwwwwwTTTTTTTTT',
    'TTTTTTTTTwwwwwwTTTTTTTTT',
    'TTTTTTTTT......TTTTTTTTT',
    'TTTTTTT..........TTTTTTT',
    'TTTTTT...........gTTTTTT',
    'TTTTT............gggTTTT',
    'TTTT.............ggggTTT',
    'TTT..............gggggTT',
    'TTT..............gggggTT',
    'TT..........TT...ggggggT',
    'TT..........TT...ggggggT',
    '.................ggggggT',
    '.................ggggggT',
    'TT...............ggggggT',
    'TT...............ggggggT',
    'TT...............ggggggT',
    'TTTTTT...........gggggTT',
    'TTTTTT...........gggggTT',
    'TTTTTT...........ggggTTT',
    'TTTTTT...........ggg.TTT',
    'TTTTTT..............TTTT',
    'TTTTTT.............TTTTT',
    'TTTTTT............TTTTTT',
    'TTTTTTT..........TTTTTTT',
    'TTTTTTTTT......TTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
];
const NO: P = { x: -9, y: -9 };   // 奥の場所には、ジム・家・人を置かない
const NO_PTS = (start: P): Pts => ({ start, gym: NO, house: NO, exit: NO, cry: NO, legend: NO, town: NO });
const NO_SPOTS = { elder: NO, rival: NO, dan: NO, boss: NO };
const MAPS: Record<number, MapDef> = {
    501: {
        lord: { x: 13, y: 9, k: 'm116' },
        name: 'こもれび渓流', art: '/duel/map/501.webp', G: ROWS_501.map(r => r.split('')), PTS: NO_PTS({ x: 1, y: 16 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 20, y: 28 }, { x: 8, y: 29 }, { x: 16, y: 14 }],
        links: [{ x: 0, y: 16, to: 500, at: { x: 22, y: 21 }, label: '森の入口へ' }, { x: 0, y: 15, to: 500, at: { x: 22, y: 21 }, label: '', hide: true }, { x: 0, y: 17, to: 500, at: { x: 22, y: 21 }, label: '', hide: true },
            { x: 12, y: 0, to: 502, at: { x: 11, y: 33 }, label: '大樹の根もとへ' }, { x: 8, y: 35, to: 505, at: { x: 11, y: 1 }, label: '落ち橋の谷へ', secret: true }, { x: 7, y: 35, to: 505, at: { x: 11, y: 1 }, label: '', hide: true, secret: true }, { x: 9, y: 35, to: 505, at: { x: 11, y: 1 }, label: '', hide: true, secret: true }, { x: 22, y: 15, to: 503, at: { x: 11, y: 31 }, label: 'ほたるの洞窟へ' }],
        finds: [{ x: 5, y: 14, id: '501sign', t: '立て札「北 大樹の根もと ・ 東 ほたるの洞窟」' }, { x: 15, y: 24, id: '501fire', t: 'たき火のあと。灰が まだ温かい。さっきまで、誰かがいた' }, { x: 9, y: 34, id: '501south', t: '立て札「この先 ことのは町。橋が落ちて、いまは通れない」' },
            { x: 5, y: 25, id: 'nagi', kind: 'npc', t: '', img: '/duel/forest/nagi.webp', name: 'ナギ' }, { x: 6, y: 24, id: '501fish', kind: 'fish', t: '', dx: 1 },
            { x: 19, y: 22, id: '501ore1', kind: 'ore', t: '' }, { x: 12, y: 27, id: '501ore2', kind: 'ore', t: '' }],
        glints: [[16, 7], [18, 8.4], [17, 10], [15.6, 12.4], [14.4, 14.6], [10, 19.4], [9, 21], [8, 22.6], [6.4, 24.6], [5, 26.4], [4, 28.6], [3, 31], [2.4, 33]], mist: { x: 18.2, y: 5.6 },
        motes: [[3, 8], [8, 6], [10, 14], [18, 17], [14, 26], [20, 23], [9, 31], [2, 18], [16, 30]],
    },
    502: {
        lord: { x: 12, y: 9, k: 'm118' },
        name: '大樹の根もと', art: '/duel/map/502.webp', G: ROWS_502.map(r => r.split('')), PTS: NO_PTS({ x: 11, y: 33 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 11, y: 10 }, { x: 2, y: 8 }, { x: 15, y: 28 }],
        links: [{ x: 11, y: 35, to: 501, at: { x: 12, y: 1 }, label: 'こもれび渓流へ' }, { x: 10, y: 35, to: 501, at: { x: 12, y: 1 }, label: '', hide: true }, { x: 12, y: 35, to: 501, at: { x: 12, y: 1 }, label: '', hide: true },
            { x: 12, y: 7, to: 504, at: { x: 11, y: 32 }, label: '大樹のうろへ', secret: true },
            { x: 0, y: 13, to: 500, at: { x: 2, y: 7 }, label: '森の入口への抜け道' }, { x: 0, y: 14, to: 500, at: { x: 2, y: 7 }, label: '', hide: true }],
        finds: [...[[3, 19], [8, 23], [2, 26], [9, 30], [14, 23]].map(([x, y], i) => ({ x, y, id: `502kinoko${i}`, kind: 'pick' as const, t: 'ひかりきのこ' })), { x: 7, y: 24, id: 'tochi', kind: 'npc' as const, t: '', img: '/duel/forest/tochi.webp', name: 'トチばあ' }, { x: 15, y: 27, id: '502fish', kind: 'fish' as const, t: '', dx: 1 }, { x: 12, y: 7, id: '502roots', t: '太い根が からみあって、うろの口を ふさいでいる。森の3人が みんな認めた者にだけ 開く、と彫ってある' }, { x: 5, y: 21, id: '502shrine', t: '苔むした祠。石板の字は ほとんど消えて、読めない。灯ろうだけが、まだ ともっている' }],
        glints: [[18, 26], [20, 27], [22, 25.6], [19, 28.4], [21.4, 29]],
        motes: [[3, 3], [7, 5], [15, 4], [20, 6], [9, 9], [14, 9], [4, 15], [8, 19], [17, 13], [21, 17], [15, 21], [6, 27], [13, 30], [19, 23], [2, 24], [10, 23]],
    },
    503: {
        lord: { x: 20, y: 8, k: 'm117' },
        name: 'ほたるの洞窟', art: '/duel/map/503.webp', G: ROWS_503.map(r => r.split('')), PTS: NO_PTS({ x: 11, y: 31 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 21, y: 10 }, { x: 6, y: 23 }, { x: 21, y: 21 }],
        links: [{ x: 10, y: 34, to: 501, at: { x: 21, y: 15 }, label: '外へ' }, { x: 11, y: 34, to: 501, at: { x: 21, y: 15 }, label: '', hide: true }],
        // 謎: 扉の日本語を、英語の順に水晶へ触れて作る(触れる順 = id の末尾の数字)
        finds: [{ x: 12, y: 4, id: '503door', kind: 'door', t: '古い石の扉', open: '', stones: 50 },
            { x: 16, y: 26, id: '503rune1', kind: 'rune', w: '', t: '' }, { x: 15, y: 8, id: '503rune2', kind: 'rune', w: '', t: '' }, { x: 15, y: 18, id: '503rune3', kind: 'rune', w: '', t: '' }, { x: 10, y: 22, id: '503rune4', kind: 'rune', w: '', t: '' },
            { x: 11, y: 6, id: 'roku', kind: 'npc', t: '', img: '/duel/forest/roku.webp', name: 'ロク' }, { x: 9, y: 14, id: '503fish', kind: 'fish', t: '', dx: -1 },
            { x: 16, y: 9, id: '503ore1', kind: 'ore', t: '' }, { x: 19, y: 10, id: '503ore2', kind: 'ore', t: '' }, { x: 17, y: 16, id: '503ore3', kind: 'ore', t: '' }, { x: 19, y: 24, id: '503ore4', kind: 'ore', t: '' }],
        glints: [[4, 13], [6, 14.4], [3, 16], [5, 18], [7, 19.4], [6, 21]],
        motes: [[3, 6], [6, 8], [10, 9], [14, 7], [18, 9], [21, 13], [17, 16], [13, 19], [20, 24], [16, 27], [9, 24], [11, 28], [5, 12], [2, 17]],
    },
    505: {
        lord: { x: 11, y: 18, k: 'm114' },
        name: '落ち橋の谷', art: '/duel/map/505.webp', G: ROWS_505.map(r => r.split('')), PTS: NO_PTS({ x: 11, y: 1 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 6, y: 7 }, { x: 20, y: 27 }, { x: 5, y: 30 }],
        links: [{ x: 11, y: 0, to: 501, at: { x: 8, y: 34 }, label: 'こもれび渓流へ' }, { x: 10, y: 0, to: 501, at: { x: 8, y: 34 }, label: '', hide: true }, { x: 12, y: 0, to: 501, at: { x: 8, y: 34 }, label: '', hide: true },
            { x: 23, y: 18, to: 506, at: { x: 1, y: 14 }, label: '月見の花畑へ' }, { x: 23, y: 19, to: 506, at: { x: 1, y: 14 }, label: '', hide: true }],
        finds: [{ x: 4, y: 6, id: '505tower', t: '見張り塔。上まで登ると、森がぜんぶ見えた。渓流、大樹、その向こうに 白い花の高台' },
            { x: 19, y: 25, id: '505ore1', kind: 'ore', t: '' }, { x: 16, y: 27, id: '505ore2', kind: 'ore', t: '' }, { x: 18, y: 31, id: '505ore3', kind: 'ore', t: '' },
            { x: 14, y: 34, id: '505south', t: '立て札「この先 ことのは町」。道は 土砂で埋まっている' }],
        glints: [[2, 15], [5, 16], [8, 17], [14, 15], [17, 16], [20, 15], [22, 14]],
        motes: [[4, 20], [7, 26], [2, 30], [13, 6], [9, 9], [17, 24], [20, 30], [12, 24]],
    },
    507: {
        name: 'ことのは町', art: '/duel/map/507.webp', G: ROWS_507.map(r => r.split('')), PTS: NO_PTS({ x: 22, y: 14 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 0, y: 5 }, { x: 21, y: 27 }, { x: 0, y: 23 }],
        links: [{ x: 23, y: 14, to: 500, at: { x: 1, y: 33 }, label: '森の入口へ' }, { x: 23, y: 15, to: 500, at: { x: 1, y: 33 }, label: '', hide: true }],
        finds: [{ x: 9, y: 4, id: 'gen', kind: 'npc', t: '', img: '/duel/forest/gen-1.webp', name: 'ゲン' }, { x: 7, y: 13, id: 'mio', kind: 'npc', t: '', img: '/duel/forest/mio.webp', name: 'ミオ' }, { x: 16, y: 23, id: 'tatsu', kind: 'npc', t: '', img: '/duel/forest/tatsu.webp', name: 'タツ' }, { x: 3, y: 24, id: 'sora', kind: 'npc', t: '', img: '/duel/forest/sora.webp', name: 'ソラ' }],
        glints: [[11.5, 15.6], [12, 16], [11.2, 16.2]],
        motes: [[3, 9], [8, 12], [17, 12], [21, 18], [5, 21], [18, 25], [9, 27], [14, 31], [2, 30]],
    },
    506: {
        lord: { x: 17, y: 14, k: 'm113' },
        name: '月見の花畑', art: '/duel/map/506.webp', G: ROWS_506.map(r => r.split('')), PTS: NO_PTS({ x: 1, y: 14 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 6, y: 7 }, { x: 16, y: 24 }, { x: 9, y: 27 }],
        links: [{ x: 0, y: 14, to: 505, at: { x: 22, y: 19 }, label: '落ち橋の谷へ' }, { x: 0, y: 15, to: 505, at: { x: 22, y: 19 }, label: '', hide: true }],
        finds: [...[[4, 10], [7, 19], [14, 22], [9, 25], [15, 8]].map(([x, y], i) => ({ x, y, id: `506hana${i}`, kind: 'pick' as const, t: 'つきみ草' })),
            { x: 12, y: 14, id: '506stone', t: '' }, { x: 11, y: 5, id: '506fish', kind: 'fish' as const, t: '', dx: 0, dy: -1 }],
        glints: [[10, 2], [12, 3], [13, 2], [11, 3.6]],
        motes: [[3, 8], [6, 12], [9, 7], [15, 6], [19, 10], [5, 18], [9, 21], [14, 19], [18, 22], [12, 25], [7, 24], [20, 16], [16, 11], [3, 13]],
    },
    504: {
        name: '大樹のうろ', art: '/duel/map/504.webp', G: ROWS_504.map(r => r.split('')), PTS: NO_PTS({ x: 11, y: 32 }), SPOTS: NO_SPOTS,
        BOXES: [{ x: 6, y: 15 }, { x: 8, y: 25 }, { x: 15, y: 25 }],
        links: [{ x: 11, y: 35, to: 502, at: { x: 12, y: 8 }, label: '外へ' }, { x: 12, y: 35, to: 502, at: { x: 12, y: 8 }, label: '', hide: true }],
        finds: [{ x: 11, y: 8, id: '504nest', t: '根で編まれた玉座。まんなかに、金色の樹液が たまっている' }, { x: 6, y: 20, id: '504desk', t: '古い机。開いたままの本に「言葉は、使った者のところへ帰ってくる」とある' }],
        glints: [[11.5, 11.4], [12.2, 11.8], [19.6, 16.6], [20.2, 17.2]],
        motes: [[6, 10], [9, 13], [14, 12], [17, 9], [5, 17], [10, 20], [15, 19], [8, 24], [13, 26], [18, 24], [11, 30], [20, 14]],
    },
    500: {
        name: '森の入口',
        links: [{ x: 23, y: 21, to: 501, at: { x: 1, y: 16 }, label: 'こもれび渓流へ' }, { x: 23, y: 22, to: 501, at: { x: 1, y: 16 }, label: '', hide: true }, { x: 1, y: 7, to: 502, at: { x: 1, y: 13 }, label: '大樹への抜け道', secret: true }, { x: 0, y: 33, to: 507, at: { x: 22, y: 14 }, label: 'ことのは町へ' }, { x: 0, y: 34, to: 507, at: { x: 22, y: 14 }, label: '', hide: true }],
        art: '/study-monster/map.webp', G: ROWS_500.map(r => r.split('')),
        PTS: { start: { x: 11, y: 33 }, gym: { x: 11, y: 3 }, house: { x: 6, y: 29 }, exit: { x: 0, y: 10 }, cry: { x: 3, y: 15 }, legend: { x: 21, y: 9 }, town: { x: 11, y: 35 } },
        SPOTS: { elder: { x: 13, y: 32 }, rival: { x: 13, y: 20 }, dan: { x: 5, y: 10 }, boss: { x: 12, y: 6 } },
        BOXES: [{ x: 7, y: 7 }, { x: 22, y: 22 }, { x: 1, y: 34 }],
        glints: [[17, 15], [19, 16], [20, 17.4], [18, 17.8], [21, 15.6], [16.4, 16.6], [19.6, 14.4]], mist: { x: 19.9, y: 13.3 },
        motes: [[4, 6], [9, 12], [15, 9], [20, 20], [6, 22], [14, 28], [2, 31], [18, 33], [10, 3], [22, 11]],
    },
    600: {
        art: '/duel/map/600.webp', G: ROWS_600.map(r => r.split('')),
        PTS: { start: { x: 12, y: 33 }, gym: { x: 13, y: 6 }, house: { x: 6, y: 29 }, exit: { x: 0, y: 10 }, cry: { x: 2, y: 14 }, legend: { x: 23, y: 12 }, town: { x: 12, y: 35 } },
        SPOTS: { elder: { x: 14, y: 32 }, rival: { x: 13, y: 21 }, dan: { x: 5, y: 6 }, boss: { x: 11, y: 8 } },
        BOXES: [{ x: 5, y: 5 }, { x: 22, y: 12 }, { x: 3, y: 34 }],
        glints: [[19, 3], [22, 6], [21, 9.4], [18.4, 16], [21, 18.6], [20.2, 22], [22.4, 25.4], [19.4, 27], [16, 1.6], [22, 14.6]],
        motes: [[4, 6], [9, 12], [6, 22], [14, 28], [2, 31], [10, 3], [12, 17]],
    },
    700: {
        art: '/duel/map/700.webp', G: ROWS_700.map(r => r.split('')),
        PTS: { start: { x: 12, y: 33 }, gym: { x: 12, y: 6 }, house: { x: 6, y: 30 }, exit: { x: 2, y: 8 }, cry: { x: 4, y: 17 }, legend: { x: 21, y: 15 }, town: { x: 12, y: 35 } },
        SPOTS: { elder: { x: 14, y: 32 }, rival: { x: 13, y: 21 }, dan: { x: 9, y: 7 }, boss: { x: 15, y: 8 } },
        BOXES: [{ x: 6, y: 8 }, { x: 18, y: 28 }, { x: 3, y: 34 }],
        glints: [[18, 10], [18.4, 12.6], [17.6, 17], [18.6, 19]],
        motes: [[4, 6], [9, 12], [6, 22], [14, 28], [2, 31], [10, 3], [12, 17], [19, 24]],
    },
    800: {
        art: '/duel/map/800.webp', G: ROWS_800.map(r => r.split('')),
        PTS: { start: { x: 12, y: 33 }, gym: { x: 10, y: 6 }, house: { x: 7, y: 29 }, exit: { x: 0, y: 34 }, cry: { x: 3, y: 15 }, legend: { x: 20, y: 13 }, town: { x: 12, y: 35 } },
        SPOTS: { elder: { x: 13, y: 31 }, rival: { x: 13, y: 21 }, dan: { x: 9, y: 28 }, boss: { x: 14, y: 8 } },
        BOXES: [{ x: 4, y: 8 }, { x: 19, y: 29 }, { x: 3, y: 34 }],
        glints: [[18, 15.4], [20, 16.6], [19, 18.2], [21, 17.4], [17.6, 19]],
        motes: [[4, 6], [9, 12], [6, 22], [14, 28], [2, 31], [10, 3], [12, 17], [19, 24], [17, 9], [5, 27]],
    },
    900: {
        art: '/duel/map/900.webp', G: ROWS_900.map(r => r.split('')),
        PTS: { start: { x: 12, y: 33 }, gym: { x: 12, y: 5 }, house: { x: 6, y: 29 }, exit: { x: 2, y: 21 }, cry: { x: 3, y: 15 }, legend: { x: 23, y: 9 }, town: { x: 12, y: 35 } },
        SPOTS: { elder: { x: 13, y: 31 }, rival: { x: 13, y: 21 }, dan: { x: 16, y: 24 }, boss: { x: 12, y: 8 } },
        BOXES: [{ x: 10, y: 24 }, { x: 21, y: 9 }, { x: 18, y: 30 }],
        glints: [[21, 12.4], [22, 14.6], [20.4, 16], [22.6, 18.2], [19.6, 19.4]],
        motes: [[4, 6], [9, 12], [6, 22], [14, 28], [2, 31], [10, 3], [12, 17], [19, 24], [17, 9], [5, 27]],
    },
};
// 野生が出る場所: g = 草むら / s = 水辺(池や海に面したマス・桟橋) / r = 岩場。. の中で水に面したマスは水辺として数える
const zonesOf = (G: string[][]): (Zone | null)[][] => G.map((row, y) => row.map((t, x) => {
    if (t === 'g' || t === 's' || t === 'r') return t;
    if (t === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => G[y + dy]?.[x + dx] === 'w')) return 's';
    return null;
}));
for (const m of Object.values(MAPS)) m.Z = zonesOf(m.G);
/** 属性ごとの住む場所(本人 2026-12-09「モンスターの種類とか違うんだから、叢だけじゃだめでしょ？」)。書いていない属性は草むら */
const TYPE_OF: Record<string, string> = Object.fromEntries((DEX as unknown as { mons: { id: string; type: string }[] }).mons.map(m => [m.id, m.type]));
const HOME: Record<string, Zone[]> = { water: ['s'], ice: ['s'], earth: ['r'], fire: ['r'], sky: ['r', 's'] };
const ZONE_NAME: Record<Zone, string> = { g: '草むら', s: '水辺', r: '岩場' };
const ZONE_EN: Record<Zone, string> = { g: 'tall grass', s: 'waterside', r: 'rocky ground' };
const ZONE_GLOW: Record<Zone, string> = { g: '#86EFAC', s: '#7DD3FC', r: '#FCD34D' };
/** 描いた一枚絵がある土地。ほかは WalkMap(ドットの地図) */
export const PAINTED = new Set(Object.keys(MAPS).map(Number));
/** 立っている人。住人(elder)は土地ごとの絵 /quest/v<土地>.webp(2026-12-11 描いた) */
const STAND: Record<string, string> = { elder: '/quest/v500.webp', kai: '/quest/kai.webp', dan: '/quest/dan2.webp', boss: '/quest/boss.webp', kol: '/duel/koe/c01.webp', isa: '/duel/koe/c03.webp' };
const HERO = '/study-monster/hero.webp';

const walkable = (t: string | undefined) => t === '.' || t === 'g' || t === 's' || t === 'r';
function route(G: string[][], a: P, b: P, block?: Set<string>): P[] {
    if (!walkable(G[b.y]?.[b.x])) return [];
    const prev = new Map<string, string>(); const q: P[] = [a]; const key = (p: P) => `${p.x},${p.y}`; prev.set(key(a), '');
    while (q.length) {
        const c = q.shift()!;
        if (c.x === b.x && c.y === b.y) break;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            const n = { x: c.x + dx, y: c.y + dy };
            if (!walkable(G[n.y]?.[n.x]) || prev.has(key(n)) || (block?.has(key(n)) && !(n.x === b.x && n.y === b.y))) continue;
            prev.set(key(n), key(c)); q.push(n);
        }
    }
    if (!prev.has(key(b))) return [];
    const out: P[] = []; let s = key(b);
    while (s && s !== key(a)) { const [x, y] = s.split(',').map(Number); out.unshift({ x, y }); s = prev.get(s)!; }
    return out;
}

const POS_KEY = 'duel:quest:ppos:v1';
const NONE_L: Link[] = [], NONE_F: Find[] = [];
const STEP = 150;
const KEYS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };

export default function PaintMap({ onLink, onFind, seen, lord, onLord, gone, lit, marks, fixed, words, bugs, onBug, land, walker, dests, npcs, wilds, boxes, onBox, onStep, onPick, onEncounter, sfx, hint, paused, target, targetLabel, title, fill, onBuddy, buddyLabel, minato, calm, guide, coinWords }: {
    /** 道のコインに書く言葉。拾うと 言葉と意味が 頭の上に出る */
    coinWords?: { w: string; j: string }[];
    /** 2026-12-25 本人「いっきに情報量をふやしてはいけない」「迷わせてはいけない」: 港のジムに勝つまでは、拾い物・箱・ほかの場所への出入口・小さい地図を出さない。やることは guide の1枚だけ */
    calm?: boolean;
    guide?: { n?: string; t: string; b?: string };
    /** 港町の進み。0 =「届ける」が消えたまま / 1 = 戻った / 2 = ジムに勝った(MinatoMap.tsx) */
    minato?: 0 | 1 | 2;
    /** 画面いっぱいに敷く(2026-12-11 本人「マップが一番大きくないとだめ」)。top / bottom は上と下に重なる札の高さ。主人公はその間に見せる */
    fill?: { top: number; bottom: number };
    /** 場所をつなぐ道に乗った / 立て札を読んだ */
    onLink?: (l: Link) => void;
    onFind?: (f: Find) => void;
    /** 今日もう拾った物 / 灯っている水晶(Find の id) */
    gone?: string[];
    lit?: string[];
    /** 人の頭に出す印(id → '!') / 水晶に浮かべる英語(id → かけら)。無ければ Find の w */
    marks?: Record<string, string>;
    /** ことだまで もう直した物(forest.ts の SPELLS の id) */
    fixed?: string[];
    words?: Record<string, string>;
    /** ぬしがまだいるとき、その子の絵と名前。触れたら onLord */
    lord?: { k: string; img: string; name: string; /** 札の頭の言葉(無ければ「ぬし」) */ tag?: string; /** 色違いの色にしない */ plain?: boolean; /** 霧をまとう(霧の主) */ mist?: boolean; /** 立つ所(無ければ その場所の ぬしの所) */ at?: { x: number; y: number } } | null;
    /** 道にいる ひかり虫の数。近づくと逃げ、6歩逃げると息切れする。つかまえたら onBug */
    bugs?: number;
    onBug?: () => void;
    onLord?: (k: string) => void;
    /** 着いたことのある場所(抜け道を出すかどうか) */
    seen?: number[];
    /** 相棒の頭に光る印を出し、押すとこれを呼ぶ(札を目覚めさせる等) */
    onBuddy?: () => void;
    buddyLabel?: string;
    /** 道に落ちている ことばの粒 を拾った(経験の数) */
    onPick?: (xp: number) => void;
    npcs?: Npc[];
    target?: Dest['at'] | 'grass' | Npc['at'];
    targetLabel?: string;
    paused?: boolean;
    land: number;
    walker: string;                                   // 後ろをついてくる相棒の絵
    dests: Partial<Record<Dest['at'], Dest>>;
    onEncounter: (k?: string) => void;
    wilds?: Wild[];
    onStep?: () => void;
    boxes?: boolean[];
    onBox?: (i: number) => void;
    sfx?: (n: string) => void;
    hint?: string;
    title?: string;                                   // 土地の名前(左上の札)
}) {
    // 寄り道の物(住人の家・人・拾い物・箱)は 港のジムに勝つまで出さない。歩く所と 野生・伝説との出会いは そのまま(本人「マップは歩かせないと」「住人の家とかいらないかなあ まずは一本道で」)
    if (calm) { onPick = undefined; boxes = undefined; marks = undefined; onBuddy = undefined; npcs = (npcs || []).filter(n => n.at === target); dests = Object.fromEntries(Object.entries(dests).filter(([k]) => k !== 'house' || k === target)) as typeof dests; }
    const { art: ART, G, PTS, SPOTS, BOXES, glints, mist, motes, links: links1 = NONE_L, finds: finds1 = NONE_F, lord: lord0 } = MAPS[land] || MAPS[500];
    const links0 = calm ? NONE_L : links1, finds = calm ? NONE_F : finds1;
    const lordAtX = lord?.at?.x, lordAtY = lord?.at?.y;
    const lordAt = useMemo(() => !lord ? null : lordAtX != null && lordAtY != null ? { x: lordAtX, y: lordAtY, k: lord.k } : lord0 || null, [lord?.k, lordAtX, lordAtY, lord0]);   // eslint-disable-line react-hooks/exhaustive-deps
    const lordRef = useRef(lordAt); lordRef.current = lordAt; const onLordRef = useRef(onLord); onLordRef.current = onLord; const lordK = useRef(''); lordK.current = lord?.k || '';
    const links = useMemo(() => links0.filter(l => !l.secret || (seen || []).includes(l.to)), [links0, seen]);
    const Z = (MAPS[land] || MAPS[500]).Z!;
    /** その子が出る場所。この土地に無い場所しか書いていなければ草むら */
    const homes = (k: string): Zone[] => { const h = (HOME[TYPE_OF[k]] || ['g']).filter(z => Z.some(r => r.includes(z))); return h.length ? h : ['g']; };
    const [pos, setPos] = useState<P>(() => {
        try { const s = JSON.parse(localStorage.getItem(POS_KEY) || '{}')[land]; if (s && walkable(G[s.y]?.[s.x])) return s; } catch { /* 読めなければ入口から */ }
        return PTS.start;
    });
    const [tail, setTail] = useState<P>(() => ({ x: pos.x, y: Math.min(H - 1, pos.y + 1) }));   // 相棒は1歩うしろ
    const [face, setFace] = useState(1);
    const [stepN, setStepN] = useState(0);
    const [bang, setBang] = useState(false);
    const [burst, setBurst] = useState(0);   // 野生が飛び出した回数(草がはじける演出の合図)
    const [goal, setGoal] = useState<P | null>(null);
    const [vw, setVw] = useState(360);
    const box = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(() => loaded.has(ART));
    useEffect(() => { const t = window.setTimeout(() => setReady(true), 8000); return () => window.clearTimeout(t); }, []);
    const walking = useRef<P[]>([]);
    const timer = useRef<number | null>(null);
    const hold = useRef<number | null>(null);
    const posRef = useRef(pos); posRef.current = pos;
    const pausedRef = useRef(!!paused); pausedRef.current = !!paused;
    const since = useRef(0);
    const frozen = useRef(false);
    // 縦の長さ: 最初は画面の高さから決め、そのあと下のボタン(data-dock-btn)が画面の下に出ていたら、出た分だけ地図を縮める。余ったら元の高さまで戻す
    // (12/9 単語帳の札や「札が光っている」の帯が増えると、スマホでも PC でも下のボタンがスクロールしないと見えなくなっていた。上下の札の高さは場面で変わるので、決め打ちでなく測る)
    const [VH0] = useState(() => { const ih = typeof window === 'undefined' ? 760 : window.innerHeight, wide = typeof window !== 'undefined' && window.innerWidth >= 980; return Math.round(wide ? Math.min(960, Math.max(420, ih - 130)) : Math.min(860, Math.max(380, ih * .8))); });
    const [VH, setVH] = useState(VH0);
    const pt = fill?.top || 0, pb = fill?.bottom || 0;
    useEffect(() => {
        if (fill) { const f = () => setVH(window.innerHeight); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }
        const fit = () => {
            const ds = [...document.querySelectorAll('[data-dock-btn]')]; if (!ds.length) return;
            // スクロールした分は足し戻す(スクロール位置で地図の高さが変わらないように)
            let sc: HTMLElement | null = ds[0].parentElement, top = window.scrollY; while (sc) { if (/auto|scroll/.test(getComputedStyle(sc).overflowY)) top += sc.scrollTop; sc = sc.parentElement; }
            const d = ds.map(x => x.getBoundingClientRect().bottom + top);
            const over = Math.max(...d) - window.innerHeight + 8;
            setVH(v => { const n = Math.round(Math.max(200, Math.min(VH0, v - over))); return Math.abs(n - v) < 2 ? v : n; });
        };
        fit(); const t = window.setInterval(fit, 700); window.addEventListener('resize', fit);
        return () => { window.clearInterval(t); window.removeEventListener('resize', fit); };
    }, [VH0, !!fill]);   // eslint-disable-line react-hooks/exhaustive-deps
    const TS = Math.max(32, vw / W);                  // 1マス。広い画面では絵を横いっぱいに

    useEffect(() => {
        const el = box.current; if (!el) return;
        const ro = new ResizeObserver(() => setVw(el.clientWidth)); ro.observe(el); setVw(el.clientWidth);
        return () => ro.disconnect();
    }, []);
    useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); if (hold.current) window.clearInterval(hold.current); }, []);
    useEffect(() => { try { const all = JSON.parse(localStorage.getItem(POS_KEY) || '{}'); all[land] = pos; localStorage.setItem(POS_KEY, JSON.stringify(all)); } catch { /* 保存できなくても歩ける */ } }, [pos, land]);

    const destsRef = useRef(dests); destsRef.current = dests;
    const destAt = (p: P): Dest | undefined => { const k = (Object.keys(PTS) as (keyof typeof PTS)[]).find(n => n !== 'start' && PTS[n].x === p.x && PTS[n].y === p.y); return k && k !== 'start' ? destsRef.current[k] : undefined; };
    const npcRef = useRef(npcs); npcRef.current = npcs;
    const npcAt = (p: P) => (npcRef.current || []).find(n => SPOTS[n.at].x === p.x && SPOTS[n.at].y === p.y);
    const stop = () => { walking.current = []; if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } setGoal(null); };

    // 草むらに姿が見える野生(3体まで)。ときどき隣の草むらへ動く。触れると、その子との出会い
    // ひかり虫: 道('.')にいて、3マス以内に寄ると1歩ずつ逃げる。6歩逃げると 4歩ぶん息切れする。そこを踏むとつかまる
    type Bug = { id: number; x: number; y: number; run: number; tired: number };
    const [bugList, setBugList] = useState<Bug[]>([]); const bugRef = useRef<Bug[]>([]); bugRef.current = bugList;
    const bugWait = useRef(0), bugN = useRef(bugs || 0); bugN.current = bugs || 0; const onBugRef = useRef(onBug); onBugRef.current = onBug;
    const [bugFx, setBugFx] = useState<{ x: number; y: number; k: number } | null>(null);
    const spawnBug = (): Bug | null => {
        const c = posRef.current, cand: P[] = [];
        // いまいる所から 歩いて行ける道にだけ出す
        const ok = new Set([`${c.x},${c.y}`]), q: P[] = [c];
        while (q.length) { const p = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + dx, y = p.y + dy, k = `${x},${y}`; if (!ok.has(k) && walkable(G[y]?.[x])) { ok.add(k); q.push({ x, y }); } } }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x] === '.' && ok.has(`${x},${y}`) && !taken.has(`${x},${y}`) && Math.abs(x - c.x) + Math.abs(y - c.y) >= 6 && !bugRef.current.some(b => b.x === x && b.y === y)) cand.push({ x, y });
        if (!cand.length) return null;
        return { id: Date.now() + Math.random(), ...cand[Math.floor(Math.random() * cand.length)], run: 0, tired: 0 };
    };
    useEffect(() => { const out: Bug[] = []; bugRef.current = out; for (let i = 0; i < (bugs || 0); i++) { const b = spawnBug(); if (b) { out.push(b); bugRef.current = out; } } setBugList(out);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [land, bugs]);
    const stepBugs = (n: P) => {
        let bs = bugRef.current; const got = bs.find(b => b.x === n.x && b.y === n.y);
        if (got) { bs = bs.filter(b => b !== got); sfxRef.current?.('heal'); try { navigator.vibrate?.([15, 30, 40]); } catch { /* 震えない端末 */ } setBugFx({ x: n.x, y: n.y, k: Date.now() }); onBugRef.current?.(); bugWait.current = 0; }
        const dist = (a: P) => Math.abs(a.x - n.x) + Math.abs(a.y - n.y);
        bs = bs.map(b => {
            if (b.tired > 0) return { ...b, tired: b.tired - 1 };
            const d = dist(b); if (d > 3) return b.run ? { ...b, run: 0 } : b;
            const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: b.x + dx, y: b.y + dy })).filter(p => G[p.y]?.[p.x] === '.' && !taken.has(`${p.x},${p.y}`) && dist(p) > d && !bs.some(o => o !== b && o.x === p.x && o.y === p.y));
            if (!opts.length) return b;   // 追いつめた
            const to = opts[Math.floor(Math.random() * opts.length)], run = b.run + 1;
            return run >= 6 ? { ...b, ...to, run: 0, tired: 4 } : { ...b, ...to, run };
        });
        if (bs.length < bugN.current && ++bugWait.current >= 40) { bugRef.current = bs; const nb = spawnBug(); if (nb) bs = [...bs, nb]; bugWait.current = 0; }
        bugRef.current = bs; setBugList(bs);
    };
    useEffect(() => { if (!bugFx) return; const t = window.setTimeout(() => setBugFx(null), 700); return () => window.clearTimeout(t); }, [bugFx]);
    // 最初に選んだ姿(first/Rush の「旅をする姿を えらぶ」)。選んでいない人は 前の姿のまま
    const [heroSrc, setHeroSrc] = useState(HERO);
    useEffect(() => { try { if (localStorage.getItem('duel:quest:hero:v1') === 'f') setHeroSrc('/study-monster/hero-f2.webp'); } catch { /* 読めなくても続く */ } }, []);
    // 魚の影が泳ぐ列(水のマスが横に3つ以上つづく所。多くて5本)
    const fish = useMemo(() => {
        const runs: { x: number; y: number; n: number }[] = [];
        G.forEach((row, y) => { let x = 0; while (x < row.length) { if (row[x] !== 'w') { x++; continue; } let e = x; while (row[e] === 'w') e++; if (e - x >= 3) runs.push({ x, y, n: e - x }); x = e; } });
        const step = Math.max(1, Math.ceil(runs.length / 5));
        return runs.filter((_, i) => i % step === 0).slice(0, 5).map((r, i) => ({ ...r, rev: i % 2 === 1, dur: 5 + r.n * .9 + (i % 3), delay: -(i * 2.3) }));
    }, [G]);
    // 草むらを踏んだ跡(葉が散る)
    const [steps, setSteps] = useState<{ k: number; x: number; y: number }[]>([]);
    const stepId = useRef(1);
    useEffect(() => {
        if (G[pos.y]?.[pos.x] !== 'g') return;
        const k = stepId.current++; setSteps(a => [...a.slice(-3), { k, x: pos.x, y: pos.y }]);
        const t = window.setTimeout(() => setSteps(a => a.filter(s => s.k !== k)), 600);
        return () => window.clearTimeout(t);
    }, [pos.x, pos.y, G]);
    const [roam, setRoam] = useState<Roam[]>([]);
    const roamRef = useRef<Roam[]>([]); roamRef.current = roam;
    const wildsRef = useRef(wilds); wildsRef.current = wilds;
    const rid = useRef(1);
    const encRef = useRef(onEncounter); encRef.current = onEncounter;
    const mounted = useRef(true); useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    // 人・箱・行き先・鳴き声のマス(野生をここに出さない。人のマスには粒も描かない)
    const taken = useMemo(() => new Set([...Object.values(PTS).map(p => `${p.x},${p.y}`), ...BOXES.map(b => `${b.x},${b.y}`), ...Object.values(SPOTS).map(p => `${p.x},${p.y}`), ...links.map(p => `${p.x},${p.y}`), ...finds.map(p => `${p.x},${p.y}`)]), [PTS, BOXES, SPOTS, links, finds]);
    // 入口から歩いて行けるマス(行けないマスに粒が出て、拾えないまま残っていた)
    const reach = useMemo(() => {
        const ok = new Set<string>(), q: P[] = [PTS.start]; ok.add(`${PTS.start.x},${PTS.start.y}`);
        while (q.length) { const c = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c.x + dx, y = c.y + dy, k = `${x},${y}`; if (!ok.has(k) && walkable(G[y]?.[x])) { ok.add(k); q.push({ x, y }); } } }
        return ok;
    }, [G, PTS]);
    const sfxRef = useRef(sfx); sfxRef.current = sfx;
    const pop = useCallback((k?: string) => {
        // 飛び出す瞬間: 足もとの草がはじけ、地図が一瞬寄って白く光る。そのあと出会いの場面へ
        stop(); since.current = 0; frozen.current = true; setBang(true); setBurst(b => b + 1); sfxRef.current?.('swing');
        window.setTimeout(() => { if (!mounted.current) return; setBang(false); frozen.current = false; encRef.current(k); }, 900);
    }, []);
    const hit = useCallback((w: Roam) => { setRoam(rs => rs.filter(r => r.id !== w.id)); pop(w.k); }, [pop]);
    const hitRef = useRef(hit); hitRef.current = hit;
    useEffect(() => {
        const spawn = (rs: Roam[]): Roam | null => {
            const ws = wildsRef.current || []; if (!ws.length) return null;
            const c = posRef.current, cand: P[] = [];
            const free = ws.filter(w => !rs.some(r => r.k === w.k)), from0 = free.length ? free : ws, fresh = from0.filter(x => x.dark), from = fresh.length && Math.random() < .8 ? fresh : from0, w = from[Math.floor(Math.random() * from.length)], hs = homes(w.k);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const z = Z[y][x]; if (z && hs.includes(z) && Math.abs(x - c.x) + Math.abs(y - c.y) >= 4 && !taken.has(`${x},${y}`) && !rs.some(r => r.x === x && r.y === y)) cand.push({ x, y }); }
            if (!cand.length) return null;
            const p = cand[Math.floor(Math.random() * cand.length)];
            return { id: rid.current++, ...w, ...p, face: Math.random() < .5 ? 1 : -1, mood: Math.random() < .5 ? 'shy' : 'bold', fled: 0 };
        };
        const t = window.setInterval(() => {
            if (document.hidden || pausedRef.current || frozen.current) return;
            let rs = roamRef.current.slice();
            if (rs.length < 3) { const n = spawn(rs); if (n) rs.push(n); }
            // 2026-12-25 野原の子が こっちに気づく: 4マス以内に入ると、臆病な子は離れ(3回まで。そのあとは 息が切れて止まる)、好奇心の強い子は寄ってくる
            rs = moveAll(rs, false);
            roamRef.current = rs; setRoam(rs);
            const c = posRef.current, on = rs.find(r => r.x === c.x && r.y === c.y);
            if (on) hitRef.current(on);
        }, 1300);
        // 歩いた1歩ごとに、近くの子だけ その場で反応する(待たせると、気づく前に ぶつかってしまう)
        const moveAll = (rs0: Roam[], onlyNear: boolean): Roam[] => {
            let rs = rs0;
            const me = posRef.current, far = (p: P) => Math.abs(p.x - me.x) + Math.abs(p.y - me.y);
            rs = rs.map(r => {
                const near = far(r) <= 4, tired = r.mood === 'shy' && (r.fled || 0) >= 3;
                if (onlyNear && (!near || far(r) === 0)) return r;
                if (!near && Math.random() < .45) return r.see ? { ...r, see: false } : r;
                if (near && tired) return { ...r, see: true, face: me.x >= r.x ? 1 : -1 };
                const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: r.x + dx, y: r.y + dy })).filter(p => { const z = Z[p.y]?.[p.x]; return !!z && homes(r.k).includes(z) && !taken.has(`${p.x},${p.y}`); }).filter(p => !rs.some(o => o !== r && o.x === p.x && o.y === p.y));
                if (!opts.length) return near ? { ...r, see: true } : r;
                if (near) {
                    const here = far(r), best = opts.slice().sort((a, b) => (r.mood === 'shy' ? far(b) - far(a) : far(a) - far(b)))[0];
                    if (r.mood === 'shy' ? far(best) <= here : far(best) >= here) return { ...r, see: true, face: me.x >= r.x ? 1 : -1 };
                    return { ...r, ...best, see: true, fled: (r.fled || 0) + (r.mood === 'shy' ? 1 : 0), face: best.x !== r.x ? (best.x > r.x ? 1 : -1) : r.face };
                }
                const p = opts[Math.floor(Math.random() * opts.length)];
                return { ...r, ...p, see: false, face: p.x !== r.x ? (p.x > r.x ? 1 : -1) : r.face };
            });
            return rs;
        };
        wildNudge.current = () => { if (pausedRef.current || frozen.current || !roamRef.current.length) return; const rs = moveAll(roamRef.current.slice(), true); roamRef.current = rs; setRoam(rs); };
        return () => window.clearInterval(t);
    }, []);
    const wildNudge = useRef<() => void>(() => { });
    useEffect(() => { wildNudge.current(); }, [pos.x, pos.y]);

    // ことばの粒(2026-12-09 本人「歩いてるときも、プレーしているあいだずっと隙を与えない」): 道の上にいつも6つ。2〜4歩先に次の粒が見えている
    // 拾うと経験 +1(金は +5)。10歩以内に続けて拾うと連、5連ごとに +5。草むらなどの野生の場所には置かない(野生との出会いと混ぜない)
    const [gems, setGems] = useState<Gem[]>([]);
    const gemsRef = useRef<Gem[]>([]); gemsRef.current = gems;
    const [picked, setPicked] = useState<{ k: number; t: string; chain: number; gold: boolean; w?: { w: string; j: string } } | null>(null);
    const chain = useRef({ n: 0, at: -99, step: 0 }); const gid = useRef(1);
    const onPickRef = useRef(onPick); onPickRef.current = onPick;
    const coinRef = useRef(coinWords); coinRef.current = coinWords;
    const coinW = () => { const a = coinRef.current; return a && a.length ? a[Math.floor(Math.random() * a.length)] : undefined; };
    const spawnGem = (c: P, taken: Gem[]): Gem | null => {
        const busy = new Set([...taken.map(g => `${g.x},${g.y}`), ...Object.values(PTS).map(p => `${p.x},${p.y}`), ...BOXES.map(b => `${b.x},${b.y}`), ...links.map(b => `${b.x},${b.y}`), ...finds.map(b => `${b.x},${b.y}`), ...(npcRef.current || []).map(n => `${SPOTS[n.at].x},${SPOTS[n.at].y}`)]);
        const opts: P[] = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.abs(x - c.x) + Math.abs(y - c.y); if (G[y][x] === '.' && !Z[y]?.[x] && d >= 2 && d <= 9 && reach.has(`${x},${y}`) && !busy.has(`${x},${y}`)) opts.push({ x, y }); }
        if (!opts.length) return null;
        const p = opts[Math.floor(Math.random() * opts.length)];
        return { id: gid.current++, x: p.x, y: p.y, gold: Math.random() < .12, w: coinW() };
    };
    /** 粒は 道に沿った列で置く(2026-12-18)。1つ拾うと 次が すぐ先にあるので、歩くだけで連が続く */
    /** 人や物の名札が出る所。コインを置くと 字に重なる */
    const tagged = (x: number, y: number) => finds.some(f => f.kind !== 'pick' && f.kind !== 'ore' && Math.abs(f.x - x) <= 2 && y >= f.y && y <= f.y + 1);
    const spawnRun = (c: P, taken: Gem[]): Gem[] => {
        let a = spawnGem(c, taken); for (let i = 0; a && tagged(a.x, a.y) && i < 8; i++) a = spawnGem(c, taken); if (!a || tagged(a.x, a.y)) return [];
        const out = [a], busy = new Set([...taken, a].map(g => `${g.x},${g.y}`)), dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => Math.random() - .5);
        const free = (x: number, y: number) => G[y]?.[x] === '.' && !Z[y]?.[x] && reach.has(`${x},${y}`) && !busy.has(`${x},${y}`) && !(x === c.x && y === c.y) && !links.some(l => l.x === x && l.y === y) && !finds.some(f => f.x === x && f.y === y) && !tagged(x, y) && !BOXES.some(b => b.x === x && b.y === y) && !Object.values(PTS).some(q => q.x === x && q.y === y);
        const alone = (x: number, y: number) => !taken.some(g => Math.abs(g.x - x) <= 1 && Math.abs(g.y - y) <= 1);   // 列どうしは くっつけない(塊に見えていた)
        if (!alone(a.x, a.y)) return [];
        for (const [dx, dy] of dirs) { if (free(a.x + dx, a.y + dy) && free(a.x + dx * 2, a.y + dy * 2) && alone(a.x + dx, a.y + dy) && alone(a.x + dx * 2, a.y + dy * 2)) { for (const k of [1, 2]) out.push({ id: gid.current++, x: a.x + dx * k, y: a.y + dy * k, gold: false, w: coinW() }); break; } }
        return out;
    };
    useEffect(() => {
        if (!onPick) return;
        setGems(gs => { const keep = gs.filter(g => Math.abs(g.x - pos.x) + Math.abs(g.y - pos.y) <= 14); const out = [...keep]; for (let i = 0; i < 24 && out.length < 7; i++) out.push(...spawnRun(pos, out)); return out.length === gs.length && keep.length === gs.length ? gs : out; });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pos, land, !!onPick]);
    const pickGem = (g: Gem) => {
        const c = chain.current; c.n = c.step - c.at <= 10 ? c.n + 1 : 1; c.at = c.step;
        const five = c.n % 5 === 0, xp = (g.gold ? 5 : 1) + (five ? 5 : 0);
        setGems(gs => gs.filter(x => x.id !== g.id));
        setPicked({ k: Date.now(), t: `経験 +${xp}`, chain: c.n, gold: g.gold || five, w: g.w });
        setBursts(b => [...b.slice(-5), { k: gid.current++, x: g.x, y: g.y, gold: g.gold, id: g.id }]);
        sfxRef.current?.(g.gold || five ? 'heal' : 'click'); try { navigator.vibrate?.(g.gold || five ? [10, 20, 30] : 8); } catch { /* 震えない端末 */ }
        onPickRef.current?.(xp);
    };
    useEffect(() => { if (!picked) return; const t = window.setTimeout(() => setPicked(null), picked.w ? 1500 : 900); return () => window.clearTimeout(t); }, [picked]);
    const [bursts, setBursts] = useState<{ k: number; x: number; y: number; gold: boolean; id: number }[]>([]);
    useEffect(() => { if (!bursts.length) return; const t = window.setTimeout(() => setBursts([]), 700); return () => window.clearTimeout(t); }, [bursts]);

    const goneRef = useRef(gone); goneRef.current = gone;
    const onLinkRef = useRef(onLink); onLinkRef.current = onLink; const onFindRef = useRef(onFind); onFindRef.current = onFind;
    const boxRef = useRef(boxes); boxRef.current = boxes; const onBoxRef = useRef(onBox); onBoxRef.current = onBox;
    const stepped = useRef(false); const onStepRef = useRef(onStep); onStepRef.current = onStep;
    const held = useRef<[number, number] | null>(null);
    const tick = useCallback(() => {
        let n = walking.current.shift();
        if (!n && held.current) { const h = { x: posRef.current.x + held.current[0], y: posRef.current.y + held.current[1] }; if (walkable(G[h.y]?.[h.x])) n = h; }   // キーを押し続けている間は 止まらず歩く
        if (!n || frozen.current || pausedRef.current) { walking.current = []; timer.current = null; setGoal(null); return; }
        const c = posRef.current;
        if (n.x !== c.x) setFace(n.x > c.x ? 1 : -1);
        const who = finds.find(f => (f.kind === 'npc' || f.kind === 'spell') && f.x === n.x && f.y === n.y);
        if (who) { stop(); sfxRef.current?.('draw'); window.setTimeout(() => onFindRef.current?.(who), 160); return; }
        const ld = lordRef.current;
        if (ld && ld.x === n.x && ld.y === n.y) { stop(); sfxRef.current?.('swing'); window.setTimeout(() => onLordRef.current?.(lordK.current || ld.k), 200); return; }
        const np = npcAt(n);
        if (np) { stop(); sfxRef.current?.('draw'); window.setTimeout(() => np.on(), 160); return; }
        setTail(c); setPos(n); posRef.current = n; setStepN(s => s + 1);
        if (bugRef.current.length || bugN.current) stepBugs(n);
        chain.current.step += 1; { const gm = gemsRef.current.find(g => g.x === n.x && g.y === n.y); if (gm) pickGem(gm); }
        if (!stepped.current) { stepped.current = true; onStepRef.current?.(); }
        const d = destAt(n);
        if (d) { stop(); if (!d.locked) sfxRef.current?.('draw'); window.setTimeout(() => d.on(), 220); return; }
        const lk = links.find(l => l.x === n.x && l.y === n.y);
        if (lk && onLinkRef.current) { stop(); frozen.current = true; sfxRef.current?.('draw'); window.setTimeout(() => onLinkRef.current?.(lk), 110); return; }
        const fd = finds.find(f => f.x === n.x && f.y === n.y && !((f.kind === 'pick' || f.kind === 'ore') && goneRef.current?.includes(f.id)));
        if (fd && fd.kind === 'pick') { sfxRef.current?.('heal'); onFindRef.current?.(fd); }
        else if (fd) { stop(); sfxRef.current?.('click'); onFindRef.current?.(fd); return; }
        const bx = BOXES.findIndex(b => b.x === n.x && b.y === n.y);
        if (bx >= 0 && boxRef.current && !boxRef.current[bx]) { stop(); sfxRef.current?.('draw'); window.setTimeout(() => onBoxRef.current?.(bx), 200); return; }
        const wd = roamRef.current.find(r => r.x === n.x && r.y === n.y);
        if (wd) { hit(wd); return; }
        const zn = Z[n.y]?.[n.x];
        if (!zn) since.current = 0;
        if (zn) {
            since.current += 1;
            const p = since.current < 3 ? 0 : Math.min(1, .04 + since.current * .02);
            if (since.current >= 16 || Math.random() < p) { const here0 = (wildsRef.current || []).filter(w => homes(w.k).includes(zn)), new0 = here0.filter(w => w.dark), here = new0.length && Math.random() < .8 ? new0 : here0;   /* まだ仲間にしていない子を 8割で先に出す(旅の最初の野生が いま仲間にしたばかりの子だった) */ pop(here.length ? here[Math.floor(Math.random() * here.length)].k : undefined); return; }
        }
        timer.current = window.setTimeout(tick, STEP);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hit, pop]);

    const go = useCallback((b: P) => {
        if (frozen.current || pausedRef.current) return;
        if (b.x === posRef.current.x && b.y === posRef.current.y) { const d = destAt(b); if (d) { sfxRef.current?.('draw'); d.on(); } return; }
        // 立っている主もよけて歩く。よけると着けない時だけ、まっすぐ(ジムへ行くはずが 毎回 霧の主に当たっていた 2026-12-22)
        const men = (npcRef.current || []).map(n => `${SPOTS[n.at].x},${SPOTS[n.at].y}`), ld = lordRef.current, near = ld && !(b.x === ld.x && b.y === ld.y) ? route(G, posRef.current, b, new Set([...men, `${ld.x},${ld.y}`])) : [];
        const r = near.length ? near : route(G, posRef.current, b, new Set(men));
        if (!r.length) return;
        walking.current = r; setGoal(b);
        if (!timer.current) timer.current = window.setTimeout(tick, 10);
    }, [tick]);
    const nudge = useCallback((dx: number, dy: number) => {
        const c = posRef.current; const n = { x: c.x + dx, y: c.y + dy };
        if (dx) setFace(dx);
        if (!walkable(G[n.y]?.[n.x])) return;
        go(n);
    }, [go]);
    useEffect(() => {
        const k = (e: KeyboardEvent) => {
            const m = KEYS;
            if (pausedRef.current) return;
            const t = e.target as HTMLElement | null; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
            const v = m[e.key]; if (!v) return; e.preventDefault(); held.current = v; if (!e.repeat || !timer.current) nudge(v[0], v[1]);
        };
        const up = (e: KeyboardEvent) => { const v = KEYS[e.key]; if (v && held.current && v[0] === held.current[0] && v[1] === held.current[1]) held.current = null; }, off = () => { held.current = null; };
        window.addEventListener('keydown', k); window.addEventListener('keyup', up); window.addEventListener('blur', off); return () => { window.removeEventListener('keydown', k); window.removeEventListener('keyup', up); window.removeEventListener('blur', off); };
    }, [nudge]);

    const tp: P | null = (() => {
        if (!target) return null;
        if (target !== 'grass') return (npcs || []).some(n => n.at === target) ? SPOTS[target as Npc['at']] : dests[target as Dest['at']] ? PTS[target as Dest['at']] : null;
        let best: P | null = null, bd = 1e9;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x] === 'g') { const d = Math.abs(x - pos.x) + Math.abs(y - pos.y); if (d < bd) { bd = d; best = { x, y }; } }
        return best;
    })();
    const errand = useMemo(() => minato == null ? [] : route(G, PTS.gym, PTS.house), [minato == null, G, PTS]);   // eslint-disable-line react-hooks/exhaustive-deps
    const worldW = W * TS, worldH = H * TS;
    const camX = Math.max(0, Math.min(worldW - vw, pos.x * TS + TS / 2 - vw / 2));
    // 画面いっぱいのときは、上下の札の間の真ん中に主人公を置く。端では札の下まで地面の色を見せてよい
    const pbc = pb + (fill && tp && !(target === 'grass' && G[pos.y]?.[pos.x] === 'g') ? 66 : 0);   // 目的地へ行く の帯の分も空ける
    const camY = Math.max(-pt, Math.min(worldH - VH + pbc, pos.y * TS + TS / 2 - (pt + (VH - pt - pbc) / 2)));
    const tsx = tp ? tp.x * TS + TS / 2 - camX : 0, tsy = tp ? tp.y * TS + TS / 2 - camY : 0;
    const off = !!tp && (tsx < 16 || tsx > vw - 16 || tsy < pt + 16 || tsy > VH - pb - 16);
    const onGrass = G[pos.y]?.[pos.x] === 'g';
    // 初めのうちの案内。草むらに入ったら、草むらでの遊び方に変える
    const zoneHere = Z[pos.y]?.[pos.x] || null;
    const hintNow = hint && zoneHere && !hint.startsWith('下の「手持ち」') ? tx(`${ZONE_NAME[zoneHere]}の中。${roam.some(r => r.dark) ? '歩き回るか、「?」の影に触れると勝負' : '歩き回ると、野生が飛び出す'}`, `You're in the ${ZONE_EN[zoneHere]}. ${roam.some(r => r.dark) ? 'Walk around, or touch a "?" shadow to battle' : 'Walk around and wild ones will jump out'}`) : hint;
    const signs = (Object.keys(PTS) as (keyof typeof PTS)[]).filter(k => k !== 'start' && dests[k as Dest['at']]).map(k => ({ at: k as Dest['at'], p: PTS[k], d: dests[k as Dest['at']]! }));
    const z = (y: number) => 10 + y * 2;
    // 立ち絵: 足もとをマスの下に合わせて置く
    const stand = (p: P, h: number, w: number): React.CSSProperties => ({ position: 'absolute', left: p.x * TS + TS / 2 - w / 2, top: p.y * TS + TS - h + 2, width: w, height: h, zIndex: z(p.y), pointerEvents: 'none' });
    const inGrass = (p: P): React.CSSProperties => (G[p.y]?.[p.x] === 'g' ? { clipPath: 'inset(0 0 24% 0)' } : {});
    const shadow = <div style={{ position: 'absolute', left: '14%', right: '14%', bottom: -3, height: TS * .34, borderRadius: '50%', background: 'radial-gradient(rgba(0,0,0,.5), transparent 70%)' }} />;
    const mm = 3;   // 小さな地図の1マス
    const mmW = calm ? -10 : W * mm;
    /** 札の横位置。見えている範囲に収め、右下の小さな地図の上には出さない(12/9 家の札が左で切れ、名札が小さな地図に隠れていた) */
    const fitX = (x: number, y: number, text: string, fs: number) => {
        const hw = (Array.from(text).reduce((a, c) => a + (c.charCodeAt(0) > 255 ? fs : fs * .6), 0) + 22) / 2;
        const right = fill ? vw - 6 : y - camY > VH - H * mm - 20 ? vw - W * mm - 14 : y - camY < 64 + TS * 3.2 ? vw - 132 : vw - 6;   // 上の端は今日の依頼の札をよける(札は点の3マス上に出る)
        return Math.max(camX + hw + 6, Math.min(camX + right - hw, x));
    };

    return (
        <div>
            <style>{CSS}</style>
            <div ref={box} data-walkmap data-paint style={{ position: 'relative', isolation: 'isolate', width: '100%', height: VH, overflow: 'hidden', ...(fill ? {} : { borderRadius: 18, border: '2px solid rgba(246,200,95,.75)', boxShadow: '0 14px 40px rgba(0,0,0,.55), inset 0 0 0 1px rgba(0,0,0,.4)' }), background: ready ? '#1D3A1E' : '#0B0907', touchAction: 'manipulation' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, transform: `translate(${-camX}px, ${-camY}px)${bang ? ' scale(1.08)' : ''}`, transformOrigin: `${pos.x * TS + TS / 2}px ${pos.y * TS}px`, transition: bang ? 'transform .28s cubic-bezier(.2,1.4,.4,1)' : `transform ${STEP}ms linear, opacity .45s ease-out`, opacity: ready ? 1 : 0 /* 絵が届くまで コインや札だけを浮かせない */ }}
                    onClick={e => {
                        const rc = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                        const t = { x: Math.floor((e.clientX - rc.left) / TS), y: Math.floor((e.clientY - rc.top) / TS) };
                        // 止まった物や人の絵を押したら、その足もとへ(2026-12-18: 絵は3マス分あるのに 足もとの1マスしか反応せず、荷車を押しても 裏へ歩くだけだった)
                        { const fx = (e.clientX - rc.left) / TS, fy = (e.clientY - rc.top) / TS, k = land === 507 ? 1.1 : 1.4;
                            const hitF = finds.filter(f => (f.kind === 'spell' || f.kind === 'npc') && walkable(G[f.y]?.[f.x]) && Math.abs(fx - (f.x + .5)) <= (f.kind === 'spell' ? k : .7) && fy <= f.y + 1.9 && fy >= f.y + 1 - (f.kind === 'spell' ? k * 2 + .5 : 2)).sort((p, q) => Math.hypot(fx - p.x - .5, fy - p.y) - Math.hypot(fx - q.x - .5, fy - q.y))[0];
                            if (hitF && !(hitF.x === posRef.current.x && hitF.y === posRef.current.y)) { go({ x: hitF.x, y: hitF.y }); return; } }
                        if (walkable(G[t.y]?.[t.x])) { go(t); return; }
                        // 歩けない所(家・木・立っている人)を押したら、いちばん近い歩けるマスへ
                        let best: P | null = null, bd = 1e9;
                        for (let y = t.y - 3; y <= t.y + 3; y++) for (let x = t.x - 3; x <= t.x + 3; x++) if (walkable(G[y]?.[x])) { const d = Math.abs(x - t.x) + Math.abs(y - t.y) * 1.2; if (d < bd && route(G, posRef.current, { x, y }).length) { bd = d; best = { x, y }; } }
                        if (best) go(best);
                    }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={el => { if (el?.complete && el.naturalWidth) setReady(true); }} onLoad={() => setReady(true)} src={ART} alt="" draggable={false} style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, display: 'block', pointerEvents: 'none', userSelect: 'none' }} />
                    {/* 画面いっぱいのとき、絵の上下の外は同じ絵を裏返して続ける(端で地面の色だけの帯が出ないように) */}
                    {fill && [-1, 1].map(d => <img key={`mir${d}`} src={ART} alt="" aria-hidden draggable={false} style={{ position: 'absolute', left: 0, top: d * worldH, width: worldW, height: worldH, display: 'block', transform: 'scaleY(-1)', filter: 'brightness(.8)', pointerEvents: 'none', userSelect: 'none' }} />)}
                    {minato != null && <MinatoMap stage={minato} TS={TS} W={W} H={H} G={G} walk={errand} />}
                    {/* 池のきらめき・滝のしぶき */}
                    {glints.map(([x, y], i) => <span key={`gl${i}`} style={{ position: 'absolute', left: x * TS, top: y * TS, width: TS * .34, height: 2, borderRadius: 2, background: '#fff', opacity: 0, animation: `pm-glint ${2.2 + (i % 3) * .7}s ease-in-out ${i * .45}s infinite`, pointerEvents: 'none' }} />)}
                    {mist && <div style={{ position: 'absolute', left: mist.x * TS, top: mist.y * TS, width: TS * 1.3, height: TS * .9, borderRadius: '50%', background: 'radial-gradient(rgba(255,255,255,.75), transparent 68%)', animation: 'pm-mist 1.6s ease-in-out infinite', pointerEvents: 'none' }} />}
                    {/* 木もれ日の粒 */}
                    {motes.map(([x, y], i) => <span key={`mo${i}`} style={{ position: 'absolute', left: x * TS, top: y * TS, width: 5, height: 5, borderRadius: '50%', background: '#FFF6C8', boxShadow: '0 0 8px 2px rgba(255,246,200,.8)', opacity: 0, animation: `pm-mote ${5 + (i % 4)}s ease-in-out ${i * .8}s infinite`, zIndex: 300, pointerEvents: 'none' }} />)}

                    {/* ジムのあるじ(道の奥に立つ) */}
                    {dests.gym && (
                        <div style={stand({ x: PTS.gym.x, y: PTS.gym.y - 1 }, TS * 2.5, TS * 1.3)}>
                            <div style={{ position: 'absolute', left: '-40%', right: '-40%', bottom: -TS * .3, height: TS * 1.1, borderRadius: '50%', background: `radial-gradient(${dests.gym.locked ? 'rgba(255,255,255,.18)' : 'rgba(246,200,95,.6)'}, transparent 68%)`, animation: 'pm-pulse 1.8s ease-in-out infinite' }} />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/quest/g${land}.webp`} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', filter: `drop-shadow(0 3px 3px rgba(0,0,0,.6))${dests.gym.locked ? ' saturate(.5) brightness(.8)' : ''}`, animation: 'pm-breath 2.6s ease-in-out infinite' }} />
                        </div>
                    )}
                    {/* 立っている人 */}
                    {(npcs || []).map(n => { const p = SPOTS[n.at]; return (
                        <div key={n.id} data-npc={n.id} style={stand(p, TS * 2.3, TS * 1.25)}>
                            {shadow}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={n.look === 'elder' ? `/quest/v${land}.webp` : n.look === 'dan' && land === 700 ? '/quest/danw.webp' : n.look === 'dan' && land === 800 ? '/quest/danb.webp' : STAND[n.look] || STAND.elder} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.55))', animation: 'pm-breath 2.4s ease-in-out infinite' }} />
                            {n.alert && <div style={{ position: 'absolute', left: '50%', top: -24, marginLeft: -11, width: 22, height: 24, borderRadius: '50% 50% 50% 3px', background: n.red ? '#B91C1C' : '#FFF6C8', color: n.red ? '#fff' : '#B91C1C', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 16, lineHeight: '24px', textAlign: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.5)', animation: 'pm-bob .8s ease-in-out infinite' }}>!</div>}
                        </div>
                    ); })}
                    {/* 手紙が来ている家 */}
                    {dests.house?.lit && <div style={{ position: 'absolute', left: PTS.house.x * TS + TS * .1, top: (PTS.house.y - 2.4) * TS, width: 26, height: 18, borderRadius: 3, background: '#FFFDF2', border: '2px solid #8A6A1C', zIndex: 400, pointerEvents: 'none', boxShadow: '0 0 12px #F6C85F', animation: 'pm-bob .8s ease-in-out infinite' }}><span style={{ position: 'absolute', left: 8, top: 4, width: 6, height: 6, borderRadius: '50%', background: '#B91C1C' }} /></div>}
                    {/* ことばの箱 */}
                    {boxes && BOXES.map((b, i) => { const open = !!boxes[i]; return (
                        <div key={`box${i}`} data-box={i} data-open={open ? 1 : 0} style={{ position: 'absolute', left: b.x * TS - TS * .15, top: b.y * TS - TS * .25, width: TS * 1.3, height: TS * 1.3, zIndex: z(b.y), pointerEvents: 'none', opacity: open ? .7 : 1 }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={open ? '/quest/box-open.webp' : '/quest/box.webp'} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', filter: open ? 'drop-shadow(0 3px 3px rgba(0,0,0,.5)) saturate(.6)' : 'drop-shadow(0 3px 3px rgba(0,0,0,.55)) drop-shadow(0 0 6px rgba(246,200,95,.7))', animation: open ? undefined : 'pm-breath 2.4s ease-in-out infinite' }} />
                            {!open && [[70, 12, 13, 0], [14, 34, 9, 1.1]].map(([x, y, s, t]) => <svg key={x} width={s} height={s} viewBox="0 0 10 10" style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, animation: `pm-glow 2.6s ${t}s ease-in-out infinite` }}><path d="M5 0Q5.4 4.6 10 5Q5.4 5.4 5 10Q4.6 5.4 0 5Q4.6 4.6 5 0Z" fill="#FFF8DC" /></svg>)}
                        </div>
                    ); })}
                    {/* 鳴き声のする草むら */}
                    {dests.cry && (
                        <div style={stand(PTS.cry, TS * 1.2, TS * 1.2)}>
                            {/* 光は丸のまま。前は入れ物ごと下を切っていて、光が四角い枠に切られて見えた(2026-12-16)。下を切るのは 草から のぞく影だけ */}
                            <div style={{ position: 'absolute', inset: '12% 12% 30%', borderRadius: '50%', background: 'radial-gradient(rgba(134,239,172,.55), rgba(134,239,172,0) 70%)', animation: 'pm-pulse 1.2s ease-in-out infinite' }} />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {dests.cry.img && <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(-40% -40% 22% -40%)' }}><img src={dests.cry.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: 'brightness(0) drop-shadow(0 0 6px rgba(134,239,172,.95))', animation: 'pm-peek 2.4s ease-in-out infinite' }} /></div>}
                        </div>
                    )}
                    {/* 伝説 */}
                    {dests.legend && (
                        <div style={stand(PTS.legend, TS * 2, TS * 2)}>
                            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(rgba(246,200,95,.75), transparent 65%)', animation: 'pm-pulse 1.6s ease-in-out infinite' }} />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {dests.legend.img && <img src={dests.legend.img} alt="" style={{ position: 'absolute', inset: 4, width: 'calc(100% - 8px)', height: 'calc(100% - 8px)', objectFit: 'contain', filter: 'drop-shadow(0 0 10px #F6C85F)', animation: 'pm-breath 3s ease-in-out infinite' }} />}
                        </div>
                    )}
                    {/* ことばの粒 */}
                    {gems.filter(g => !npcAt(g)).map(g => { const w = g.gold ? 44 : 33; return (
                        <div key={g.id} data-gem={g.gold ? 'gold' : ''} style={{ position: 'absolute', left: g.x * TS + TS / 2 - w / 2, top: g.y * TS + TS * .5 - w / 2, width: w, height: w, zIndex: z(g.y) - 1, pointerEvents: 'none' }}>
                            <span style={{ position: 'absolute', left: '12%', right: '12%', bottom: -5, height: 6, borderRadius: '50%', background: 'rgba(30,18,4,.42)', filter: 'blur(1px)' }} />
                            {g.gold && <span style={{ position: 'absolute', inset: -9, borderRadius: '50%', background: 'radial-gradient(rgba(255,226,130,.75), transparent 68%)' }} />}
                            <span style={{ position: 'absolute', inset: -7, borderRadius: '50%', background: 'radial-gradient(rgba(255,226,130,.5), transparent 66%)', animation: `pm-pulse 2.2s ease-in-out ${(g.x * 3 + g.y) % 5 * -.4}s infinite` }} />
                            <span style={{ position: 'absolute', inset: 0, animation: `pm-gem 1.8s ease-in-out ${(g.x + g.y) % 6 * -.3}s infinite` }}><Coin id={g.id} gold={g.gold} size={w} /></span>
                            {g.w && <b data-gem-word style={{ position: 'absolute', left: '50%', bottom: w + 3, translate: '-50% 0', padding: '1px 7px 2px', borderRadius: 7, background: 'linear-gradient(180deg, rgba(44,30,8,.94), rgba(14,10,4,.94))', border: `1px solid ${g.gold ? '#FFE28A' : 'rgba(246,200,95,.6)'}`, color: g.gold ? '#FFE28A' : '#FFF3CF', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 12.5, fontWeight: 700, letterSpacing: .3, whiteSpace: 'nowrap', boxShadow: '0 2px 6px rgba(0,0,0,.5)' }}>{g.w.w}</b>}
                        </div>); })}
                    {/* 拾った所: コインが くるくる回りながら跳ね上がり、小さな光が4つ残る */}
                    {bursts.map(b => (
                        <div key={b.k} data-gem-burst style={{ position: 'absolute', left: b.x * TS + TS / 2, top: b.y * TS + TS / 2, width: 0, height: 0, zIndex: 900, pointerEvents: 'none' }}>
                            <span style={{ position: 'absolute', left: -17, top: -17, animation: 'pm-coinup .55s both' }}><Coin id={b.id} gold={b.gold} size={34} fast /></span>
                            {(b.gold ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3]).map(i => { const an = (i + .5) / (b.gold ? 6 : 4) * Math.PI * 2, s = b.gold ? 15 : 11; return <svg key={i} width={s} height={s} viewBox="0 0 10 10" style={{ position: 'absolute', left: Math.cos(an) * TS * .62 - s / 2, top: Math.sin(an) * TS * .5 - TS * .3 - s / 2, animation: `pm-twk .4s ${.1 + i * .035}s ease-out both` }}><path d="M5 0Q5.4 4.6 10 5Q5.4 5.4 5 10Q4.6 5.4 0 5Q4.6 4.6 5 0Z" fill={i % 2 ? '#fff' : '#FFE28A'} /></svg>; })}
                        </div>
                    ))}
                    {/* 行き先の印 */}
                    {goal && <div style={{ position: 'absolute', left: goal.x * TS + TS * .2, top: goal.y * TS + TS * .32, width: TS * .6, height: TS * .4, borderRadius: '50%', border: '3px solid #FFF6C8', boxShadow: '0 0 10px #F6C85F', zIndex: 5, animation: 'pm-pulse .8s ease-in-out infinite', pointerEvents: 'none' }} />}
                    {/* 行き先の光: 足もとの輪と細い光の筋(12/9 四角い板に見えていた。着いたら消す) */}
                    {tp && target !== 'grass' && Math.abs(pos.x - tp.x) + Math.abs(pos.y - tp.y) > 1 && (
                        <div aria-hidden style={{ position: 'absolute', left: tp.x * TS + TS / 2, top: tp.y * TS + TS * .75, width: 0, height: 0, zIndex: 4, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', left: -TS * .22, bottom: 0, width: TS * .44, height: TS * 4.2, background: 'linear-gradient(0deg, rgba(255,246,200,.85), rgba(246,200,95,.35) 40%, transparent)', filter: 'blur(3px)', borderRadius: 99, animation: 'pm-ray 2.2s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: -TS * .05, bottom: 0, width: TS * .1, height: TS * 3.2, background: 'linear-gradient(0deg, #FFFFFF, rgba(255,246,200,0))', borderRadius: 99 }} />
                            <div style={{ position: 'absolute', left: -TS * .75, top: -TS * .28, width: TS * 1.5, height: TS * .56, borderRadius: '50%', border: '2px solid rgba(255,246,200,.95)', boxShadow: '0 0 10px #F6C85F, inset 0 0 8px #F6C85F', animation: 'pm-ring 1.6s ease-out infinite' }} />
                            <div style={{ position: 'absolute', left: -TS * .5, top: -TS * .18, width: TS, height: TS * .36, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,246,200,.75), transparent 70%)' }} />
                        </div>
                    )}
                    {/* 水の中を 魚の影が よぎる(2026-12-25)。水のマスが 横に3つ以上つづく所だけ */}
                    {fish.map((f, i) => <span key={`fi${i}`} data-fish aria-hidden style={{ position: 'absolute', left: f.x * TS, top: f.y * TS + TS * (.25 + (i % 3) * .18), width: TS * .62, height: TS * .2, zIndex: 1, pointerEvents: 'none', ['--d' as string]: `${(f.n - .62) * TS}px`, animation: `${f.rev ? 'pm-fishR' : 'pm-fish'} ${f.dur}s linear ${f.delay}s infinite`, opacity: 0 }}><i style={{ position: 'absolute', inset: 0, borderRadius: '60% 40% 40% 60% / 50%', background: 'rgba(6,30,44,.5)', filter: 'blur(1px)', animation: 'pm-fin .5s ease-in-out infinite' }} /><i style={{ position: 'absolute', left: '-22%', top: '10%', width: '30%', height: '80%', clipPath: 'polygon(0 0, 100% 50%, 0 100%)', background: 'rgba(6,30,44,.45)', filter: 'blur(1px)' }} /></span>)}
                    {/* 草むらを踏むと 足もとで葉が散る */}
                    {steps.map(st => <div key={st.k} aria-hidden style={{ position: 'absolute', left: st.x * TS + TS / 2, top: st.y * TS + TS * .8, width: 0, height: 0, zIndex: z(st.y) + 1, pointerEvents: 'none' }}>{[0, 1, 2, 3].map(i => <span key={i} style={{ position: 'absolute', width: 6, height: 3, borderRadius: '60% 40%', background: i % 2 ? '#8FD06B' : '#4E9A3D', ['--dx' as string]: `${(i - 1.5) * 9}px`, ['--dy' as string]: `${-8 - (i % 2) * 7}px`, animation: 'pm-leaf .55s ease-out forwards' }} />)}</div>)}
                    {/* 草むらの野生(足は草に隠れる。まだ封じていない子は影) */}
                    {roam.map(r => { const zr: Zone = Z[r.y]?.[r.x] || 'g', glow = ZONE_GLOW[zr]; return (
                        <div key={r.id} data-wild={r.k} data-dark={r.dark ? 1 : 0} data-zone={zr} data-mood={r.mood} data-see={r.see ? 1 : 0} style={{ ...stand(r, TS * 1.7, TS * 1.7), transition: r.see && r.mood === 'shy' ? 'left .32s ease-out, top .32s ease-out' : 'left .5s ease-in-out, top .5s ease-in-out', animation: 'pm-pop .35s ease-out' }}>
                            {/* こっちに気づいた印: 臆病な子は「!」で身を引き、息が切れたら「…」。好奇心の強い子は 音符の代わりに 小さな輪が はねる */}
                            {r.see && <div key={`see${r.mood}${(r.fled || 0) >= 3 ? 't' : ''}`} style={{ position: 'absolute', left: r.dark ? '68%' : '50%', top: -8, marginLeft: r.dark ? 0 : -8, minWidth: 16, height: 18, padding: '0 3px', zIndex: 4, borderRadius: 9, background: 'rgba(255,253,245,.95)', border: `1.5px solid ${r.mood === 'shy' ? '#BE123C' : '#047857'}`, color: r.mood === 'shy' ? '#BE123C' : '#047857', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 12, lineHeight: '15px', textAlign: 'center', animation: 'pm-notice .4s cubic-bezier(.2,1.6,.4,1)' }}>{r.mood === 'shy' ? ((r.fled || 0) >= 3 ? '…' : '!') : '\u266A'}</div>}
                            {/* 水辺: 足もとに広がる波紋 */}
                            {zr === 's' && [0, 1].map(i => <span key={`rp${i}`} style={{ position: 'absolute', left: '10%', right: '10%', bottom: '10%', height: '22%', zIndex: 2, borderRadius: '50%', border: '2px solid rgba(224,242,254,.85)', animation: `pm-ripple 1.6s ease-out ${i * .8}s infinite` }} />)}
                            {/* 岩場: 足もとの土ぼこり */}
                            {zr === 'r' && [0, 1, 2].map(i => <span key={`ds${i}`} style={{ position: 'absolute', left: `${18 + i * 26}%`, bottom: '6%', width: '24%', height: '18%', zIndex: 2, borderRadius: '50%', background: 'radial-gradient(rgba(214,196,160,.85), transparent 70%)', animation: `pm-dust 1.4s ease-out ${i * .35}s infinite` }} />)}
                            {/* 草むら: 足もとで揺れる草(ここに何かいる合図) */}
                            {zr === 'g' && <svg viewBox="0 0 60 30" preserveAspectRatio="none" style={{ position: 'absolute', left: '2%', width: '96%', bottom: '10%', height: '40%', zIndex: 2, overflow: 'visible', animation: 'pm-rustle .9s ease-in-out infinite', transformOrigin: '50% 100%' }}><defs><linearGradient id="pm-tuft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FBF57" /><stop offset=".55" stopColor="#2F7A34" /><stop offset="1" stopColor="#1D5A2A" stopOpacity="0" /></linearGradient></defs><path d={TUFT.join('')} fill="url(#pm-tuft)" /></svg>}
                            {r.dark && <div style={{ position: 'absolute', left: '50%', top: -6, marginLeft: -9, width: 18, height: 20, zIndex: 3, borderRadius: '50% 50% 50% 3px', background: 'rgba(11,9,7,.85)', border: `1.5px solid ${glow}`, color: glow, fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 13, lineHeight: '18px', textAlign: 'center', animation: 'pm-bob 1.4s ease-in-out infinite' }}>?</div>}
                            <div style={{ position: 'absolute', inset: 0, clipPath: zr === 'r' ? undefined : zr === 's' ? 'inset(0 0 30% 0)' : 'inset(0 0 22% 0)' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={r.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scaleX(${-r.face})`, filter: r.dark ? 'brightness(0) drop-shadow(0 0 1.5px rgba(255,246,200,.9)) drop-shadow(0 0 5px rgba(255,246,200,.45))' : 'drop-shadow(0 2px 2px rgba(0,0,0,.5))', animation: `pm-hop ${r.see ? (r.mood === 'bold' ? .55 : (r.fled || 0) >= 3 ? 2.2 : .8) : 1.3}s ease-in-out infinite` }} />
                            </div>
                        </div>
                    ); })}
                    {/* 相棒(1歩うしろをついてくる) */}
                    <div data-buddy style={{ ...stand(tail, TS * 1.35, TS * 1.35), ...inGrass(tail), transition: `left ${STEP}ms linear, top ${STEP}ms linear` }}>
                        {G[tail.y]?.[tail.x] !== 'g' && shadow}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={walker} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', transformOrigin: '50% 100%', transform: `scaleX(${-(pos.x !== tail.x ? Math.sign(pos.x - tail.x) : face)})`, animation: stepN % 2 ? `pm-stepA ${STEP}ms ease-out` : `pm-stepB ${STEP}ms ease-out`, filter: `${DUSK[land] || ""} drop-shadow(0 2px 2px rgba(0,0,0,.5))${onBuddy ? ' drop-shadow(0 0 6px #F6C85F)' : ''}` }} />
                    </div>
                    {onBuddy && <button data-buddy-mark onClick={e => { e.stopPropagation(); onBuddy(); }} aria-label={buddyLabel || tx('相棒', 'Buddy')} style={{ position: 'absolute', left: tail.x * TS + TS / 2 + TS * .62 * (pos.x > tail.x ? -1 : 1) /* 主人公のいない側 */, top: tail.y * TS + TS * .1, translate: '-50% -50%', zIndex: 410, width: 44, height: 44, padding: 0, border: 'none', background: 'none', cursor: 'pointer', display: 'grid', placeItems: 'center', transition: `left ${STEP}ms linear, top ${STEP}ms linear` }}><span style={{ width: 25, height: 25, borderRadius: pos.x > tail.x ? '50% 50% 4px 50%' : '50% 50% 50% 4px', background: 'linear-gradient(180deg, #FFE9A8, #F6C85F)', border: '1.5px solid #4A2C08', boxSizing: 'border-box', color: '#4A2C08', fontFamily: 'Georgia, serif', fontSize: 15, lineHeight: '21px', fontWeight: 900, boxShadow: '0 2px 5px rgba(0,0,0,.45)', animation: 'pm-bob .9s ease-in-out infinite' }}>!</span></button>}
                    {/* 主人公 */}
                    <div data-walker style={{ ...stand(pos, TS * 2.3, TS * 1.3), transition: `left ${STEP}ms linear, top ${STEP}ms linear` }}>
                        {!onGrass && shadow}
                        <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', animation: 'pm-breath 2.6s ease-in-out infinite', ...inGrass(pos) }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={heroSrc} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', transformOrigin: '50% 100%', transform: `scaleX(${face})`, animation: stepN % 2 ? `pm-stepA ${STEP}ms ease-out` : `pm-stepB ${STEP}ms ease-out`, filter: `${DUSK[land] || ''} drop-shadow(0 2px 2px rgba(0,0,0,.55))` }} />
                        </div>
                        {bang && <div key={`gb${burst}`} aria-hidden style={{ position: 'absolute', left: '50%', bottom: TS * .2, width: 0, height: 0, zIndex: 4 }}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, d = TS * (1.1 + (i % 3) * .35); return <span key={i} style={{ position: 'absolute', left: -5, top: -3, width: 10, height: 6, borderRadius: '60% 0', background: i % 3 ? '#4CAF50' : '#A3E36B', ['--dx' as string]: `${Math.cos(a) * d}px`, ['--dy' as string]: `${Math.sin(a) * d * .7 - TS * .6}px`, ['--r' as string]: `${i * 47}deg`, animation: 'pm-leaf .7s cubic-bezier(.15,.8,.3,1) both' } as React.CSSProperties} />; })}</div>}
                        {picked && <div key={picked.k} data-picked style={{ position: 'absolute', left: '50%', top: -26, translate: '-50% 0', zIndex: 5, whiteSpace: 'nowrap', fontFamily: '"Arial Black", Arial, sans-serif', fontWeight: 900, fontSize: (picked.gold ? 20 : 15) + Math.min(8, picked.chain), color: picked.gold ? '#FFD34E' : '#FFF3CF', textShadow: '0 1px 0 #4A2C08, 0 -1px 0 #4A2C08, 1px 0 0 #4A2C08, -1px 0 0 #4A2C08, 0 3px 3px rgba(0,0,0,.45)', animation: `pm-pick ${picked.w ? 1.5 : .9}s ease-out both` }}>{picked.w ? <span data-picked-word style={{ display: 'block', marginBottom: 2, padding: '3px 12px 4px', borderRadius: 10, background: 'linear-gradient(180deg, rgba(60,42,10,.96), rgba(14,10,4,.96))', border: '1.5px solid #FFE28A', boxShadow: '0 0 18px rgba(255,226,130,.7), 0 4px 10px rgba(0,0,0,.5)', textShadow: 'none', textAlign: 'center' }}><i style={{ display: 'block', fontStyle: 'normal', fontFamily: 'Georgia, serif', fontSize: 20, color: '#FFE9A0' }}>{picked.w.w}</i><i style={{ display: 'block', fontStyle: 'normal', fontFamily: 'inherit', fontSize: 12, fontWeight: 800, color: '#FFF8E2' }}>{picked.w.j}</i></span> : null}{picked.t}{picked.chain >= 2 ? <span style={{ fontSize: 11 + Math.min(7, picked.chain), marginLeft: 4, color: picked.chain >= 5 ? '#FFE28A' : '#fff' }}>{tx(`${picked.chain}連`, `${picked.chain} chain`)}</span> : null}</div>}
                        {bang && <div style={{ position: 'absolute', left: '50%', top: -30, marginLeft: -14, width: 28, height: 32, borderRadius: '50% 50% 50% 4px', background: '#FFF6C8', color: '#B91C1C', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, lineHeight: '32px', textAlign: 'center', boxShadow: '0 3px 8px rgba(0,0,0,.5)', animation: 'pm-bang .3s cubic-bezier(.2,1.6,.4,1) both' }}>!</div>}
                    </div>
                    {/* 人の名札 */}
                    {(npcs || []).map(n => { const p = SPOTS[n.at]; return <div key={`l${n.id}`} style={{ ...tag, left: fitX(p.x * TS + TS / 2, p.y * TS + TS + 3, n.label, 10.5), top: p.y * TS + TS + 3, background: n.red ? 'rgba(127,29,29,.92)' : 'rgba(11,9,7,.82)', border: `1px solid ${n.red ? '#FCA5A5' : 'rgba(246,200,95,.7)'}`, fontSize: 10.5 }}>{n.label}</div>; })}
                    {/* 目的地の札 */}
                    {/* 次の場所への道: 足もとの光と行き先の名前 */}
                    {onLink && links.filter(l => !l.hide).map(l => (
                        <div key={`lk${l.x},${l.y}`} data-link={l.to} style={{ position: 'absolute', left: l.x * TS + TS / 2, top: l.y * TS + TS / 2, width: 0, height: 0, zIndex: 420, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', left: -TS * .8, top: -TS * .45, width: TS * 1.6, height: TS * .9, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,246,200,.9), rgba(246,200,95,.35) 55%, transparent 72%)', animation: 'pm-pulse 1.4s ease-in-out infinite' }} />
                            {/* 札は絵の端からはみ出さない所に置く。ゆれは内側の箱で(外側の横ずらしを消さないように) */}
                            <div style={{ ...tag, position: 'absolute', left: Math.max(-l.x * TS - TS / 2 + 70, Math.min((W - l.x) * TS - TS / 2 - 70, 0)), top: l.y <= 1 ? TS * .7 : -TS * 1.25, padding: 0, boxShadow: 'none', opacity: Math.abs(pos.x - l.x) + Math.abs(pos.y - l.y) <= 4 || l.y * TS + (l.y <= 1 ? TS * .7 : -TS * 1.25) - camY < pt + 14 ? 0 : 1, transition: 'opacity .3s' /* 来たばかりの時に 主人公の顔へかぶせない */ }}><div style={{ padding: '3px 11px', borderRadius: 99, fontSize: 11.5, whiteSpace: 'nowrap', background: 'rgba(11,9,7,.86)', color: '#FFE9A8', border: '1.5px solid #F6C85F', boxShadow: '0 2px 6px rgba(0,0,0,.5)', animation: 'pm-bob 1.2s ease-in-out infinite' }}>{l.label}</div></div>
                        </div>
                    ))}
                    {/* ひかり虫 */}
                    {bugList.map(b => (
                        <div key={b.id} data-bug={b.tired ? 'tired' : 'run'} data-bug-at={`${b.x},${b.y}`} style={{ position: 'absolute', left: b.x * TS + TS / 2, top: b.y * TS + TS / 2, width: 0, height: 0, zIndex: z(b.y) + 1, pointerEvents: 'none', transition: 'left .14s linear, top .14s linear' }}>
                            <span style={{ position: 'absolute', left: -TS * .55, top: -TS * .55, width: TS * 1.1, height: TS * 1.1, borderRadius: '50%', background: `radial-gradient(${b.tired ? 'rgba(253,186,116,.75)' : 'rgba(217,249,157,.95)'}, transparent 68%)`, animation: 'pm-pulse .8s ease-in-out infinite' }} />
                            <span style={{ position: 'absolute', left: -5, top: b.tired ? -3 : -12, width: 10, height: 10, borderRadius: '50%', background: b.tired ? '#FDBA74' : '#ECFCCB', boxShadow: `0 0 10px 3px ${b.tired ? '#FB923C' : '#BEF264'}`, animation: b.tired ? 'none' : 'pm-bob .5s ease-in-out infinite', transition: 'top .2s' }} />
                            {!b.tired && [-1, 1].map(d => <span key={d} style={{ position: 'absolute', left: d < 0 ? -11 : 3, top: -15, width: 8, height: 5, borderRadius: '50%', background: 'rgba(255,255,255,.75)', animation: 'pm-pulse .18s linear infinite' }} />)}
                            {b.tired > 0 && <span style={{ position: 'absolute', left: -10, top: -24, width: 20, textAlign: 'center', fontSize: 11, fontWeight: 900, color: '#FED7AA', textShadow: '0 1px 2px #000' }}>…</span>}
                        </div>
                    ))}
                    {bugFx && <div key={bugFx.k} style={{ position: 'absolute', left: bugFx.x * TS + TS / 2, top: bugFx.y * TS + TS / 2, width: 0, height: 0, zIndex: 420, pointerEvents: 'none' }}>
                        {Array.from({ length: 10 }, (_, i) => <span key={i} style={{ position: 'absolute', left: -3, top: -3, width: 6, height: 6, borderRadius: '50%', background: '#ECFCCB', boxShadow: '0 0 8px #BEF264', transform: `rotate(${i * 36}deg) translateY(-${TS * 1.3}px)`, opacity: 0, animation: 'pm-bugfx .6s ease-out both' }} />)}
                    </div>}
                    {/* ぬし: 色違いの大きな姿で道をふさぐ */}
                    {lordAt && lord && (
                        <div data-lord={lord.k} style={{ ...stand(lordAt, TS * 2.5, TS * 2.5), zIndex: z(lordAt.y) + 1 }}>
                            <div style={{ position: 'absolute', left: '-12%', right: '-12%', bottom: -TS * .25, height: TS * 1.2, borderRadius: '50%', background: lord.mist ? 'radial-gradient(rgba(221,214,254,.85), transparent 68%)' : 'radial-gradient(rgba(246,200,95,.7), transparent 68%)', animation: 'pm-pulse 1.5s ease-in-out infinite' }} />
                            {lord.mist && [0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: `${-45 + i * 38}%`, bottom: `${-12 + i % 2 * 30}%`, width: '110%', height: '62%', zIndex: 1, borderRadius: '50%', background: 'radial-gradient(rgba(237,233,254,.6), transparent 66%)', animation: `pm-mist ${2.6 + i * .7}s ease-in-out ${i * .5}s infinite` }} />)}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={lord.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', filter: lord.mist ? 'brightness(.35) drop-shadow(0 0 10px #C4B5FD)' : lord.plain ? 'drop-shadow(0 0 8px #F87171) drop-shadow(0 4px 4px rgba(0,0,0,.6))' : 'hue-rotate(150deg) saturate(1.5) brightness(1.08) drop-shadow(0 0 8px #F6C85F) drop-shadow(0 4px 4px rgba(0,0,0,.6))', animation: 'pm-breath 2.2s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: '50%', top: -22, transform: 'translateX(-50%)', padding: '3px 10px', borderRadius: 99, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 900, color: '#FFF8E2', background: 'rgba(11,9,7,.86)', border: `1.5px solid ${lord.mist ? '#C4B5FD' : lord.plain ? '#F87171' : '#F6C85F'}`, boxShadow: '0 2px 6px rgba(0,0,0,.5)', zIndex: 2 }}><span style={{ color: lord.mist ? '#C4B5FD' : lord.plain ? '#FCA5A5' : '#F6C85F' }}>{lord.tag || 'ぬし'}</span> {lord.name}</div>
                        </div>
                    )}
                    {/* 読める物: 足もとの小さな光(札や祠は絵に描いてある) */}
                    {finds.filter(f => !((f.kind === 'pick' || f.kind === 'ore') && gone?.includes(f.id))).map(f => f.kind === 'npc' ? (
                        // 人: 立ち絵と名前。頼みごとが進むときは頭に印
                        <div key={f.id} data-find={f.id} data-npc={marks?.[f.id] || ''} style={{ ...stand(f, TS * 2.5, TS * 1.7), zIndex: z(f.y) }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={f.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', filter: `${DUSK[land] || ''} drop-shadow(0 3px 3px rgba(0,0,0,.55))`, animation: 'pm-breath 2.6s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: '50%', bottom: -15, transform: 'translateX(-50%)', padding: '1px 8px', borderRadius: 99, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 800, color: '#FFF8E2', background: 'rgba(11,9,7,.85)', border: '1px solid rgba(246,200,95,.5)' }}>{f.name}</div>
                            {marks?.[f.id] && <div style={{ position: 'absolute', left: '50%', top: -24, marginLeft: -11, width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '1.5px solid #FFFDF2', color: '#2A1F08', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 14, lineHeight: '20px', textAlign: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.5)', animation: 'pm-bob 1s ease-in-out infinite' }}>{marks[f.id]}</div>}
                        </div>
                    ) : f.kind === 'spell' ? (() => {
                        // ことだまの物: 直す前は 金の輪が脈を打つ。直した後は絵が変わり、きょうの石があれば光る
                        const sid = f.id.slice(3), done = !!fixed?.includes(sid), gift = !!marks?.[f.id];
                        return (
                            <div key={f.id} data-find={f.id} data-spell={done ? 'fixed' : 'broken'} style={{ ...stand(f, TS * (land === 507 ? 2.2 : 2.8), TS * (land === 507 ? 2.2 : 2.8)), zIndex: z(f.y) }}>
                                {!done && <div style={{ position: 'absolute', left: '50%', bottom: -4, width: TS * 3.2, height: TS * 1.3, marginLeft: -TS * 1.6, borderRadius: '50%', border: '2px solid rgba(246,200,95,.9)', boxShadow: '0 0 14px rgba(246,200,95,.7)', animation: 'pm-pulse 1.6s ease-in-out infinite' }} />}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={spellImg(sid, done)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', filter: done ? 'drop-shadow(0 3px 3px rgba(0,0,0,.5))' : 'drop-shadow(0 3px 3px rgba(0,0,0,.5)) saturate(.75)' }} />
                                <div style={{ position: 'absolute', left: '50%', bottom: -15, transform: 'translateX(-50%)', padding: '1px 8px', borderRadius: 99, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 800, color: done ? '#FFF8E2' : '#FFE9A8', background: 'rgba(11,9,7,.85)', border: '1px solid rgba(246,200,95,.7)', zIndex: 2 }}>{done ? spellOf(sid)?.after : f.name}</div>
                                {(gift || !done) && <div style={{ position: 'absolute', left: '50%', top: -22, marginLeft: -11, width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '1.5px solid #FFFDF2', color: '#2A1F08', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 13, lineHeight: '20px', textAlign: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.5)', animation: 'pm-bob 1.4s ease-in-out infinite' }}>{done ? '+' : 'A'}</div>}
                            </div>
                        );
                    })() : f.kind === 'fish' ? (
                        // 釣り場: 水の上のウキと波紋、足もとに札
                        <div key={f.id} data-find={f.id} data-fishspot style={{ position: 'absolute', left: f.x * TS + TS / 2, top: f.y * TS + TS / 2, width: 0, height: 0, zIndex: 410, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', left: (f.dx ?? 1) * TS * 1.15 - TS * .5, top: (f.dy || 0) * TS * 1.15 - TS * .25, width: TS, height: TS * .5, borderRadius: '50%', border: '2px solid rgba(255,255,255,.7)', animation: 'pm-pulse 1.6s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: (f.dx ?? 1) * TS * 1.15 - 4, top: (f.dy || 0) * TS * 1.15 - 14, width: 8, height: 16, borderRadius: 4, background: 'linear-gradient(180deg, #EF4444 50%, #fff 50%)', border: '1px solid #fff', animation: 'pm-bob 1.4s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: Math.max(34 - (f.x + .5) * TS, Math.min((W - f.x - .5) * TS - 34, (f.dx ?? 1) * TS * 1.15)), top: (f.dy || 0) * TS * 1.15 + TS * .42, transform: 'translateX(-50%)', padding: '1px 8px', borderRadius: 99, whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 800, color: '#E0F2FE', background: 'rgba(8,30,50,.88)', border: '1px solid #7DD3FC' }}>釣り場</div>
                        </div>
                    ) : f.kind === 'ore' ? (
                        // 光る岩: 紫の光が脈を打つ
                        <div key={f.id} data-find={f.id} data-ore style={{ position: 'absolute', left: f.x * TS + TS / 2, top: f.y * TS + TS / 2, width: 0, height: 0, zIndex: 6, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', left: -TS * .7, top: -TS * .7, width: TS * 1.4, height: TS * 1.4, borderRadius: '50%', background: 'radial-gradient(rgba(167,139,250,.95), rgba(99,102,241,.4) 45%, transparent 70%)', animation: 'pm-pulse 1.1s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: -6, top: -9, width: 12, height: 18, background: 'linear-gradient(160deg, #EDE9FE, #818CF8 55%, #4338CA)', clipPath: 'polygon(50% 0, 100% 35%, 80% 100%, 20% 100%, 0 35%)', filter: 'drop-shadow(0 0 4px #C4B5FD)' }} />
                        </div>
                    ) : f.kind === 'pick' && f.t === 'つきみ草' ? (
                        // 拾い物: 白く光る花
                        <div key={f.id} data-find={f.id} data-pick style={{ position: 'absolute', left: f.x * TS + TS * .5 - 9, top: f.y * TS + TS * .5 - 9, width: 18, height: 18, zIndex: z(f.y) - 1, pointerEvents: 'none', animation: 'pm-gem 1.6s ease-in-out infinite' }}>
                            {[0, 72, 144, 216, 288].map(a => <span key={a} style={{ position: 'absolute', left: 6, top: 0, width: 6, height: 10, borderRadius: '50%', background: '#F0F9FF', transformOrigin: '50% 9px', transform: `rotate(${a}deg)`, boxShadow: '0 0 8px 2px rgba(186,230,253,.9)' }} />)}
                            <span style={{ position: 'absolute', left: 6, top: 6, width: 6, height: 6, borderRadius: '50%', background: '#FDE047' }} />
                        </div>
                    ) : f.kind === 'pick' ? (
                        // 拾い物: 光るきのこ(かさと柄)
                        <div key={f.id} data-find={f.id} data-pick style={{ position: 'absolute', left: f.x * TS + TS * .5 - 9, top: f.y * TS + TS * .5 - 12, width: 18, height: 20, zIndex: z(f.y) - 1, pointerEvents: 'none', animation: 'pm-gem 1.6s ease-in-out infinite' }}>
                            <div style={{ position: 'absolute', left: 6, top: 8, width: 6, height: 11, borderRadius: 3, background: '#E6FFFA' }} />
                            <div style={{ position: 'absolute', left: 0, top: 0, width: 18, height: 11, borderRadius: '9px 9px 3px 3px', background: 'linear-gradient(180deg, #A7F3D0, #2DD4BF)', boxShadow: '0 0 12px 3px rgba(94,234,212,.9)' }} />
                        </div>
                    ) : f.kind === 'rune' ? (
                        // 言葉の水晶: 英語の札。灯ると金色
                        <div key={f.id} data-find={f.id} data-rune={lit?.includes(f.id) ? 'lit' : ''} style={{ position: 'absolute', left: f.x * TS + TS / 2, top: f.y * TS, width: 0, height: 0, zIndex: 410, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', left: -TS * .6, top: TS * .1, width: TS * 1.2, height: TS * .8, borderRadius: '50%', background: `radial-gradient(ellipse, ${lit?.includes(f.id) ? 'rgba(246,200,95,.95)' : 'rgba(125,211,252,.75)'}, transparent 70%)`, animation: 'pm-pulse 1.4s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: 0, top: -TS * .75, transform: 'translateX(-50%)', padding: '3px 10px', borderRadius: 8, whiteSpace: 'nowrap', fontFamily: 'Georgia, serif', fontSize: 14, fontWeight: 900, color: lit?.includes(f.id) ? '#2A1F08' : '#E0F2FE', background: lit?.includes(f.id) ? 'linear-gradient(180deg, #FFF6C8, #F6C85F)' : 'rgba(8,20,40,.88)', border: `1.5px solid ${lit?.includes(f.id) ? '#FFFDF2' : '#7DD3FC'}`, boxShadow: '0 2px 6px rgba(0,0,0,.6)' }}>{words?.[f.id] || f.w}</div>
                        </div>
                    ) : <div key={f.id} data-find={f.id} style={{ position: 'absolute', left: f.x * TS + TS * .5 - 5, top: f.y * TS + TS * .5 - 5, width: 10, height: 10, borderRadius: '50%', background: '#FFFDF2', boxShadow: '0 0 12px 4px rgba(255,246,200,.9)', zIndex: 6, pointerEvents: 'none', animation: 'pm-pulse 1.3s ease-in-out infinite' }} />)}
                    {signs.map(s => (
                        <div key={s.at} data-dest={s.at} style={{ ...tag, visibility: Math.max(6, s.p.y * TS - TS * (s.at === 'gym' || s.at === 'house' ? 3.2 : s.at === 'legend' ? 1.6 : s.at === 'town' ? 1.3 : 1)) - camY < pt - 4 ? 'hidden' : 'visible',   /* 上の帯の裏から はみ出す札は出さない */ left: fitX(s.p.x * TS + TS / 2, s.p.y * TS, s.d.label + (s.d.sub ? ' ' + s.d.sub : ''), 11.5), top: Math.max(6, s.p.y * TS + (s.at === 'gym' ? -3.2 * TS : s.at === 'house' ? -3.2 * TS : s.at === 'legend' ? -1.6 * TS : s.at === 'town' ? -1.3 * TS : -TS)), padding: '3px 10px', fontSize: 11.5, background: s.d.locked ? 'rgba(11,9,7,.72)' : s.at === 'legend' ? 'linear-gradient(180deg, #F6C85F, #B8941E)' : 'linear-gradient(180deg, rgba(40,28,10,.95), rgba(11,9,7,.92))', color: s.d.locked ? 'rgba(255,246,200,.6)' : s.at === 'legend' ? '#2A1F08' : '#FFF8E2', border: `1.5px solid ${s.d.locked ? 'rgba(255,246,200,.3)' : s.at === 'cry' ? '#86EFAC' : '#F6C85F'}` }}>
                            {s.d.label}{s.d.sub && <span style={{ fontWeight: 700, opacity: .75, marginLeft: 5 }}>{s.d.sub}</span>}
                        </div>
                    ))}
                </div>
                {bang && <div key={`fl${burst}`} aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 540, pointerEvents: 'none', background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,.85), rgba(255,246,200,.35) 45%, transparent 75%)', animation: 'pm-flash .55s ease-out both' }} />}
                {/* 雲の影・ふちの暗さ */}
                <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 500, overflow: 'hidden' }}>
                    {[0, 1].map(i => <div key={i} style={{ position: 'absolute', left: '-70%', top: `${6 + i * 44}%`, width: '80%', height: '40%', borderRadius: '50%', background: 'radial-gradient(rgba(10,30,20,.22), transparent 68%)', filter: 'blur(12px)', animation: `pm-cloud ${52 + i * 19}s linear ${-i * 23}s infinite` }} />)}
                    <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 54px rgba(0,0,0,.45), inset 0 -34px 44px -20px rgba(0,0,0,.3)', borderRadius: 16 }} />
                </div>
                {/* 野原の空気: 時刻の色・木もれ日・雲の影・粒・手前の枝葉(絵の上、札の下) */}
                {ready && <Atmos vw={vw} vh={VH} camX={camX} camY={camY} top={pt} bottom={pb} inside={/50[34]\.webp/.test(ART)} />}
                {/* 土地の名前 */}
                {title && <div data-area style={{ position: 'absolute', left: 10, top: 10, zIndex: 520, pointerEvents: 'none', padding: '5px 14px 5px 12px', borderRadius: 10, background: 'linear-gradient(180deg, rgba(40,28,10,.94), rgba(11,9,7,.9))', border: '1.5px solid #F6C85F', boxShadow: '0 4px 12px rgba(0,0,0,.5)', color: '#FFF8E2', fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', fontWeight: 900, fontSize: 14, letterSpacing: 2 }}>{title}</div>}
                {/* 小さな地図(同じ絵を縮めて出す) */}
                <div aria-hidden style={{ display: calm ? 'none' : undefined, position: 'absolute', right: fill && vw >= 900 ? 16 : 8, bottom: fill && vw >= 900 ? 16 : pb + 8, width: W * mm, height: H * mm, borderRadius: 7, overflow: 'hidden', border: '1.5px solid #F6C85F', boxShadow: '0 4px 12px rgba(0,0,0,.55)', zIndex: 520, pointerEvents: 'none', backgroundImage: `url(${ART})`, backgroundSize: '100% 100%' }}>
                    {tp && <span style={{ position: 'absolute', left: tp.x * mm - 3, top: tp.y * mm - 3, width: 9, height: 9, borderRadius: '50%', border: '2px solid #FFF6C8', boxShadow: '0 0 6px #F6C85F', animation: 'pm-pulse 1.2s ease-in-out infinite' }} />}
                    {roam.map(r => <span key={r.id} style={{ position: 'absolute', left: r.x * mm, top: r.y * mm, width: 3, height: 3, borderRadius: '50%', background: '#FDE68A' }} />)}
                    {(npcs || []).map(n => <span key={n.id} style={{ position: 'absolute', left: SPOTS[n.at].x * mm - 1, top: SPOTS[n.at].y * mm - 1, width: 5, height: 5, background: n.red ? '#F87171' : '#93C5FD', border: '1px solid #0B0907' }} />)}
                    <span style={{ position: 'absolute', left: pos.x * mm - 2, top: pos.y * mm - 2, width: 7, height: 7, borderRadius: '50%', background: '#EF4444', border: '1.5px solid #fff', transition: `left ${STEP}ms linear, top ${STEP}ms linear` }} />
                </div>
                {tp && off && !(target === 'grass' && onGrass) && (() => {
                    const cx2 = Math.max(30, Math.min(vw - 30, tsx)), cy2 = Math.max(pt + 34, Math.min(VH - pb - 34, tsy));
                    const ang = Math.atan2(tsy - (pt + (VH - pt - pb) / 2), tsx - vw / 2) * 180 / Math.PI + 90;
                    return (
                        <div data-arrow style={{ position: 'absolute', left: cx2, top: cy2, transform: 'translate(-50%, -50%)', zIndex: 530, pointerEvents: 'none', textAlign: 'center' }}>
                            <div style={{ width: 40, height: 40, margin: '0 auto', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF6C8, #F6C85F 55%, #8A6A1C)', border: '2px solid #3A2A10', boxShadow: '0 0 16px rgba(246,200,95,.9), 0 4px 10px rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pm-pulse 1s ease-in-out infinite' }}>
                                <svg width={20} height={20} viewBox="0 0 20 20" style={{ transform: `rotate(${ang}deg)` }}><path d="M10 2 L18 16 L10 12 L2 16 Z" fill="#2A1F08" /></svg>
                            </div>
                            {targetLabel && !fill && <div style={{ marginTop: 3, padding: '1px 8px', borderRadius: 99, background: 'rgba(11,9,7,.86)', color: '#FFF6C8', fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap' }}>{targetLabel}</div>}
                        </div>
                    );
                })()}
                {/* 目的地へ歩く: 地図の下端に重ねる(2026-12-09 地図の下に積むと地図が画面の4割しかなかった) */}
                {tp && !(target === 'grass' && onGrass) && <button data-goto onClick={() => go(tp)} style={{ position: 'absolute', ...(fill && vw >= 760 ? { left: '50%', width: 480, marginLeft: -240 } : { left: 10, right: mmW + 20 }), bottom: pb + 10, zIndex: 420, minWidth: 0, minHeight: 50, border: '2px solid #F6C85F', borderRadius: 14, background: 'linear-gradient(180deg, rgba(120,90,20,.92), rgba(20,14,4,.95))', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', padding: '6px 8px', lineHeight: 1.35, boxShadow: '0 6px 14px rgba(0,0,0,.45)' }}><span style={{ display: 'block', fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{tx('目的地へ行く', 'Go to destination')}</span><span style={{ display: 'block', fontSize: 13.5, fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{targetLabel}</span></button>}
                {/* 草むらに入ったあと 何をすればいいか分からず 立ちつくす(2026-12-23 通し検査)。いちばん近い影へ 歩いて勝負 */}
                {target === 'grass' && onGrass && roam.length > 0 && <button data-goto data-goto-wild onClick={() => { const w = [...roam].sort((a, z) => Math.abs(a.x - pos.x) + Math.abs(a.y - pos.y) - Math.abs(z.x - pos.x) - Math.abs(z.y - pos.y))[0]; go({ x: w.x, y: w.y }); window.setTimeout(() => { if (roamRef.current.some(r => r.id === w.id)) hit(w); }, 1100); }} style={{ position: 'absolute', ...(fill && vw >= 760 ? { left: '50%', width: 480, marginLeft: -240 } : { left: 10, right: mmW + 20 }), bottom: pb + 10, zIndex: 420, minWidth: 0, minHeight: 50, border: '2px solid #F6C85F', borderRadius: 14, background: 'linear-gradient(180deg, rgba(120,90,20,.92), rgba(20,14,4,.95))', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', padding: '6px 8px', lineHeight: 1.35, boxShadow: '0 6px 14px rgba(0,0,0,.45)' }}><span style={{ display: 'block', fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{tx('野生と勝負', 'Battle a wild one')}</span><span style={{ display: 'block', fontSize: 13.5, fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx('「?」の影へ歩く', 'Walk to the "?" shadow')}</span></button>}
                {guide && <div data-guide key={guide.t} style={{ position: 'absolute', ...(fill && vw >= 760 ? { left: '50%', width: 480, marginLeft: -240 } : { left: 10, right: 10 }), bottom: pb + ((tp && !(target === 'grass' && onGrass)) || (target === 'grass' && onGrass && roam.length > 0) ? 74 : 12), padding: '10px 14px 11px', borderRadius: 14, background: 'linear-gradient(180deg, rgba(28,20,8,.95), rgba(9,7,5,.95))', border: '1.5px solid rgba(246,200,95,.75)', boxShadow: '0 8px 20px rgba(0,0,0,.5)', color: '#FFF8E2', pointerEvents: 'none', zIndex: 520, animation: 'pm-guide .45s cubic-bezier(.2,1.3,.4,1) both' }}>
                    {guide.n && <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{guide.n}</div>}
                    <div style={{ marginTop: 2, fontSize: 17, fontWeight: 900, lineHeight: 1.4, fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif' }}>{zoneHere && target === 'grass' && roam.some(r => r.dark) ? '「?」の影に 近づこう' : guide.t}</div>
                    {guide.b && <div style={{ marginTop: 3, fontSize: 12.5, fontWeight: 700, lineHeight: 1.6, opacity: .9 }}>{zoneHere && target === 'grass' && roam.some(r => r.dark) ? '影に触れると勝負。英語を当てると 名前が戻り、仲間になる。' : guide.b}</div>}
                </div>}
                {hintNow && !guide && <div data-hint style={{ position: 'absolute', ...(fill && vw >= 760 ? { left: '50%', width: 480, marginLeft: -240 } : { left: 10, right: mmW + 20 }), bottom: pb + ((tp && !(target === 'grass' && onGrass)) || (target === 'grass' && onGrass && roam.length > 0) ? 68 : 10) /* 草むらの中でも「野生と勝負」のボタンが出る。字を その上に重ねない(2026-12-25) */, padding: '6px 10px', borderRadius: 10, background: 'rgba(11,9,7,.8)', border: '1px solid rgba(246,200,95,.4)', color: '#FFF8E2', fontSize: 12, fontWeight: 700, lineHeight: 1.5, pointerEvents: 'none', zIndex: 520 }}>{hintNow}</div>}
            </div>
        </div>
    );
}

/** 暗い場所では 人と相棒も その場の光の色に沈める(洞窟や夜でも 昼の明るさのまま浮いていた) */
const DUSK: Record<number, string> = { 502: 'brightness(.88) saturate(.9)', 503: 'brightness(.8) saturate(.82) hue-rotate(-6deg)', 504: 'brightness(.92) sepia(.16)', 505: 'sepia(.1)', 506: 'brightness(.84) saturate(.85) hue-rotate(-8deg)' };
const tag: React.CSSProperties = { position: 'absolute', transform: 'translateX(-50%)', zIndex: 390, pointerEvents: 'none', whiteSpace: 'nowrap', padding: '1px 7px', borderRadius: 99, color: '#FFF8E2', fontWeight: 900, boxShadow: '0 2px 6px rgba(0,0,0,.5)' };

const CSS = `
@keyframes pm-bugfx { 0% { opacity: 1; margin-top: 0; } 100% { opacity: 0; margin-top: -10px; } }
@keyframes pm-hop { 0%,100% { translate: 0 0; } 50% { translate: 0 -3px; } }
@keyframes pm-gem { 0%,100% { translate: 0 0; filter: brightness(1); } 50% { translate: 0 -4px; filter: brightness(1.15); } }
@keyframes cn-spin { 0%,100% { transform: scaleX(1); } 50% { transform: scaleX(.12); } }
@keyframes cn-turn { 0%, 72% { transform: scaleX(1); } 79% { transform: scaleX(.05); } 86% { transform: scaleX(1); } 93% { transform: scaleX(.05); } 100% { transform: scaleX(1); } }
@keyframes cn-tilt { 0%,100% { transform: perspective(120px) rotateY(-24deg); } 50% { transform: perspective(120px) rotateY(24deg); } }
@keyframes cn-shine { 0%,55% { transform: translateX(-130%) skewX(-18deg); } 85%,100% { transform: translateX(330%) skewX(-18deg); } }
@keyframes pm-glow { 0%,55%,100% { opacity: 0; scale: .3; rotate: -20deg; } 72% { opacity: 1; scale: 1.1; rotate: 0deg; } 86% { opacity: 0; scale: .5; } }
@keyframes pm-coinup { 0% { translate: 0 0; opacity: 1; animation-timing-function: cubic-bezier(.1,.7,.4,1); } 60% { translate: 0 -44px; opacity: 1; } 100% { translate: 0 -36px; opacity: 0; scale: .6; } }
@keyframes pm-twk { 0% { opacity: 0; scale: .2; rotate: -30deg; } 40% { opacity: 1; scale: 1; rotate: 0deg; } 100% { opacity: 0; scale: .3; } }
@keyframes pm-pick { 0% { opacity: 0; translate: -50% 10px; scale: .5; } 14% { opacity: 1; translate: -50% -4px; scale: 1.25; } 28% { scale: 1; } 80% { opacity: 1; translate: -50% -14px; } 100% { opacity: 0; translate: -50% -30px; } }
@keyframes pm-pop { from { opacity: 0; scale: .5; } to { opacity: 1; scale: 1; } }
@keyframes pm-breath { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(1.018); } }
@keyframes pm-glint { 0%,100% { opacity: 0; transform: translateX(-4px) scaleX(.5); } 50% { opacity: .9; transform: none; } }
@keyframes pm-mist { 0%,100% { opacity: .45; transform: scale(.9); } 50% { opacity: .85; transform: scale(1.1); } }
@keyframes pm-mote { 0%,100% { opacity: 0; transform: translate(0, 0); } 30% { opacity: .9; } 60% { opacity: .5; transform: translate(14px, -26px); } }
@keyframes pm-cloud { from { transform: translateX(0); } to { transform: translateX(260%); } }
@keyframes pm-stepA { 0% { translate: 0 0; rotate: 0deg; } 45% { translate: 0 -5px; rotate: 2.6deg; scale: .985 1.02; } 85% { translate: 0 0; rotate: .6deg; scale: 1.02 .975; } 100% { translate: 0 0; rotate: 0deg; } }
@keyframes pm-stepB { 0% { translate: 0 0; rotate: 0deg; } 45% { translate: 0 -5px; rotate: -2.6deg; scale: .985 1.02; } 85% { translate: 0 0; rotate: -.6deg; scale: 1.02 .975; } 100% { translate: 0 0; rotate: 0deg; } }
@keyframes pm-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(7px); } }
@keyframes pm-ray { 0%,100% { opacity: .55; transform: scaleY(.92); transform-origin: 50% 100%; } 50% { opacity: 1; transform: scaleY(1.05); transform-origin: 50% 100%; } }
@keyframes pm-ring { from { opacity: 1; scale: .6; } to { opacity: 0; scale: 1.5; } }
@keyframes pm-pulse { 0%,100% { opacity: .65; transform: scale(.94); } 50% { opacity: 1; transform: scale(1.04); } }
@keyframes pm-bang { from { opacity: 0; transform: translateY(8px) scale(.3); } to { opacity: 1; transform: none; } }
@keyframes pm-rustle { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
@keyframes pm-leaf { from { opacity: 1; transform: translate(0, 0) rotate(0); } to { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)); } }
@keyframes pm-flash { 0% { opacity: 0; } 25% { opacity: 1; } 100% { opacity: 0; } }
@keyframes pm-ripple { from { opacity: .95; transform: scale(.4); } to { opacity: 0; transform: scale(1.5); } }
@keyframes pm-dust { 0% { opacity: 0; transform: translateY(0) scale(.5); } 30% { opacity: .9; } 100% { opacity: 0; transform: translateY(-10px) scale(1.4); } }
@keyframes pm-notice { from { opacity: 0; transform: translateY(6px) scale(.3); } to { opacity: 1; transform: none; } }
@keyframes pm-guide { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes pm-fish { 0% { transform: translateX(0); opacity: 0; } 12%, 86% { opacity: 1; } 100% { transform: translateX(var(--d)); opacity: 0; } }
@keyframes pm-fishR { 0% { transform: translateX(var(--d)) scaleX(-1); opacity: 0; } 12%, 86% { opacity: 1; } 100% { transform: translateX(0) scaleX(-1); opacity: 0; } }
@keyframes pm-fin { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(.72); } }
@keyframes pm-peek { 0%,60%,100% { transform: translateY(10px); opacity: 0; } 70%,90% { transform: translateY(0); opacity: 1; } }
`;

/** 場所の名前と、その土地の中の場所の一覧(番号の百の位が土地) */
/** その場所のぬしの番号 */
/** ことだまの物の置き場: 通り道をふさがない、まわり8マスが空いた1マス。入口から遠い所を選ぶ(遠くに見えて 行きたくなる)。MAPS の finds に足す */
for (const sp of SPELLS) {
    const m = MAPS[sp.area]; if (!m) continue;
    if (sp.at) { m.finds = [...(m.finds || []), { x: sp.at.x, y: sp.at.y, id: `kd_${sp.id}`, t: sp.before, kind: 'spell', name: sp.before }]; continue; }
    const starts = [m.PTS.start, ...Object.values(MAPS).flatMap(o => (o.links || []).filter(l => l.to === sp.area).map(l => l.at))];
    const goals = [...(m.links || []), ...m.BOXES, ...(m.finds || []), ...(m.lord ? [m.lord] : []), ...starts, ...Object.values(m.PTS), ...Object.values(m.SPOTS)].filter(q => q && walkable(m.G[q.y]?.[q.x])), used = new Set(goals.map(q => `${q.x},${q.y}`));
    const near = (x: number, y: number) => goals.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) <= 4);
    const open = (x: number, y: number, bx: number, by: number) => !(x === bx && y === by) && walkable(m.G[y]?.[x]);
    const safe = (bx: number, by: number) => starts.every(st => {
        const ok = new Set([`${st.x},${st.y}`]), q = [st];
        while (q.length) { const c = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c.x + dx, y = c.y + dy, k = `${x},${y}`; if (!ok.has(k) && open(x, y, bx, by)) { ok.add(k); q.push({ x, y }); } } }
        return goals.every(g => ok.has(`${g.x},${g.y}`));
    });
    const wide = (x: number, y: number) => [-1, 0, 1].every(dy => [-1, 0, 1].every(dx => walkable(m.G[y + dy]?.[x + dx])));
    const cand: { x: number; y: number; d: number }[] = [];
    for (let y = 3; y < m.G.length - 3; y++) for (let x = 3; x < m.G[y].length - 3; x++) if (m.G[y][x] === '.' && !used.has(`${x},${y}`) && !near(x, y) && wide(x, y)) cand.push({ x, y, d: Math.abs(x - m.PTS.start.x) + Math.abs(y - m.PTS.start.y) });
    cand.sort((a, b) => b.d - a.d);
    const hit = cand.find(c => safe(c.x, c.y));
    if (hit) m.finds = [...(m.finds || []), { x: hit.x, y: hit.y, id: `kd_${sp.id}`, t: sp.before, kind: 'spell', name: sp.before }];
}
export const lordOf = (id: number) => MAPS[id]?.lord?.k || '';
/** 場所の絵 */
export const artOf = (id: number) => MAPS[id]?.art || '';
/** となりの場所の絵(先に読んでおく) */
export const nextArts = (id: number) => (MAPS[id]?.links || []).map(l => artOf(l.to)).filter(Boolean);
export const areaName = (id: number) => MAPS[id]?.name || '';
export const areasOf = (land: number) => Object.keys(MAPS).map(Number).filter(k => Math.floor(k / 100) * 100 === land).sort((a, b) => a - b);
/** 検査用: 入口から、道・箱・読める物の全部に歩いて行けるか */
export const mapCheck = () => Object.entries(MAPS).flatMap(([id, m]) => {
    const starts = [m.PTS.start, ...Object.values(MAPS).flatMap(o => (o.links || []).filter(l => l.to === Number(id)).map(l => l.at))], bad: string[] = [];
    for (const st of starts) {
        if (!walkable(m.G[st.y]?.[st.x])) { bad.push(`${id}: 出る所 ${st.x},${st.y} が歩けない`); continue; }
        const ok = new Set([`${st.x},${st.y}`]), q = [st];
        while (q.length) { const c = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c.x + dx, y = c.y + dy, k = `${x},${y}`; if (!ok.has(k) && walkable(m.G[y]?.[x])) { ok.add(k); q.push({ x, y }); } } }
        for (const [n, p] of [...(m.links || []).map(l => ['道', l] as const), ...m.BOXES.map(b => ['箱', b] as const), ...(m.finds || []).map(f => ['読める物', f] as const)]) if (!ok.has(`${p.x},${p.y}`)) bad.push(`${id}: ${st.x},${st.y} から ${n} ${p.x},${p.y} に行けない`);
        if ((m.links || []).some(l => l.x === st.x && l.y === st.y)) bad.push(`${id}: 出る所 ${st.x},${st.y} が道の上`);
    }
    return bad;
});
/** おたずね者の立つ所: 道の上で、そこをふさいでも どの道・箱・読める物にも行ける所。ぬしがいた所に いちばん近い1つ */
const spotMemo: Record<number, { x: number; y: number } | null> = {};
export const bountySpot = (id: number) => {
    if (id in spotMemo) return spotMemo[id];
    const m = MAPS[id]; if (!m) return (spotMemo[id] = null);
    const starts = [m.PTS.start, ...Object.values(MAPS).flatMap(o => (o.links || []).filter(l => l.to === id).map(l => l.at))];
    const goals = [...(m.links || []), ...m.BOXES, ...(m.finds || []), ...starts], used = new Set(goals.map(p => `${p.x},${p.y}`));
    const near = (x: number, y: number) => goals.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) <= 1);
    const open = (x: number, y: number, bx: number, by: number) => !(x === bx && y === by) && walkable(m.G[y]?.[x]);
    const safe = (bx: number, by: number) => starts.every(st => {
        const ok = new Set([`${st.x},${st.y}`]), q = [st];
        while (q.length) { const c = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c.x + dx, y = c.y + dy, k = `${x},${y}`; if (!ok.has(k) && open(x, y, bx, by)) { ok.add(k); q.push({ x, y }); } } }
        return goals.every(p => ok.has(`${p.x},${p.y}`));
    });
    const from = m.lord || m.PTS.start, cand: { x: number; y: number; d: number }[] = [];
    for (let y = 2; y < m.G.length - 2; y++) for (let x = 2; x < m.G[y].length - 2; x++) if (m.G[y][x] === '.' && !used.has(`${x},${y}`) && !near(x, y)) cand.push({ x, y, d: Math.abs(x - from.x) + Math.abs(y - from.y) });
    cand.sort((a, b) => a.d - b.d);
    const wide = (x: number, y: number) => [-1, 0, 1].every(dy => [-1, 0, 1].every(dx => walkable(m.G[y + dy]?.[x + dx])));   // まわり8マスが空いている = わきを通れる
    const far = id < 1000 && id % 100 === 0 ? 6 : 2;   // 土地の入口では、出発点の真ん前をふさがない(霧の主)
    const hit = cand.find(p => p.d >= far && wide(p.x, p.y) && safe(p.x, p.y)) || cand.find(p => p.d >= 2 && safe(p.x, p.y));
    return (spotMemo[id] = hit ? { x: hit.x, y: hit.y } : null);
};
/** その場所の読める物・拾い物・水晶 */
export const MAP_FINDS = (id: number): Find[] => MAPS[id]?.finds || [];
export const gridOf = (id: number): string[][] => MAPS[id]?.G || [];
/** その場所に 外から入ったときに立つマス(行き先の板から飛ぶときに使う) */
export const entryOf = (id: number): { x: number; y: number } => Object.values(MAPS).flatMap(m => m.links || []).find(l => l.to === id)?.at || MAPS[id]?.PTS.start || { x: 11, y: 33 };
