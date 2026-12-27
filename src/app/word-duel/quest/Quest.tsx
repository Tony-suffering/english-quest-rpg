'use client';

import { BACK } from '@/app/word-duel/backBtn';
import { track, countable } from '@/lib/duel-track';
import { FeedbackButton } from '../Feedback';
import { trackWhere, react } from '@/lib/duel-track';
import WalkMap, { type Dest, type Npc } from './WalkMap';
import MinatoScene, { minatoAt } from './MinatoScene';
import { FishGame, MineGame, SpellGame, Talk as FolkTalk, Checker, folkMark, type Cell } from './ForestPlay';
import { SPELLS, SPELL_FIRST, SPELL_DAILY, spellOf, spellFixed, spellGiftReady, spellImg } from './forest';
import { BOUNTY, DEEDS, ROUND_FULL, loadRound, saveRound, type Deed, type Round, FISH, FOLK, LOG_REWARD, DOOR_STONES, THINGS, WISHES, allFolkDone, dropOf, folkDone, give, has, loadBag, runeToday, saveBag, type Bag } from './forest';
import { preload, warp } from './warp';
import PaintMap, { artOf, nextArts, entryOf, PAINTED, areaName, areasOf, bountySpot, lordOf, MAP_FINDS, type Link, type Find } from './PaintMap';
import Skirmish, { type SkQ } from './Skirmish';
import { farFrom } from './wordNear';
import { planBand } from './checkRules';
import Hunt, { lossXp, type HuntExtra, type HuntUnit } from './Hunt';
import Check from './Check';
import { createPortal } from 'react-dom';
import { LvMeter, LvPop } from './LvMeter';
import { TopBar } from './TopBar';
import Fog, { type FogWin } from './Fog';
import Koe from './Koe';
import Rai from './Rai';
import Oto, { type OtoQ } from './Oto';
import Chiku, { type Disc } from './Chiku';
import Garan, { type Look } from './Garan';
import Hino, { hinoPick, type Reply } from './Hino';
import Kori, { koriPick, type Cast } from './Kori';
import KoeTale from './KoeTale';
import { taleLeft } from './KoeStory';
import Awake from './Awake';
import Trial, { type TrialMon } from './Trial';
import { readPack } from './pack';
import { BadgeScene, EvoScene, LandScene, WinScene, WordLvScene, type DxMon } from './Deluxe';
import Encounter from './Encounter';
import { fogToday } from './fogRules';
import { fetchP5, noteP5, pickP5, typeRows, weakest } from './part5';
import { logItem } from '@/components/toeic/scoreMeter';
import { ScoreSheet, useMeter } from './ScoreSheet';
import { knowChance } from './forecast';
import { NextRewards, type Near } from './NextRewards';
import { loadStars, starsIn, starCount, markStar, growable, greetOnce, newToday, loadNorm, saveNorm, canGrow } from './wordStars';
import { HP as HUNT_HP, huntPlays, type Tier } from './huntRules';
import Daily, { DailyChip, chestsWaiting, dailyAdd, takeCharm, charms, type Reward } from './Daily';
import WordBook, { readBook, dueIds, markBook, slotOrder, BOOK_XP, LAP_XP, type BookResult } from './WordBook';
import Battle, { learned, nextMove, movesOf, baseOf, type BUnit, type BQ } from './Battle';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CardSpec } from '@/lib/duel';
import { MONSTER_GAME } from '@/lib/monster-game';
import { DuelCard, DUEL_CSS, primeDuelArt, playSfx, loadSfx, setBgm } from '@/app/english/duel/DuelGame';
import DEX from '@/data/monster-dex-lite.json';
import CHARM_JSON from '@/data/monster-charm.json';
import { CHIKUONJI, GARANDON, HINOKAGE, KOE_CHARM, KOE_DEX, KOE_LAND, koeNext, KOE_STORY, KOORINOSUKE, NAKANUGA, OTONUKI, RAIGOKU, type KoeAct } from './koeDex';
import STORY from '@/data/quest-story.json';
import STORY_EN from '@/data/quest-story-en.json';
import { strike, burst, confetti, fxEl, evolveFx, sealFx, levelFx } from './Fx';
import { snd } from './FxSound';
import { filmSe, filmAir, MOVIE } from '../first/Film';
import Air from '../first/Air';
import type { CapRes } from './Capture';
import Flick from './Flick';
type PaperWord = { id: string; en: string; ja: string };
import Showcase from './Showcase';
import TitlePlay from './TitlePlay';
import dynamic from 'next/dynamic';
import { Bar as TourBar } from './TourBar';
// 祭壇・スロット・はじく場面は重いので、入口の画面には入れない。入口が出たあと、裏で先に読んでおく(下の useEffect)
const loadTour = () => import('./Tour'), loadSlot = () => import('./DeluxeSlot');
const Tour = dynamic(loadTour, { ssr: false });
const DeluxeSlot = dynamic(loadSlot, { ssr: false });
import { earnStones, gachaGot, readGacha } from '@/lib/gacha/store';
import Okaeri, { okaeriDue } from './Okaeri';
import Fit from '../Fit';
import { starsOf } from '@/lib/gacha/engine';

/**
 * WORD DUEL の旅のはじまり。TOEIC の単語RPGの、開いてから最初の3分。
 *   題 → 相棒を1体えらぶ → 野生との1戦(=レベル判定) → 相棒の必殺技(Part 5 形式の詠唱) → 出発点の土地と最初のデッキ
 * 主役は相棒(モンスター)。単語の札は、相棒が使う武器。
 * 判定: 野生が 500 の札から順に出す。点数帯ごとに2枚。2枚とも見切れたら上の帯へ。1枚でも外した帯が出発点。
 * 札の絵は本編の DuelCard をそのまま使う。相棒の絵は /study-monster の絵。
 * 記録: duel:quest:v1(相棒・出発点・見切った札・外した札)。本編へ行くときに duel:progress:v1:toeic-500 にデッキと出発点を書く。
 */
export type QC = { id: string; word: string; ja: string; line: string; lineJa: string; band: number; choices: string[]; spec: CardSpec };
type El = 'fire' | 'water' | 'grass';
type P5 = { k: string; s: string; c: string[]; a: number; tag?: string; n: string };
/** party = 封じた子ぜんぶ(先頭が相棒)。xp = 相棒の経験。land = いまいる土地 */
type Save = { el: El; start: number; ok: string[]; miss: string[]; at: number; spell?: boolean; /** 森を自分で歩く練習の段(first/Rush の終わりで 1): 1 = 草むらで1体つかまえる / 2 = 手持ちで先頭を入れかえる / 3 = 道しるべから港へ。tutN = 練習を始めた時の手持ちの数 */ tut?: number; tutN?: number; party?: string[]; caughtAt?: number; xp?: number; land?: number; badges?: number[]; seen?: string[]; beat?: string[]; qdone?: string[]; mailAt?: number; mxp?: Record<string, number>; wlv?: number; shiny?: string[]; day?: number; box?: string[]; full?: boolean; /** 最初の90秒(first/Rush)でもらった森の子のうち、ジムの3種に数えない数 */ gift?: number; /** 最初に測った単語の帯(500〜900)。やさしい言葉ばかり出さない */ wb?: number; /** 力だめし(Check.tsx)で決めた帯。王城までの言葉の難しさは ここから決まる(checkRules.ts) */ lvl?: number; carve?: Record<string, { id: string; w: string; j: string }> }
/** どこまで進んだ人が何人いるか: 段の名前だけを /duel-count へ。1つの端末から1段1回。手元と ?me は数えない。見るのは /word-duel/admin */
function qc(step: string) {
    try {
        track('quest', step);   // 1人ずつの足あと
        if (!countable()) return;
        const K = 'duel:quest:sent:v1';
        const sent: string[] = JSON.parse(localStorage.getItem(K) || '[]');
        if (sent.includes(step)) return;
        localStorage.setItem(K, JSON.stringify([...sent, step]));
        const body = JSON.stringify({ step });
        if (navigator.sendBeacon) navigator.sendBeacon('/duel-count', new Blob([body], { type: 'application/json' }));
        else fetch('/duel-count', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => { /* 数えられなくても遊べる */ });
    } catch { /* 同上 */ }
}
/** 日本の暦の日付(毎日の最初の勝利を数える) */
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);;
/** 本編の対戦へ行く前に置く。戻ったら、何の戦いだったかで分ける */
type Pend = { kind: 'wild' | 'gym' | 'rival' | 'dan' | 'boss'; land: number; key: string; shiny?: boolean; amt?: number };
/** 戦いのあとの結果の札: 1体ずつ、経験の前と後 */
type ResRow = { id: string; add: number; x0: number; x1: number; fought: boolean; got: string[]; evo?: string };
type ResWord = { w: string; j: string; k: 'new' | 'again' | 'ok' | 'miss' };   // new=初めて当てた / again=外していた語を当てた / miss=外した(また出る)
type Res = { win: boolean; first: boolean; total: number; rows: ResRow[]; next: string; go: () => void; words?: ResWord[]; near?: number; retry?: () => void; /** 勝ちの場面の最後に出す「つぎ」 */ tease?: { text: string; img?: string; shadow?: boolean } };
const PEND = 'duel:quest:pend:v1';
const PICK_KEY = 'duel:quest:picks:v1';
const SEEK_KEY = 'duel:quest:seek:v1';
const AREA_KEY = 'duel:quest:area:v1', BEEN_KEY = 'duel:quest:areas:v1', FOUND_KEY = 'duel:quest:finds:v1', PPOS_KEY = 'duel:quest:ppos:v1';
/** 奥の場所に住む子の属性。その土地の最初の場所には ふつうの子だけが出て、少し珍しい子は奥にしかいない */
/** 知らせの帯を出しておく秒数。長い文は 読み終わるまで待つ(4行の文も1.6秒で消えていた) */
const bannerSec = (t: string) => Math.min(4.6, Math.max(1.6, .9 + t.length * .07));
const GRASS_TONE: Record<number, 'gold' | 'silver'> = { 505: 'gold', 506: 'silver' };
const ARENA = new Set([501, 502, 503, 504, 505, 506]);
const AREA_TYPES: Record<number, string[]> = { 501: ['water', 'sky', 'earth', 'thunder'], 502: ['grass', 'dark', 'poison'], 503: ['earth', 'dark', 'thunder', 'poison'], 505: ['sky', 'earth', 'fire', 'thunder'], 506: ['dark', 'sky', 'water', 'grass'] };
/** 野生の勝負を、前の3択(Skirmish)に戻しているか。メニューで切りかえる */
const OLD_WILD = 'duel:quest:oldwild:v1';
const oldWild = () => { try { return localStorage.getItem(OLD_WILD) === '1'; } catch { return false; } };
/** 3択のはずれ2つ。同じ帯・同じ品詞から。正解と似た意味の語(duel-word-clash.json)と、はずれ同士で同じ・似た意味は出さない */
type WordRow = { i: string; j: string; b: number; p: string };
const wrongJa = (words: WordRow[], x: WordRow): string[] => {
    const pool = words.filter(y => y.b === x.b), same = pool.filter(y => y.p === x.p);
    return farFrom(x, [...mix(same), ...mix(pool)], 2).map(y => y.j);
};
type Caught = { key: string; win: boolean; at: number };

const KEY = 'duel:quest:v1';
const PROG = 'duel:progress:v1:toeic-500';
const BANDS = [500, 600, 700, 800, 900];
/** 宝箱の香り・羽を持っているか(持っていれば、野生の出方を pickWild に任せる) */
const charmsOn = () => { try { const c = charms(); return c.shiny > 0 || c.rare > 0; } catch { return false; } };
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 相棒。型は本編の「十の型」の名前。名前と口上は下書き(別のAIに通す前) */
const PARTNERS: Record<El, { name: string; el: string; cls: string; en: string; say: string; color: string }> = {
    fire: { name: 'ヒダネ', el: '炎', cls: '竜脈', en: 'DRAGON', say: '力をためて焼きつくす', color: '#EF4444' },
    water: { name: 'シズク', el: '水', cls: '軍勢', en: 'LEGION', say: '札を並べて押し切る', color: '#3B82F6' },
    grass: { name: 'フタバ', el: '草', cls: '城壁', en: 'BASTION', say: '守り抜いて勝つ', color: '#22C55E' },
};
/** 図鑑151体(scripts/monster-dex で作る。名前は別のAIで直し、全ポケモン名と機械で照らし済み)。key = m001〜m151 */
type DM = { id: string; no: number; name: string; type: string; land: number; line: number; stage: number; stages: number; rarity: string; art: string | null; old?: string };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: DM[] };
/** ライバルの相棒コハク(k001〜k003): 前の赤い獅子の絵のまま、図鑑151の外に置く。主人公の炎の相棒は 火の鳥の一族に描き直した(2026-12-23) */
const KOHAKU_DEX: DM[] = D.mons.filter(m => m.line === 1 && m.type === 'fire' && m.rarity === 'partner').map(m => ({ ...m, id: `k00${m.stage}`, name: 'コハク', art: `/study-monster/fire-${m.stage}.webp`, old: undefined }));
const MON: Record<string, { n: string; el: string; c: string; m: DM }> = Object.fromEntries([...D.mons, ...KOE_DEX, ...KOHAKU_DEX].map(m => [m.id, { n: m.name, el: D.types[m.type].ja, c: D.types[m.type].color, m }]));
/** 前の記録(fire-1 など)を図鑑の番号へ */
const OLD: Record<string, string> = Object.fromEntries(D.mons.filter(m => m.old).map(m => [m.old as string, m.id]));
const mid = (k: string) => OLD[k] || k;
/** 1体ずつの性格・クセ・図鑑の一言(scripts/duel-charm-generate.mjs) */
const CHARM = { ...CHARM_JSON, ...KOE_CHARM } as Record<string, { trait: string; quirk: string; dex: string }>;
const charmOf = (k: string) => CHARM[mid(k)];
/** ことばLv: 主人公の強さ = 覚えた語の数(2026-12-09 本人「990の言葉を覚えるとは、プレイヤーのレベルも上がるってことだよね？」)。10語で1つ、990語で Lv100 */
const wordLv = (n: number) => Math.min(100, 1 + Math.floor(n / 10));
const WLV_TITLE: [number, string][] = [[100, 'ことばの王'], [80, '大賢者'], [60, '賢者'], [40, '語り部'], [25, '言霊使い'], [10, 'ことば使い'], [1, '見習い']];
/** 進化の場面に渡す形 */
const dxMon = (id: string): DxMon => ({ id, name: MON[id].n, img: monImg(id), color: MON[id].c, el: MON[id].el });
const evoOf = (from: string, to: string) => { const nx = nextStage(to); return { from: dxMon(from), to: dxMon(to), nextStage: nx ? { img: monImg(nx) } : null, nextLv: nx ? EVO[MON[to].m.stage] || null : null }; };
const wlvTitle = (lv: number) => (WLV_TITLE.find(([l]) => lv >= l) || WLV_TITLE[WLV_TITLE.length - 1])[1];
/** その子(または同じ進化の系統の子)に刻んだ言葉 */
// 刻んだ言葉は外した(2026-12-09 本人「刻んだことばみたいのいらなくね？リザルトを永遠に答えつづけるとかばか？」)。古いセーブの carve は読まない
const wordOf = (_carve: Record<string, { id: string; w: string; j: string }> | undefined, _k: string): { id: string; w: string; j: string } | undefined => undefined;
const monImg = (k: string) => { const m = MON[mid(k)]?.m; return m?.art || `/monster/${mid(k)}.webp`; };
const LEADS: Record<El, string> = { fire: 'm001', water: 'm004', grass: 'm007' };
for (const e of Object.keys(LEADS) as El[]) PARTNERS[e].name = MON[LEADS[e]].n;
const WILD = { id: 'm010', name: MON.m010.n, img: monImg('m010') };
const mon = (el: El) => monImg(LEADS[el]);
/** 相棒の育ち: 勝ち 30 / 負け 10。Lv5 で2段目、Lv9 で3段目 */
const lvOf = (xp: number) => 1 + Math.floor(Math.sqrt(xp / 12));
const EVO = [0, 5, 9];
const nextStage = (id: string) => { const m = MON[id]?.m; return m ? D.mons.find(x => x.line === m.line && x.stage === m.stage + 1)?.id : undefined; };
/** 土地の野生: その土地の1段目(伝説・幻はのぞく) */
const poolOf = (b: number) => D.mons.filter(m => m.land === b && m.stage === 1 && m.rarity !== 'legend' && m.rarity !== 'myth' && m.rarity !== 'partner').map(m => m.id);
const legendOf = (b: number) => D.mons.find(m => m.land === b && m.rarity === 'legend')?.id;
const MYTH = D.mons.find(m => m.rarity === 'myth')?.id;
/** 森を自分で歩く練習の ひとこと(上の帯と 下の案内) */
const TUT: Record<number, { t: string; h: string }> = {
    1: { t: '草むらで、自分で 1体つかまえる', h: '下の「目的地へ行く」を押すと 草むらへ歩く。野生が出たら 英語を当てて つかまえよう' },
    2: { t: '手持ちを開いて、先頭を入れかえる', h: '下の「手持ち」を押す。先頭にしたい子を えらぶと、その子が前で戦う' },
    3: { t: '道しるべから 港町へ', h: 'じゅんびは できた。「目的地へ行く」で 森の出口へ' },
};
/** 2026-12-25 本人「ここで絶対離脱される」「いっきに情報量をふやしてはいけない 徐々にジムごとに」「迷わせてはいけない」: 港のジムに勝つまでは、野原に出す物を「やること1つ」に絞る。森の練習中は 下のボタンも その段で使う物だけ */
/** その土地で出す言葉の帯。力だめしが済んだ人は その結果から、まだの人は 前のとおり 土地の点数が下限 */
const bandFor = (s: Save | null | undefined, land: number) => s?.lvl ? planBand(s.lvl, land) : Math.max(land, s?.wb || 0, s?.full ? s.start : 0);
const calmNow = (s: Save | null | undefined) => !!s && (s.badges || []).length < 2 && (s.land || 500) <= 600;
const dockShow = (s: Save | null | undefined, k: string) => !calmNow(s) || (s!.tut ? s!.tut === 2 && k === 'team' : k === 'team' || k === 'dex' || k === 'menu');
const GUIDE: Record<number, { n: string; t: string; b: string }> = {
    1: { n: 'やること 1 / 3', t: '草むらで 野生の子を つかまえる', b: '下のボタンで 草むらへ。野生の子は 名前を抜かれている。英語を当てると 名前が戻り、仲間になる。' },
    2: { n: 'やること 2 / 3', t: '「手持ち」で 先頭を入れかえる', b: '先頭の子が 前に出て戦う。いま仲間にした子を 先頭にしてみよう。' },
    3: { n: 'やること 3 / 3', t: '港町へ 出発する', b: 'じゅんび完了。下のボタンで 森の出口へ。' },
};
/** 下のボタンは 1つずつ出して、出た時に 1回だけ 何の場所かを言う(2026-12-25 本人「ここも説明をしっかり、チュートリアルを全部しないといけない」) */
const INTRO: Record<string, { t: string; b: string }> = {
    team: { t: '手持ち', b: '仲間の並びを決める。先頭の子が 前に出て戦う。' },
    dex: { t: 'この土地の子', b: 'この土地にいる子の一覧。仲間にした子は 絵が出る。まだの子は 影のまま。' },
    menu: { t: 'メニュー', b: '音の切りかえと これまでの物語は ここ。' },
    altar: { t: '紙の祠', b: 'ことだまが 10こ たまると、白い紙を1枚 開けられる。紙を開くと、新しい子が図鑑にのる。' },
    slot: { t: '単語帳', b: '取り戻した言葉を、もう一度 引いて確かめる所。' },
};
const INTRO_KEY = 'duel:quest:intro:v1';
const UNLOCK = 3;   // その土地で3種を封じると、ジムに挑める。ジムのバッジで次の土地が開く

/** 物語(scripts/monster-dex/story-draft.json を別のAIで直したもの)。台詞は [話し手, 文] */
type Line = [string, string];
const ST = STORY as unknown as { cast: Record<string, { name: string }>; scenes: Record<string, Line[]>; art?: Record<string, [number, string][]>; /** 物語の途中で、消えた言葉を 自分で選ぶ行: [行, 正解, はずれ2つ, 日本語, 声の番号] */ say?: Record<string, [number, string, string[], string, string?][]> };
const FACE: Record<string, string> = {
    haru: '/quest/haru.webp', kai: '/quest/kai.webp', dan: '/quest/dan2.webp', boss: '/quest/boss.webp',
    g500: '/quest/g500.webp', g600: '/quest/g600.webp', g700: '/quest/g700.webp', g800: '/quest/g800.webp', g900: '/quest/g900.webp',
    // 住人5人(2026-12-11 描いた。前は会話でドット絵、地図ではホサクの絵だった)
    v500: '/quest/v500.webp', v600: '/quest/v600.webp', v700: '/quest/v700.webp', v800: '/quest/v800.webp', v900: '/quest/v900.webp',
};
/** 白紙団は1人ではない。女 = トワキの相棒の名前を取った人 / 少年 = 雪の峠 / ほかは新入りの男 */
const faceOf = (k: string, id: string) => k !== 'dan' ? FACE[k] : /^(gym_|maku_|rail_|dan_700)/.test(id) ? '/quest/danw.webp' : /^dan_800/.test(id) ? '/quest/danb.webp' : FACE.dan;
const LAND_BG: Record<number, string> = { 500: '/study-monster/map.webp', 600: '/quest/bg600.webp', 700: '/quest/bg700.webp', 800: '/quest/bg800.webp', 900: '/quest/bg900.webp' };
const BADGE: Record<number, string> = { 500: '森', 600: '港', 700: '塔', 800: '峠', 900: '城' };
/** ジムリーダーの切り札(その土地の最終段) */
const GYM_ACE: Record<number, string> = { 500: 'm021', 600: 'm027', 700: 'm036', 800: 'm042', 900: 'm051' };
/** バッジの試験の問題数。6割で合格 */
const EXAM_N: Record<number, number> = { 500: 3, 600: 4, 700: 5, 800: 5, 900: 5 };
/** ライバルの相棒コハク: 絵の中の子と同じ 火の系統(前は こちらに強い系統で、話の絵と別の子が出ていた)。土地が上がるほど育つ */
const rivalMon = (el: El, b: number) => { const base = { fire: 1, water: 1, grass: 1 }[el]; return `k00${base + (b >= 900 ? 2 : b >= 700 ? 1 : 0)}`; };
const DAN_MON = 'm063';
const BOSS_MON = 'm150';
const who = (k: string) => ST.cast[k]?.name || '';

// ── 問題の束。読む = /duel/reading.json(自作模試8回分)、聞く = /quest/listen.json(自作模試10の音声、scripts/monster-dex/listen-pack.mjs) ──
type Reading = { p5: P5[]; p6: { k: string; type: string; p: string; jp?: string; q: { no: number; c: string[]; a: number; t: string; n: string }[] }[]; p7: { k: string; kind: string; type: string; docs: { h?: string; b: string }[]; q: { q: string; c: string[]; a: number; n: string; jp?: string }[] }[] };
type Listen = { p1: { k: string; au: string; ph: string; c: string[]; a: number; n: string }[]; p2: { k: string; au: string; p: string; c: string[]; a: number; n: string }[]; p34: { k: string; kind: string; ctx: string; au: string; tr: string; qs: { q: string; c: string[]; a: number; n: string }[] }[] };
/** 旅で出す1問。s = 穴埋めの文 / q = 設問 / au = 音 / ph = 写真 / hide = 選択肢を答えるまで見せない(Part 1・2 は音だけで答える) / p = Part 2 の問いかけ(答えたあとに見せる) / no = Part 6 の空所の番号 */
type XQ = { k: string; s?: string; q?: string; c: string[]; a: number; n: string; au?: string; ph?: string; hide?: boolean; p?: string; no?: number; jp?: string; /** Part 6 の型 */ t?: string; /** 選択肢の意味 */ cj?: string[]; /** Part 5 の難しさ。ある問題は TOEIC 予想に入れる */ item?: [number, number, number] };
/** 試練: badge = ジムのバッジの試験 / cry = 草むらの鳴き声(聞いて当てると封じられる) / letter = 住人からの手紙(Part 7) / awake = 相棒の覚醒(Part 6) */
type Exam = { mode: 'badge' | 'cry' | 'letter' | 'awake'; land: number; qs: XQ[]; ok: number; /** 始めた時刻。やり直しのたびに 画面を作り直す */ at: number; mon?: string; docs?: { h?: string; b: string }[]; passage?: string; tr?: string; jp?: string; kind?: string; /** 覚醒: 破れた札の数と 経験 */ torn?: number; xp?: number };
/** 属性の相性: 左の属性は右の2つに強い。相手リーダーより強い属性の相棒で挑むと、こちらの体力 +2。弱いと相手の体力 +2 */
const BEATS: Record<string, string[]> = { fire: ['grass', 'ice'], water: ['fire', 'earth'], grass: ['water', 'earth'], thunder: ['water', 'sky'], ice: ['sky', 'grass'], earth: ['thunder', 'poison'], sky: ['grass', 'poison'], poison: ['spirit', 'ice'], dark: ['spirit', 'sky'], spirit: ['dark', 'thunder'] };
const tOf = (k: string) => MON[k]?.m.type || '';
const edgeOf = (me: string, foe: string) => BEATS[tOf(me)]?.includes(tOf(foe)) ? 1 : BEATS[tOf(foe)]?.includes(tOf(me)) ? -1 : 0;
const xpAt = (lv: number) => (lv - 1) * (lv - 1) * 12;
/** 封じた子の最初のLv: 森1 / 港3 / 塔5 / 峠7 / 城9。上の土地の子ほど育っている */
const startXp = (k: string) => MON[k]?.m.land === KOE_LAND ? xpAt(12) : xpAt(1 + 2 * Math.max(0, BANDS.indexOf(MON[k]?.m.land ?? 500)));
/** 1体ずつの経験。古い記録(相棒だけの xp)は先頭の子の経験とみなす */
const xpIn = (s: Save, k: string) => s.mxp?.[k] ?? (k === s.party?.[0] ? s.xp || 0 : startXp(k));
/** 祭壇(ガチャ)で出会った一族の星(0 = 出会っていない)。同じ一族の中でいちばん多い星 */
const altarStars = (k: string) => { try { const line = MON[k]?.m.line; let s = 0; for (const [id, n] of Object.entries(gachaGot())) if (MON[id]?.m.line === line) s = Math.max(s, starsOf(n)); return s; } catch { return 0; } };
/** 祭壇で出会った一族は、野原で出やすい(4割でその子が出る)。まだ仲間にいない一族だけ */
const ALTAR_LURE = .4;

/** 相棒のLvが本編の対戦の体力になる(本編の既定は10。Lv 2つで +1、上限20) */
const hpOfLv = (lv: number) => Math.min(20, 10 + Math.floor((lv - 1) / 2));
const SHINY = 'hue-rotate(150deg) saturate(1.5) brightness(1.08)';
/** 相棒(隊の先頭)が経験を得る。段の境目を越えたら進化。join があれば隊に加える(その土地の育ちで) */
const grow = (s: Save, add: number, join?: string) => {
    let party = [...(s.party || [])];
    const mxp: Record<string, number> = Object.fromEntries(party.map(k => [k, xpIn(s, k)]));
    // 祭壇で出会った一族は、星の数だけ Lv が上がった状態で仲間になる
    if (join && !party.includes(join)) { party.push(join); mxp[join] = xpAt(lvOf(startXp(join)) + altarStars(join)); }
    const lead = party[0];
    const xp0 = mxp[lead] || 0, xp = xp0 + add, lv0 = lvOf(xp0), lv = lvOf(xp);
    mxp[lead] = xp;
    const stage = MON[lead]?.m.stage || 1, to = nextStage(lead);
    // 進化先をもう持っているときは進化しない(先頭が進化した瞬間に、前からいた進化先が隊から消えていた)。色違いは進化しても色違い
    const evo = to && EVO[stage] && lv >= EVO[stage] && !party.includes(to) ? { from: lead, to } : null;
    if (evo) { mxp[evo.to] = Math.max(xp, mxp[evo.to] || 0); delete mxp[evo.from]; party = [evo.to, ...party.filter(k => k !== evo.from && k !== evo.to)]; }
    const shiny = evo ? keepShiny(s.shiny, evo.from, evo.to) : s.shiny;
    return { n: { ...s, party, xp: mxp[party[0]], mxp, shiny } as Save, g: { xp: add, lv0, lv, evo } };
};
const keepShiny = (sh: string[] | undefined, from: string, to: string) => (sh?.includes(from) ? [...new Set([...sh, to])] : sh);
/** 隊(先頭から3体)の、先頭でない子にも同じ経験を入れる。先頭は grow が足す。段の境目を越えたらその場で進化
 *  本人 2026-12-09「経験を隊全員に」。野生との勝負で先頭しか育たず、森のジムに勝てない見込みだったため */
const NL_KEY = 'duel:quest:nameless:v1';
const shareTeam = (s: Save, add: number): Save => {
    const party = [...(s.party || [])];
    let shiny = s.shiny;
    const mxp: Record<string, number> = Object.fromEntries(party.map(k => [k, xpIn(s, k)]));
    party.slice(1, 3).forEach(x => {
        mxp[x] = (mxp[x] || 0) + add;
        const st = MON[x]?.m.stage || 1, to = nextStage(x);
        if (to && EVO[st] && lvOf(mxp[x]) >= EVO[st] && !party.includes(to)) { mxp[to] = Math.max(mxp[x], mxp[to] || 0); delete mxp[x]; party[party.indexOf(x)] = to; shiny = keepShiny(shiny, x, to); }
    });
    return { ...s, party, mxp, shiny };
};
/** 土地 = 点数帯。名前は下書き */
const LANDS: { b: number; name: string }[] = [
    { b: 500, name: 'はじまりの森' }, { b: 600, name: '港町' }, { b: 700, name: '時計塔' }, { b: 800, name: '雪の峠' }, { b: 900, name: '王城' },
];
/** ジムのバッジ(絵は public/duel/quest/badge-<土地>.webp、2026-12-09 作成) */
/** 着いた時の一言 */
const LAND_LINE: Record<number, string> = { 600: '沖に、なにかいる。', 700: 'あの朝が、まだ終わらない町。', 800: 'ここでは、声まで凍る。', 900: '島じゅうの言葉が、この塔にある。' };
const BADGE_NAME: Record<number, string> = { 500: '若葉のバッジ', 600: '錨のバッジ', 700: '時鐘のバッジ', 800: '風見のバッジ', 900: '王冠のバッジ' };
/** 土地ごとの話(章の札に出す1〜2文)。人物は quest-story.json の cast のとおり */
const PLOT: Record<number, string> = {   // 12/9 章の札は種明かしをしない。その土地の空気だけ(種明かしは場面で)
    500: '言葉が消えて一か月。荷車も水車も止まったまま。森の木こりが、止まった荷車の前で 途方にくれている。',
    600: '「届ける」が消えた港。船は一そうも出ず、岸壁に 届け先のない荷が積み上がっている。',
    700: 'この町の時計は、みな 同じ時刻で止まっている。言葉が消えた、あの朝の時刻だ。',
    800: '峠は吹雪。助けを呼ぶ言葉も消えた。先を行く足あとが、ひとり分だけ続いている。',
    900: '言葉の塔。てっぺんで 990 の言葉をすべて言えた者が、言葉の王になる。',
};

/** 土地ごとの空気: 降るもの・地面の色・出てくるときの粒・草むらの代わり */
const FX: Record<number, { kind: 'leaf' | 'mist' | 'dust' | 'snow' | 'gold'; n: number; ground: string; burst: string; mound: string }> = {
    500: { kind: 'leaf', n: 16, ground: 'rgba(28,62,24,.55)', burst: '#A3E635', mound: 'radial-gradient(ellipse at 50% 100%, #2F6B2A, #1B4A1A 60%, transparent 72%)' },
    600: { kind: 'mist', n: 7, ground: 'rgba(14,52,84,.5)', burst: '#7DD3FC', mound: 'radial-gradient(ellipse at 50% 100%, #3B82C4, #1E4E7A 60%, transparent 72%)' },
    700: { kind: 'dust', n: 24, ground: 'rgba(58,38,18,.55)', burst: '#FCD34D', mound: 'radial-gradient(ellipse at 50% 100%, #8B7355, #5B4A35 60%, transparent 72%)' },
    800: { kind: 'snow', n: 46, ground: 'rgba(226,236,248,.5)', burst: '#F0F9FF', mound: 'radial-gradient(ellipse at 50% 100%, #FFFFFF, #CBD5E1 60%, transparent 72%)' },
    900: { kind: 'gold', n: 22, ground: 'rgba(66,38,8,.5)', burst: '#F6C85F', mound: 'radial-gradient(ellipse at 50% 100%, #B8941E, #6B5410 60%, transparent 72%)' },
};
const rnd = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
/** 降るもの・漂うもの。front は手前を通る大きな粒(数を絞る) */
/** 森の中は 場所ごとに舞う物がちがう。洞窟や木の中で葉が降っていた(2026-12-22) */
const AIR: Record<number, { kind: 'leaf' | 'dust'; c: string[] }> = {
    502: { kind: 'dust', c: ['#99F6E4', '#2DD4BF'] }, 503: { kind: 'dust', c: ['#A5F3FC', '#818CF8'] }, 504: { kind: 'dust', c: ['#FFE7A8', '#F6C85F'] },
    505: { kind: 'leaf', c: ['#E0A03A', '#C2702A'] }, 506: { kind: 'leaf', c: ['#F0F6FF', '#BFD7F7'] },
};
function LandFx({ land, place, front = false }: { land: number; /** 森の中の場所 */ place?: number | null; front?: boolean }) {
    const air = place ? AIR[place] : undefined, f = { ...(FX[land] || FX[500]), ...(air ? { kind: air.kind } : {}) }, tint = air?.c || ['#86C33A', '#E0A03A'];
    if (front && !air && (f.kind === 'mist' || f.kind === 'dust')) return null;
    const n = front ? 6 : f.n;
    return (
        <div data-landfx aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: front ? 6 : 0, overflow: 'hidden' }}>
            {Array.from({ length: n }, (_, i) => {
                const a = rnd(i + (front ? 50 : 0), 1), d = rnd(i, 2), x = a * 100, dx = (rnd(i, 4) - .5) * 120;
                let st: React.CSSProperties;
                if (f.kind === 'snow') { const w = front ? 9 + d * 7 : 2 + d * 5, dur = (front ? 5 : 9) + d * 7; st = { left: `${x}%`, top: 0, width: w, height: w, borderRadius: '50%', background: '#fff', opacity: front ? .75 : .45 + d * .5, filter: front ? 'blur(2px)' : d < .3 ? 'blur(1px)' : undefined, animation: `q-snow ${dur}s linear ${-rnd(i, 3) * dur}s infinite` }; }
                else if (f.kind === 'leaf') { const w = 9 + d * 7, dur = (front ? 7 : 11) + d * 8; st = { left: `${x}%`, top: 0, width: w, height: w * .55, borderRadius: '70% 0 70% 0', background: `linear-gradient(100deg, ${tint[i % 3 ? 0 : 1]} 48%, rgba(0,0,0,.28) 50%, ${tint[i % 3 ? 0 : 1]} 53%)`, opacity: .82, boxShadow: front ? '0 5px 3px rgba(0,0,0,.16)' : undefined, animation: `q-leaf ${dur}s linear ${-rnd(i, 3) * dur}s infinite` }; }
                else if (f.kind === 'mist') { const dur = 26 + d * 24; st = { left: `${x - 30}%`, top: `${35 + rnd(i, 5) * 55}%`, width: '70vw', height: '20vh', borderRadius: '50%', background: 'radial-gradient(rgba(255,255,255,.22), transparent 70%)', filter: 'blur(12px)', animation: `q-mist ${dur}s ease-in-out ${-rnd(i, 3) * dur}s infinite alternate` }; }
                else if (f.kind === 'dust') { const w = 2 + d * 3, dur = 10 + d * 10; st = { left: `${x}%`, top: `${55 + rnd(i, 5) * 50}%`, width: w, height: w, borderRadius: '50%', background: air ? tint[0] : '#FFE7A8', boxShadow: `0 0 ${air ? 8 : 6}px ${air ? tint[1] : '#FCD34D'}`, animation: `q-rise ${dur}s ease-in-out ${-rnd(i, 3) * dur}s infinite` }; }
                else { const w = front ? 16 : 6 + d * 9, dur = 2 + d * 3; st = { left: `${x}%`, top: `${rnd(i, 5) * 95}%`, width: w, height: w, background: '#FFE9A8', clipPath: 'polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)', filter: 'drop-shadow(0 0 4px #F6C85F)', animation: `q-twinkle ${dur}s ease-in-out ${-rnd(i, 3) * dur}s infinite` }; }
                return <span key={i} style={{ position: 'absolute', ...st, ['--dx' as string]: `${dx}px`, ['--rot' as string]: `${(rnd(i, 6) - .5) * 900}deg`, ['--op' as string]: `${.5 + d * .5}` } as React.CSSProperties} />;
            })}
            {!front && <>
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '40%', background: `linear-gradient(180deg, transparent, ${f.ground})` }} />
                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(0,0,0,.5) 100%)' }} />
            </>}
        </div>
    );
}

export const CSS = `
body > .particles-container, .particles-container { display: none !important; }
@keyframes q-ck { 0% { opacity: 0; transform: translate(-50%, 20px) scale(.9); } 8% { opacity: 1; transform: translate(-50%, 0) scale(1.04); } 14% { transform: translate(-50%, 0); } 88% { opacity: 1; } 100% { opacity: 0; } }
@keyframes q-area { 0% { opacity: 0; transform: scale(1.12); } 12% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }
@keyframes q-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes q-drop { 0% { opacity: 0; transform: translateY(-90px) scale(1.25) rotate(-6deg); } 70% { opacity: 1; transform: translateY(6px) scale(1) rotate(1deg); } 100% { transform: none; } }
@keyframes q-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
@keyframes q-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-10px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(3px); } }
@keyframes q-slash { 0% { opacity: 0; transform: translate(-60%, -50%) rotate(-28deg) scaleX(.1); } 30% { opacity: 1; transform: translate(-50%, -50%) rotate(-28deg) scaleX(1); } 100% { opacity: 0; transform: translate(-40%, -50%) rotate(-28deg) scaleX(1.1); } }
@keyframes q-break { 0% { transform: none; opacity: 1; } 100% { transform: scale(.7) rotate(12deg) translateY(40px); opacity: 0; } }
@keyframes q-charge { 0% { transform: translateY(0) scale(1); } 100% { transform: translateY(-160px) scale(.35); opacity: 0; } }
@keyframes q-flash { 0% { opacity: 0; } 12% { opacity: .95; } 100% { opacity: 0; } }
@keyframes q-pop { 0% { opacity: 0; transform: scale(.5); } 25% { opacity: 1; transform: scale(1.2); } 100% { opacity: 0; transform: translateY(-40px) scale(1); } }
@keyframes q-glow { 0%,100% { box-shadow: 0 0 0 2px rgba(246,200,95,.5), 0 0 18px rgba(246,200,95,.25); } 50% { box-shadow: 0 0 0 3px rgba(246,200,95,.95), 0 0 34px rgba(246,200,95,.6); } }
[data-warping] [data-landfx] { visibility: hidden; }
@keyframes q-bin { from { opacity: 0; transform: scaleX(.3); } to { opacity: 1; transform: none; } }
@keyframes q-bout { to { opacity: 0; } }
.q-ban { text-wrap: balance; word-break: auto-phrase; }
.q-btn { display: block; width: 100%; box-sizing: border-box; border: 2px solid rgba(212,175,55,.75); background: rgba(20,16,10,.9); color: #FFF8E2; font-weight: 800; font-size: 16px; border-radius: 12px; padding: 13px 12px; cursor: pointer; text-align: center; font-family: inherit; transition: transform .1s, border-color .2s; }
.q-btn:active { transform: scale(.97); }
.q-btn:hover { border-color: ${GOLD}; }
.q-cta { display: block; width: 100%; box-sizing: border-box; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #B8941E); color: #2A1F08; font-weight: 900; font-size: 18px; letter-spacing: 2px; border-radius: 14px; padding: 15px 20px; text-decoration: none; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.55); cursor: pointer; font-family: inherit; }
.q-cta:active { transform: scale(.97); }
@keyframes q-res-bar { from { width: var(--p0); } }
@keyframes q-res-evo { 0% { filter: brightness(8) saturate(0); transform: scale(.6); } 60% { filter: brightness(3); transform: scale(1.25); } 100% { filter: none; transform: none; } }
.q-ghost { display: block; width: 100%; box-sizing: border-box; border: 1px solid rgba(255,246,200,.4); background: rgba(255,255,255,.04); color: #E8D9A8; font-weight: 700; font-size: 14px; border-radius: 12px; padding: 11px 14px; cursor: pointer; text-align: center; text-decoration: none; font-family: inherit; }
@keyframes q-orbin { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
@keyframes q-point { 0%,100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -9px); } }
@keyframes q-hint { 0%,100% { opacity: .55; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-5px); } }
.q-orb { flex: 1; min-height: 62px; border-radius: 999px; border: 2px solid rgba(255,246,200,.55); background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.35), rgba(60,44,12,.92) 60%); color: #FFF8E2; font-weight: 900; font-size: 14px; line-height: 1.25; padding: 8px 8px; cursor: pointer; font-family: inherit; box-shadow: 0 6px 18px rgba(0,0,0,.55), inset 0 0 12px rgba(246,200,95,.35); text-shadow: 0 1px 3px #000; transition: transform .15s, box-shadow .15s, border-color .15s, opacity .3s; }
.q-orb.on { border-color: ${GOLD}; transform: scale(1.12) !important; box-shadow: 0 0 0 3px rgba(246,200,95,.6), 0 0 30px rgba(246,200,95,.8); }
.q-orb.right { border-color: #4ADE80; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.5), rgba(22,101,52,.95) 60%); box-shadow: 0 0 34px rgba(74,222,128,.9); }
.q-orb.wrong { border-color: #F87171; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.3), rgba(127,29,29,.95) 60%); animation: q-shake .4s !important; }
/* 進化: 体が白い影になり、脈を打つたびに 次の姿が 影のまま一瞬のぞく。はじけた瞬間に入れ替わり、色が戻る(2026-12-22。前は 薄く透けて消えるだけだった) */
.q-evo-dark { position: fixed; inset: 0; z-index: -1; pointer-events: none; background: radial-gradient(circle at 50% 42%, rgba(10,8,26,.55), rgba(4,3,14,.94) 60%); animation: q-evo-dark 3s linear both }
@keyframes q-evo-dark { 0% { opacity: 0 } 16%,62% { opacity: 1 } 100% { opacity: 0 } }
@keyframes q-evo-out { 0% { opacity: 1; scale: 1; filter: brightness(1) } 14% { filter: brightness(7) } 14.1%,64% { filter: brightness(0) invert(1) drop-shadow(0 0 16px rgba(255,240,190,.95)) } 20% { scale: 1.08 } 26% { scale: .98 } 36% { scale: 1.12; opacity: 1 } 36.5%,41% { opacity: 0 } 41.5% { opacity: 1; scale: .98 } 49% { scale: 1.16; opacity: 1 } 49.5%,56% { opacity: 0 } 56.5% { opacity: 1; scale: 1 } 62.5% { scale: 1.2; opacity: 1 } 63%,100% { opacity: 0 } }
@keyframes q-evo-in { 0%,36% { opacity: 0; scale: .92; filter: brightness(0) invert(1) drop-shadow(0 0 16px rgba(255,240,190,.95)) } 36.5%,41% { opacity: 1; scale: .96 } 41.5%,49% { opacity: 0 } 49.5%,56% { opacity: 1; scale: 1.02 } 56.5%,62.5% { opacity: 0 } 63% { opacity: 1; scale: 1.24 } 72% { scale: 1; filter: brightness(0) invert(1) drop-shadow(0 0 20px rgba(255,240,190,.95)) } 72.1% { filter: brightness(8) } 92%,100% { opacity: 1; scale: 1; filter: brightness(1) } }
@keyframes q-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes q-pan { from { transform: scale(1.12); } to { transform: scale(1); } }
@keyframes q-drain { from { filter: none; } to { filter: grayscale(1) brightness(.62) contrast(1.05); } }
@keyframes q-colorback { from { filter: grayscale(1) brightness(.62) contrast(1.05); } to { filter: none; } }
@keyframes q-back { 0% { opacity: 0; } 8% { opacity: 1; } 86% { opacity: 1; } 100% { opacity: 0; } }
@keyframes q-back-w { from { opacity: 0; transform: scale(2.4); letter-spacing: .5em; } to { opacity: 1; transform: none; letter-spacing: 0; } }
@keyframes q-sway { 0%,100% { transform: translateX(-46px); } 50% { transform: translateX(46px); } }
@keyframes q-badge-in { 0% { transform: translateY(-60vh) rotateY(0) scale(.4); } 55% { transform: translateY(0) rotateY(720deg) scale(1.15); } 75% { transform: rotateY(720deg) scale(.95); } 100% { transform: rotateY(720deg) scale(1); } }
@keyframes q-spin { to { transform: rotate(360deg); } }
.q-exam-body { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.q-exam-body .q-doc { max-height: 40vh; }
.q-row { transition: transform .12s, box-shadow .12s, border-color .12s; }
.q-row:hover { transform: translateX(6px); border-color: #F6C85F !important; box-shadow: 0 0 0 3px rgba(246,200,95,.35), 0 8px 18px rgba(0,0,0,.5) !important; }
.q-row:active { transform: scale(.98); }
.q-keys { display: none; }
@media (min-width: 900px) { .q-examwrap { max-width: 1120px !important; } .q-exam-body.two { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 22px; align-items: start; } .q-exam-body.two .q-doc { max-height: calc(100vh - 170px); } .q-exam-side { position: sticky; top: 12px; } .q-exam-side [data-rows] { max-width: none !important; } .q-keys { display: block; } }
@keyframes q-halo { 0%,100% { transform: scale(.92); opacity: .7; } 50% { transform: scale(1.08); opacity: 1; } }
@keyframes q-cword { 0%,100% { transform: translateY(0); opacity: .85; } 50% { transform: translateY(-6px); opacity: 1; } }
@keyframes q-cword-in { 0% { transform: none; opacity: 1; } 100% { transform: translateY(calc(46 * var(--fit-vh, 1vh))) scale(.4); opacity: 0; } }
@keyframes q-engrave { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes q-flipin { 0% { transform: perspective(700px) rotateY(90deg) scale(.7); filter: brightness(3); } 60% { transform: perspective(700px) rotateY(-12deg) scale(1.05); filter: brightness(1.3); } 100% { transform: none; filter: none; } }
@keyframes q-sealin { 0% { transform: scale(1); filter: brightness(1); } 60% { transform: scale(.4) translateY(calc(40 * var(--fit-vh, 1vh))); filter: brightness(3); opacity: 1; } 100% { transform: scale(.1) translateY(calc(60 * var(--fit-vh, 1vh))); opacity: 0; } }
@keyframes q-emerge { 0% { opacity: 0; transform: translateY(26px) scale(.35, .08); filter: brightness(3); } 45% { opacity: 1; transform: translateY(-22px) scale(1.12, .9); filter: brightness(1.6); } 70% { transform: translateY(0) scale(.94, 1.06); filter: none; } 85% { transform: translateY(-4px) scale(1.02, .98); } 100% { opacity: 1; transform: none; filter: none; } }
@keyframes q-ring { 0% { opacity: 0; transform: scale(.2); } 30% { opacity: 1; } 100% { opacity: 0; transform: scale(1.5); } }
@keyframes q-burst { 0% { opacity: 1; transform: translate(-50%, 0) scale(1); } 100% { opacity: 0; transform: translate(calc(-50% + var(--bx)), var(--by)) scale(.3); } }
@keyframes q-breathe { 0%,100% { transform: none; } 50% { transform: scale(.985, 1.035); } }
@keyframes q-hop { 0%,84%,100% { transform: none; } 88% { transform: translateY(-18px) rotate(-3deg); } 92% { transform: scale(1.06, .92); } 95% { transform: translateY(-6px) rotate(2deg); } 98% { transform: none; } }
@keyframes q-wander { from { transform: translateX(-11px); } to { transform: translateX(11px); } }
@keyframes q-bang { 0% { opacity: 0; transform: scale(.2) translateY(10px); } 15% { opacity: 1; transform: scale(1.25); } 25% { transform: none; } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(-8px); } }
@keyframes q-kb { from { transform: scale(1.04); } to { transform: scale(1.13) translate(-1.5%, -1%); } }
@keyframes q-snow { from { transform: translate(0, calc(-12 * var(--fit-vh, 1vh))); } to { transform: translate(var(--dx), calc(112 * var(--fit-vh, 1vh))); } }
@keyframes q-leaf { from { transform: translate(0, calc(-12 * var(--fit-vh, 1vh))) rotate(0deg); } to { transform: translate(var(--dx), calc(112 * var(--fit-vh, 1vh))) rotate(var(--rot)); } }
@keyframes q-mist { from { transform: translateX(-25vw); } to { transform: translateX(25vw); } }
@keyframes q-rise { 0% { transform: translate(0, 0); opacity: 0; } 15% { opacity: var(--op); } 85% { opacity: var(--op); } 100% { transform: translate(var(--dx), -45vh); opacity: 0; } }
@keyframes q-twinkle { 0%,100% { opacity: .25; transform: scale(.6) rotate(0deg); } 50% { opacity: 1; transform: scale(1.1) rotate(45deg); } }
@keyframes q-barl { from { transform: translateX(-110%) rotate(-9deg); } to { transform: translateX(0) rotate(-9deg); } }
@keyframes q-barr { from { transform: translateX(110%) rotate(-9deg); } to { transform: translateX(0) rotate(-9deg); } }
@keyframes q-encmon { 0% { opacity: 0; transform: scale(.25) translateY(60px); filter: brightness(0); } 55% { opacity: 1; transform: scale(1.15); filter: brightness(0) drop-shadow(0 0 30px #fff); } 78% { filter: brightness(2.2); } 100% { opacity: 1; transform: none; filter: drop-shadow(0 12px 24px rgba(0,0,0,.7)); } }
@keyframes q-cardup { 0% { transform: rotateY(90deg) scale(.6); } 100% { transform: none; } }
.q-blank { width: min(118px, 26vw); aspect-ratio: 1100 / 1536; height: auto; padding: 0 12%; box-sizing: border-box; background: url(/duel/quest/blank.webp) center / 100% 100% no-repeat; filter: drop-shadow(0 12px 22px rgba(0,0,0,.65)) drop-shadow(0 0 14px rgba(246,200,95,.55)); animation: q-blank-idle 2.2s ease-in-out infinite; display: flex; align-items: center; justify-content: center; cursor: grab; touch-action: none; user-select: none; }
.q-blank span { font-family: Georgia, serif; font-weight: 900; font-size: 15px; line-height: 1.1; letter-spacing: 1px; color: #7A5A12; text-align: center; text-shadow: 0 0 6px rgba(255,246,200,.9); }
@keyframes q-blank-idle { 0%,100% { filter: drop-shadow(0 12px 22px rgba(0,0,0,.65)) drop-shadow(0 0 10px rgba(246,200,95,.4)); } 50% { filter: drop-shadow(0 12px 22px rgba(0,0,0,.65)) drop-shadow(0 0 22px rgba(255,236,160,.85)); } }
.q-blank.sealed { animation: q-glow .5s ease-in-out 3; }
.q-hint { text-align: center; font-size: 13px; font-weight: 800; letter-spacing: 1px; color: ${GOLD}; margin: 0; animation: q-hint 1.6s ease-in-out infinite; }
.q-lbl { font-family: Arial, sans-serif; font-size: 11px; font-weight: 800; letter-spacing: .24em; color: ${GOLD}; }
`;


/** 会話の場面。立ち絵・名前・吹き出し。押すと次の行。最後の行で onEnd */
/** 押すだけの感想。同じ場所では1回だけ聞く */
function Ask({ at }: { at: string }) {
    const K = 'duel:quest:ask:v1';
    const [st, setSt] = useState<'ask' | 'done' | 'gone'>(() => { try { return (JSON.parse(localStorage.getItem(K) || '[]') as string[]).includes(at) ? 'gone' : 'ask'; } catch { return 'ask'; } });
    if (st === 'gone') return null;
    const pick = (l: string) => {
        react('quest', at, l);
        try { const a: string[] = JSON.parse(localStorage.getItem(K) || '[]'); localStorage.setItem(K, JSON.stringify([...a, at])); } catch { /* 保存できなくても続く */ }
        setSt('done'); window.setTimeout(() => setSt('gone'), 1600);
    };
    return (
        <div data-ask={at} style={{ margin: '10px 0', padding: '10px 12px', borderRadius: 14, border: '1px solid rgba(246,200,95,.55)', background: 'rgba(11,9,7,.86)', textAlign: 'center' }}>
            {st === 'done' ? <div style={{ fontSize: 13, color: '#FFF8E2', padding: '6px 0' }}>ありがとう。作者に届いたよ。</div> : <>
                <div style={{ fontSize: 12.5, color: '#E8D9A8', marginBottom: 7 }}>ここまでどうだった？(押すだけ)</div>
                <div style={{ display: 'flex', gap: 6 }}>
                    {['おもしろい', 'ふつう', 'わかりにくい'].map(l => <button key={l} onClick={() => pick(l)} style={{ flex: 1, padding: '8px 2px', borderRadius: 10, border: '1px solid rgba(246,200,95,.7)', background: 'rgba(255,255,255,.06)', color: '#FFF8E2', fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{l}</button>)}
                </div>
            </>}
        </div>
    );
}
/** 後ろに何も無い所で始まる場面の背景(2026-12-11 本人の画面: 旅のはじまりの語りが、題の画面の上にかぶっていた) */
const TALK_BG: Record<string, string> = {};
/** 場面の絵: 台本の art に [何行めから, 絵]。mp4 は動く絵(音なし) */
const artAt = (id: string, i: number) => { let f = ''; for (const [n, a] of ST.art?.[id] || []) if (i >= n) f = a; return f ? `/duel/story/${f}` : ''; };
/** 映画の字幕の形で見せる場面(絵の中に本人がいるので 立ち絵を重ねない)。絵の名前のうしろの #drain = 色が抜ける、#back = 色が戻る */
/** 縦の画面では横が切れる。絵ごとに [地の文で見せる横の位置(%), 台詞で見せる位置]。話す人のほうへ 絵が動く。台本に @数字 があれば そちら */
const PAN: Record<string, [number, number]> = { m1: [46, 84], m2: [60, 70], m3: [50, 50], m4: [16, 48], m5: [12, 4], m6: [40, 40], j1: [34, 34], j2: [40, 40] };
const isFilm = (id: string, art: string) => !!art && (/^(maku_|first_|kai_|rail_|depart_)/.test(id) || /\/duel\/story\//.test(art));
/** 絵の無い場面は、その土地の絵をいっぱいに敷いて 話す人を立たせる(2026-12-23 本人「すごくいい　こういうのが人を引き付ける」: 絵いっぱいで話が進む形に、旅の会話ぜんぶをそろえた) */
const landArt = (id: string) => { if (id.startsWith('rail_')) return id.includes('kai') ? '/duel/arena/502.webp' : id.includes('gym') ? '/duel/arena/504.webp' : id.includes('steal') ? '/duel/arena/506.webp' : '/duel/arena/505.webp'; const m = /_([5-9])00/.exec(id) || /^v([5-9])00$/.exec(id), b = m ? +m[1] * 100 : (() => { try { return Number(JSON.parse(localStorage.getItem(KEY) || '{}').land) || 0; } catch { return 0; } })(); return b === 500 ? '/duel/arena/502.webp' : b > 500 ? `/quest/bg${b}.webp` : ''; };
const EN_STORY = STORY_EN as unknown as { cast: Record<string, string>; scenes: Record<string, string[]> };
export function Talk({ id, onEnd, manual }: { id: string; onEnd: () => void; /** 押すまで進まない(通し読みのページ。2026-12-24 本人「自動で再生しないでクリック再生で」) */ manual?: boolean }) {
    const lines = ST.scenes[id] || [];
    const [i, setI] = useState(0);
    const [shown, setShown] = useState(0);
    const line = lines[i];
    // 英語版(src/data/quest-story-en.json)。右上の English で切りかえ。選んだ言葉は first/Film.tsx と同じ鍵に残す
    const [en, setEn] = useState(false), [peek, setPeek] = useState(false);
    useEffect(() => { try { setEn(localStorage.getItem('duel:lang') === 'en'); } catch { /* 読めなければ日本語 */ } }, []);
    useEffect(() => { setPeek(false); }, [i]);
    // 横長の画面(PC)で 縦長の絵を画面いっぱいに広げると 顔が切れる(2026-12-24 本人「なおってないじゃん PCの画面適応」)。縦の絵は切らずに全体を出し、左右は ぼかした同じ絵で埋める
    const [wide, setWide] = useState(false), [tall, setTall] = useState('');
    useEffect(() => { const f = () => setWide(window.innerWidth > window.innerHeight * 1.15); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    const enT = en ? EN_STORY.scenes[id]?.[i] : undefined, tlen = line ? (enT || line[1]).length : 0;
    // 押さなくても進む。間は字の数で決める(first/Film.tsx と同じ)
    const go = useRef<() => void>(() => { /* 下で入れる */ }), full = !!line && shown >= tlen;
    useEffect(() => { if (!full || manual) return; const t = window.setTimeout(() => go.current(), 1000 + tlen * (enT ? 38 : 60)); return () => window.clearTimeout(t); }, [full, line, tlen, enT, manual]);
    // 消えた言葉を 自分で選んで取り戻す行(ST.say)。選ぶまで 文は出さない
    const sayAt = ST.say?.[id]?.find(s => s[0] === i);
    const [said, setSaid] = useState<number[]>([]), [ng, setNg] = useState<string[]>([]), [flash, setFlash] = useState(false);
    const ask = sayAt && !said.includes(i) ? sayAt : null, asking = !!ask;
    const pick = (w: string) => {
        if (!ask || flash) return;
        if (w !== ask[1]) { snd('tick', 0, { vol: .5 }); setNg(n => [...n, w]); return; }
        snd('level', 0, { vol: .7 }); snd('chime', 220, { vol: .45 });
        try { if (ask[4] && localStorage.getItem('duel:quest:mute:v1') !== '1') { const a = new Audio(`/duel/voice/w-${ask[4]}.mp3?v=2`); a.volume = .9; window.setTimeout(() => { a.play().catch(() => { /* 鳴らなくても進む */ }); }, 380); } } catch { /* 同上 */ }
        setFlash(true); window.setTimeout(() => { setFlash(false); setNg([]); setSaid(s => [...s, i]); }, 1900);
    };
    useEffect(() => {
        if (!line) return;
        setShown(0);
        if (asking) return;
        const t = window.setInterval(() => setShown(s => { if (s >= tlen) { window.clearInterval(t); return s; } return Math.min(tlen, s + (enT ? 2 : 1)); }), 28);
        return () => window.clearInterval(t);
    }, [i, line, asking, tlen, enT]);
    useEffect(() => { if (!lines.length) onEnd(); /* 場面が無ければ素通り */ }, [lines.length, onEnd]);
    useEffect(() => { filmSe(id, i); }, [id, i]);
    if (!line) return null;
    const [k, ja] = line, text = enT || ja, name = (enT && EN_STORY.cast[k]) || who(k);
    const own = artAt(id, i), [art0, tone] = (own || landArt(id)).split('#'), [art, at] = art0.split('@');
    const port = minatoAt(id, i);   // 港町の場面は 描きおろしの絵が動く(MinatoScene.tsx)
    const film = !!port || (!!art && (!own || isFilm(id, art))), stand = film && !own && !port;
    const tap = () => { if (ask) return; if (shown < text.length) { setShown(text.length); return; } if (i + 1 < lines.length) setI(i + 1); else onEnd(); };
    const opts = ask ? (() => { const a = [...ask[2]]; a.splice((i + id.length) % 3, 0, ask[1]); return a; })() : [], mv = own ? MOVIE[(art.split('/').pop() || '').split('.')[0]] : '';
    go.current = tap;
    return (
        <div data-talk={id} data-talk-art={art || undefined} onClick={tap} style={{ position: 'fixed', inset: 0, zIndex: 90, background: art ? '#0B0907' : TALK_BG[id] ? `linear-gradient(180deg, rgba(11,9,7,.25), rgba(11,9,7,.35) 45%, rgba(11,9,7,.92) 80%), center 40% / cover url(${TALK_BG[id]}), #0B0907` : 'linear-gradient(180deg, rgba(11,9,7,.55), rgba(11,9,7,.88) 70%)', backdropFilter: TALK_BG[id] ? undefined : 'blur(3px)', cursor: 'pointer', animation: 'q-fade .25s both' }}>
            {port ? <MinatoScene {...port} /> : art && (art.endsWith('.mp4')
                ? <video key={art} src={art} poster={art.replace('.mp4', '.webp')} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', animation: 'q-fade .5s both' }} />
                : <>{wide && tall === art && <img key={`b${art}`} data-talk-back src={art} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(.45)', transform: 'scale(1.15)' }} />}<img key={art} data-film={film ? tone || 'pan' : undefined} data-talk-fit={wide && tall === art ? 'whole' : undefined} src={art} alt="" onLoad={e => { const m = e.currentTarget; if (m.naturalHeight > m.naturalWidth * 1.1) setTall(art); }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: wide && tall === art ? 'contain' : 'cover', objectPosition: film ? `${at || (PAN[art.slice(12, 14)] || [50, 50])[k === 'narr' ? 0 : 1]}% ${/o\d\.webp/.test(art) ? 17 : 50}%` : undefined, transition: 'object-position 2.2s cubic-bezier(.4,0,.2,1)', animation: film ? `q-fade .9s both, q-pan 18s ease-in-out both${tone === 'drain' ? ', q-drain 2.6s .5s ease-in both' : tone === 'back' ? ', q-colorback 2.4s .5s ease-out both' : ''}` : 'q-fade .6s both' }} /></>)}
            {mv && <video key={mv} data-talk-movie src={mv} muted playsInline autoPlay preload="auto" onCanPlay={e => { e.currentTarget.style.opacity = '1'; }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0, transition: 'opacity .6s' }} />}
            {own && filmAir(art) && <Air key={`a${art}`} kind={filmAir(art)} />}
            {art && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,9,7,.1), rgba(11,9,7,.15) 50%, rgba(11,9,7,.9) 86%)' }} />}
            {ask && !flash && <div data-say onClick={e => e.stopPropagation()} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 3, padding: '80px 22px calc(env(safe-area-inset-bottom) + 26px)', background: 'linear-gradient(180deg, rgba(11,9,7,0), rgba(11,9,7,.9) 30%, #0B0907 62%)', textAlign: 'center', animation: 'q-in .45s both', cursor: 'default' }}>
                <div style={{ maxWidth: 420, margin: '0 auto' }}>
                    <div style={{ fontSize: 11.5, letterSpacing: 3, fontWeight: 900, color: GOLD }}>この土地から 消えた言葉</div>
                    <div style={{ margin: '6px 0 14px', fontSize: 26, fontWeight: 900, color: '#FFF8E2', textShadow: '0 2px 10px #000' }}>{ask[3]}</div>
                    {opts.map(w => { const no = ng.includes(w); return <button key={w} data-say-pick={w === ask[1] ? 'ok' : 'ng'} disabled={no} onClick={() => pick(w)} style={{ display: 'block', width: '100%', margin: '0 0 9px', padding: '13px 0', borderRadius: 14, border: `1.5px solid ${no ? 'rgba(255,255,255,.12)' : GOLD}`, background: no ? 'rgba(255,255,255,.04)' : 'rgba(30,22,10,.92)', color: no ? 'rgba(255,248,226,.3)' : '#FFF8E2', fontSize: 20, fontWeight: 800, letterSpacing: 1, fontFamily: 'inherit', cursor: 'pointer', textDecoration: no ? 'line-through' : undefined }}>{w}</button>; })}
                </div>
            </div>}
            {ask && flash && <div data-say-got style={{ position: 'absolute', inset: 0, zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'radial-gradient(ellipse 90% 40% at 50% 50%, rgba(11,9,7,.8), rgba(11,9,7,.15))', pointerEvents: 'none', animation: 'q-fade .25s both' }}>
                <b style={{ fontSize: 'clamp(40px, 13vw, 92px)', fontWeight: 900, color: '#FFF6DA', textShadow: '0 0 34px #FFC45A, 0 3px 0 #2A1A06', animation: 'q-in .5s cubic-bezier(.2,1.4,.4,1) both' }}>{ask[1]}</b>
                <span style={{ fontSize: 15, letterSpacing: 3, color: GOLD }}>{ask[3]}</span>
            </div>}
            {stand && faceOf(k, id) && <img key={k} data-talk-stand={k} src={faceOf(k, id)} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: '20%', height: '66%', maxWidth: '96%', objectFit: 'contain', filter: 'drop-shadow(0 14px 26px rgba(0,0,0,.7))', animation: 'q-in .35s cubic-bezier(.2,1.2,.4,1) both' }} />}
            {film && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '70px 24px calc(env(safe-area-inset-bottom) + 34px)', background: 'linear-gradient(180deg, rgba(11,9,7,0), rgba(11,9,7,.86) 46%, #0B0907)', textAlign: 'center' }}>
                <div style={{ maxWidth: 640, margin: '0 auto', minHeight: 118 }}>
                    <div style={{ height: 22, fontSize: 12.5, fontWeight: 900, letterSpacing: 3, color: GOLD }}>{k !== 'narr' ? name : ''}</div>
                    <div data-film-line style={{ fontSize: 'clamp(17px, 1.6vw + 8px, 23px)', lineHeight: 1.8, fontWeight: 700, color: '#FFF8E2', textShadow: '0 2px 10px #000, 0 0 3px #000', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'], textWrap: 'balance' }}>{text.slice(0, shown)}<span style={{ opacity: 0 }}>{text.slice(shown)}</span></div>
                    {enT && peek && <div data-talk-ja style={{ marginTop: 8, fontSize: 13, lineHeight: 1.7, color: '#C9BB94' }}>{ja}</div>}
                </div>
                <div style={{ fontSize: 11, color: GOLD, opacity: shown >= text.length ? 1 : 0, animation: 'q-hint 1.2s ease-in-out infinite' }}>▼</div>
            </div>}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxWidth: 460, margin: '0 auto', height: '100%', display: film ? 'none' : undefined }}>
                {faceOf(k, id) && <img key={k} src={faceOf(k, id)} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: 150, height: 'min(58%, calc(100% - 190px))', maxWidth: '90%', objectFit: 'contain', filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.7))', animation: 'q-in .35s both' }} />}
                <div style={{ position: 'absolute', left: 12, right: 12, bottom: 18, minHeight: 112, padding: '18px 18px 16px', borderRadius: 16, background: 'rgba(14,11,7,.94)', border: `2px solid ${GOLD}`, boxShadow: '0 10px 30px rgba(0,0,0,.6)' }}>
                    {k !== 'narr' && <div style={{ position: 'absolute', top: -15, left: 16, padding: '3px 14px', borderRadius: 99, background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 13, letterSpacing: 1 }}>{name}</div>}
                    <div style={{ fontSize: 16, lineHeight: 1.75, color: k === 'narr' ? '#E8D9A8' : '#FFF8E2', fontStyle: k === 'narr' ? 'italic' : undefined, minHeight: 56 }}>{text.slice(0, shown)}{enT && peek && <span data-talk-ja style={{ display: 'block', marginTop: 6, fontSize: 12.5, fontStyle: 'normal', color: '#C9BB94' }}>{ja}</span>}</div>
                    <div style={{ position: 'absolute', right: 14, bottom: 8, fontSize: 11, color: GOLD, opacity: shown >= text.length ? 1 : 0, animation: 'q-hint 1.2s ease-in-out infinite' }}>{i + 1} / {lines.length} ▼</div>
                </div>
            </div>
            {!ask && <span onClick={e => e.stopPropagation()} style={{ position: 'absolute', zIndex: 4, right: 12, top: 'calc(env(safe-area-inset-top) + 52px)', display: 'flex', gap: 6 }}>
                {enT && <span role="button" tabIndex={0} data-talk-peek onClick={() => setPeek(v => !v)} style={{ padding: '6px 10px', border: '1px solid rgba(255,248,226,.5)', background: 'rgba(7,5,12,.55)', color: '#FFF8E2', fontSize: 11, fontWeight: 700, letterSpacing: 1, cursor: 'pointer' }}>{peek ? '訳を消す' : '訳'}</span>}
                <span role="button" tabIndex={0} data-talk-lang onClick={() => { const v = !en; setEn(v); setShown(0); try { localStorage.setItem('duel:lang', v ? 'en' : 'ja'); } catch { /* 残せなくても切りかわる */ } }} style={{ padding: '6px 10px', border: '1px solid rgba(255,248,226,.5)', background: 'rgba(7,5,12,.55)', color: '#FFF8E2', fontSize: 11, fontWeight: 700, letterSpacing: 1, cursor: 'pointer' }}>{en ? '日本語' : 'English'}</span>
            </span>}
        </div>
    );
}

function Bar({ v, max, color, label }: { v: number; max: number; color: string; label: string }) {
    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, color: '#FFF6C8', letterSpacing: 1, marginBottom: 3, textShadow: '0 1px 3px #000' }}><span>{label}</span><span>{v} / {max}</span></div>
            <div style={{ height: 8, borderRadius: 99, background: 'rgba(0,0,0,.55)', border: '1px solid rgba(255,246,200,.35)', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(0, v / max) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${color}, #FFF6C8)`, transition: 'width .45s ease' }} />
            </div>
        </div>
    );
}

/** あそびかた。野原の NEXT を押すと開く */
const HOW: { t: string; d: string }[] = [
    { t: '歩いて、野生と出会う', d: '地図の行きたい所を押すか、下の矢印で歩く。草むら・水辺・岩場では、そこに住む野生が飛び出す。' },
    { t: '野生を追いつめる', d: '隊の3体が英単語を1枚ずつ持つ。数字が攻めの強さで、大きいほど難しい言葉。1枚選んで意味を当てると決まる。3手で倒せないと逃げられる。外した子は、その勝負では倒れる。' },
    { t: '賭ける', d: '手を余らせて倒すと、仲間にするか、もう1語に賭けるかを選べる。当てれば ことだまが増え、色違いに変わることもある。外すと逃げられる。' },
    { t: 'ジムやライバルとの戦い', d: '隊の先頭から3体で戦う。技を選ぶと英単語が1問出る。当てると技が決まり、外すと不発。相手の一撃が重くなる。強い技ほど問いも難しい。入れ替えは1手使う。相手を全部たおせば勝ち。ジムは3体、ライバルと白紙団は2体。' },
    { t: '技を覚える', d: 'Lv 3 で変化技(やけど・回復・しびれなど、属性ごとに違う)、Lv 7 で大技、Lv 12 でさらに強い技を覚える。戦いに出た子にも経験が入る。' },
    { t: '勝ったら仲間にする', d: '追いつめた子は、白い札で仲間になる。図鑑が1つ埋まる。' },
    { t: '鳴き声を聞く', d: '草むらの影の子は、英語の音声を聞いて正しい答えを選ぶと、戦わずに仲間にできる(Part 1・2 の形)。' },
    { t: '手紙を読む', d: '戦うたびに住人から手紙が1通届く。読んで問いに答える(Part 7 の形)。全部当てるとお礼に1体。' },
    { t: '相棒を育てる', d: '勝つと戦いに出た子みんなに経験が入る(控えは半分)。道に落ちている ことばの粒 を拾っても少し入る。Lv 5 と Lv 9 で進化。Lv が上がると体力と技の威力も増える。' },
    { t: '隊と控え', d: '戦うのは隊の3体。隊の子を押すと先頭になる。控えの子を押してから隊の子を押すと入れ替わる。' },
    { t: '属性の相性', d: '強い属性の技は 1.6倍、弱い属性の技は 0.65倍。技の札に「効果抜群」「いまひとつ」が出る。不利なら入れ替えよう。' },
    { t: 'ジムとバッジ', d: 'この土地で3種仲間にするとジムに挑める。勝つとバッジ試験(本番と同じ形の問題)。6割当てればバッジ、次の土地が開く。' },
    { t: 'ことば帳', d: '野原の「ことば帳」に、いま覚える語(デッキ)と、990語の 覚えた・練習中・まだ が土地ごとに並ぶ。押すと例文と声。' },
    { t: '王城の大試験', d: '5つの土地を回り、白紙団の団長を倒すと、本番と同じ200問の大試験。ここで出た点が、いまの実力。' },
];

export default function Quest({ judge, ids }: { judge: QC[][]; ids: Record<number, string[]> }) {
    primeDuelArt(['card-back', ...judge.flat().map(c => `card-${c.id}`)]);
    const all = judge.flat();
    const byId = (id: string) => all.find(c => c.id === id);

    const [view, setView] = useState<'title' | 'pick' | 'battle' | 'result' | 'field' | 'catch' | 'evolve' | 'dex' | 'exam' | 'end' | 'words' | 'slot' | 'tour'>('title');
    // 旅立ちの祝福: 物語の前に、祭壇の10連と言の葉スロットを先に遊ばせる(2026-12-10 本人「最初から盛沢山で全部経験させてからストーリー」)
    const [enc, setEnc] = useState<{ k: string; shy: boolean; land?: number; long?: boolean; /** 次の画面が立った。立ち位置へ動いて消える */ out?: boolean } | null>(null);   // 野生を押した瞬間の、出会いの場面
    /** ことば帳: 990語の表(開いたときだけ読む)、いま見ている帯、開いている語 */
    const [wl, setWl] = useState<{ i: string; w: string; j: string; b: number; p: string; l: string; lj: string }[] | null>(null);
    const [wTab, setWTab] = useState(500);
    const [wOpen, setWOpen] = useState<string | null>(null);
    const [wList, setWList] = useState(false);   // ことば帳: false=絵札の綴り(既定) / true=文字の一覧
    const openWords = () => {
        qc('q_words');
        setWTab(save?.land || save?.start || 500); setWOpen(null); setView('words'); window.scrollTo(0, 0);
        if (!wl) fetch('/quest/words.json').then(r => r.json()).then((d: { words: NonNullable<typeof wl> }) => setWl(d.words)).catch(() => setWl([]));
    };
    const openBook = (band: number) => {
        qc('q_book');
        if (!wl) fetch('/quest/words.json').then(r => r.json()).then((d: { words: NonNullable<typeof wl> }) => setWl(d.words)).catch(() => setWl([]));
        setBook(band);
    };
    /** 単語帳の1回が終わった: 経験を相棒へ。知らない語は戦いで「もう一度」に回す(progress の last=0) */
    const dailyNote = (done: string[], wait = 1600) => { if (!done.length) return; window.setTimeout(() => { sx('win'); show(`依頼 達成「${done[0]}」 ・ 宝箱が出た`); }, wait + 900); };   // 勝ちの音と重ならないよう 0.9秒 おくらせる
    const dailyReward = (r: Reward) => { if (r.k === 'xp' && save) { const { n, g } = grow(save, r.xp); persist(n); setGain(g); if (g.evo) setView('evolve'); } };
    const bookDone = (r: BookResult) => {
        setBook(null);
        if (!save) return;
        try {
            const p = JSON.parse(localStorage.getItem(PROG) || 'null') || { words: {} };
            p.words = p.words || {};
            for (const id of r.unknown) { const o = p.words[id] || { seen: 0, ok: [], miss: 0 }; o.last = 0; p.words[id] = o; }
            localStorage.setItem(PROG, JSON.stringify(p));
        } catch { /* 書けなくても経験は入る */ }
        const { n, g } = grow(save, r.xp);
        persist(n); setGain(g); sx('win'); if (g.evo) setView('evolve');   // 黙って絵と名前が変わっていた
        dailyNote(dailyAdd('book', r.known.length + r.unknown.length), 2400);
        show(r.lap ? `単語帳 ${r.band}章 第${r.lap}周 完了 ・ 経験 +${r.xp}` : `単語帳 ${r.known.length + r.unknown.length}語 ・ 経験 +${r.xp}`);
    };
    const [gain, setGain] = useState<{ xp: number; lv0: number; lv: number; evo: { from: string; to: string } | null; daily?: boolean } | null>(null);
    const [seed, setSeed] = useState(0);   // 草むらを探すたびに変わる
    /** 会話。then = 終わったあと。'view:field' / 'fight:gym:600' / 'talk:finale>view:end' のように > でつなげる */
    const [talk, setTalk] = useState<{ id: string; then?: string } | null>(null);
    /** バッジの試験(ジムリーダーの最後の技) */
    const [exam, setExam] = useState<Exam | null>(null);
    /** 英語をとばす(メニューで入れる)。戦いと試験に「とばす」が出て、押すと その場で勝ちになる。TOEIC 予想には何も入らない(2026-12-23 本人「ストーリーを確認したいので 英語の問題はスキップできるように 全部」) */
    const [skipOn, setSkipOn] = useState(false), [skipNow, setSkipNow] = useState(false);
    useEffect(() => { try { setSkipOn(localStorage.getItem('duel:quest:skip:v1') === '1'); } catch { /* 読めない時は 出さない */ } }, []);
    const [caught, setCaught] = useState<Caught | null>(null);
    const [resPick, setResPick] = useState<string | null>(null);   // 控えから隊へ入れる子(えらんでいる途中)
    const [res, setRes] = useState<Res | null>(null);   // 戦いのあとの結果の札
    const [bt, setBt] = useState<{ k: string; kind: Pend['kind']; land: number; shy: boolean; me: BUnit[]; foe: BUnit[]; owner: string; ask: (hard: 0 | 1 | 2, wordId?: string) => BQ | null } | null>(null);   // 戦い(3体・技・入れ替え)
    const [book, setBook] = useState<number | null>(null);
    // 野原: 地図の上と下に重ねる札の高さ。地図はこの間に主人公を置く(2026-12-11 地図を画面いっぱいに)
    const [padT, setPadT] = useState(110), [padB, setPadB] = useState(86);
    const obs = useRef<{ t?: ResizeObserver; b?: ResizeObserver }>({});
    const fieldTop = useCallback((el: HTMLDivElement | null) => { obs.current.t?.disconnect(); if (!el) return; const ro = new ResizeObserver(() => setPadT(Math.round(el.getBoundingClientRect().bottom))); ro.observe(el); obs.current.t = ro; }, []);
    const fieldBot = useCallback((el: HTMLDivElement | null) => { obs.current.b?.disconnect(); if (!el) return; const ro = new ResizeObserver(() => setPadB(Math.round(window.innerHeight - el.getBoundingClientRect().top))); ro.observe(el); obs.current.b = ro; }, []);
    const [daily, setDaily] = useState(false);   // 今日の依頼と宝箱   // 単語帳の周回を開いている章
    const [sk, setSk] = useState<{ k: string; shy: boolean; land: number; qs: SkQ[]; need: number; nl?: boolean; hunt?: { draw: (t: Tier) => SkQ; team: HuntUnit[]; hp: number; plus?: number; hot?: number } } | null>(null);   // 一騎(野生との短い勝負)
    // 入口が出て少ししたら、「はじめる」の先(祭壇とスロット)の部品を裏で読んでおく。押した瞬間に待たせない
    useEffect(() => {
        const go = () => { void loadTour(); void loadSlot(); };
        const t = window.setTimeout(go, 1200);
        return () => window.clearTimeout(t);
    }, []);
    useEffect(() => { if (view === 'field' && !wl) fetch('/quest/words.json').then(r => r.json()).then((d: { words: NonNullable<typeof wl> }) => setWl(d.words)).catch(() => setWl([])); }, [view, wl]);
    const [fled, setFled] = useState<string | null>(null);
    /** ことばの箱を開けたところ */
    const [box, setBox] = useState<{ w?: string; j?: string; l?: string; lj?: string; xp: number; n: number; evo: boolean } | null>(null);
    const [how, setHow] = useState(false);
    const [landsOpen, setLandsOpen] = useState(false);
    // 2026-12-25 本人「セーブするボタンみたいのないとね」: 勝負のたびに勝手に残してはいるが、見えないと不安。自分で押せて、押した時刻が見える
    const [savedAt, setSavedAt] = useState(0), [savedNow, setSavedNow] = useState(false);
    useEffect(() => { try { setSavedAt(Number(localStorage.getItem('duel:quest:savedAt:v1')) || 0); } catch { /* 読めなければ 出さない */ } }, []);
    const saveNow = () => {
        if (!save) return;
        const at = Date.now();
        try { localStorage.setItem(KEY, JSON.stringify(save)); localStorage.setItem('duel:quest:savedAt:v1', String(at)); } catch { return; }
        setSavedAt(at); setSavedNow(true); try { navigator.vibrate?.(20); } catch { /* 震えない端末 */ }
        window.setTimeout(() => setSavedNow(false), 1800);
    };
    /** 野原の引き出し(2026-12-09 本人「画面ごちゃごちゃしすぎ」): 地図を主役にして、ほかはボタンの奥へ */
    const [sheet, setSheet] = useState<null | 'team' | 'dex' | 'menu' | 'checker'>(null);
    const [todayOpen, setTodayOpen] = useState(false);   // 上の帯から移した「きょう」の引き出し
    // 土地の中の場所(2026-12-13 森の奥)。area = いまいる場所(その土地の最初の場所なら null)。been = 着いたことのある場所、got = 読んでもらった物
    const [area, setArea] = useState<number | null>(() => { try { return Number(localStorage.getItem(AREA_KEY)) || null; } catch { return null; } });
    /** 戦いの背景。森は 立っている場所ごとに ちがう絵 */
    const arenaBg = (l: number) => l !== 500 ? LAND_BG[l] || LAND_BG[500] : area && ARENA.has(area) ? `/duel/arena/${area}.webp` : '/study-monster/battle.webp';
    useEffect(() => { if (area && ARENA.has(area)) new Image().src = `/duel/arena/${area}.webp`; }, [area]);
    const [been, setBeen] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem(BEEN_KEY) || '[]'); } catch { return []; } });
    // 森の奥の仕掛け: 今日拾ったきのこ(日が変わると生える)と、灯した水晶の順
    const [picked, setPicked] = useState<string[]>(() => { try { const o = JSON.parse(localStorage.getItem(PICK_KEY) || '{}'); return o.day === today() ? o.ids || [] : []; } catch { return []; } });
    const [runes, setRunes] = useState<string[]>([]);
    // 森の遊び(forest.ts): もちもの・釣果・頼みごと。play = いま開いている遊び
    const [kit, setKit] = useState<Bag>(() => loadBag());
    const bountyRef = useRef('');   // いま戦っている おたずね者
    const [play, setPlay] = useState<null | { k: 'fish'; spot: number; d: ((t: Tier) => SkQ) | null } | { k: 'mine'; id: string } | { k: 'talk'; id: string } | { k: 'spell'; id: string }>(null);
    // 歩いていると起きる出来事(場所に入ったとき、ときどき)。school 魚の群れ / shiny 色違いの気配 / regrow きのこ・岩がもう一度
    const [evt, setEvt] = useState<null | { k: 'school' | 'shiny' | 'regrow'; area: number }>(null);
    const [round, setRound] = useState<Round>(() => loadRound());   // 森めぐり(今日の灯り)
    const [rdToast, setRdToast] = useState<null | { t: string; n: number; st: number; out?: boolean; k: number }>(null);
    const [ckToast, setCkToast] = useState<null | { t: string; more: number; st: number; k: number }>(null);   // チェッカーの知らせ(ほかの知らせを消さないよう、別の札)
    useEffect(() => { if (!ckToast) return; const t = window.setTimeout(() => setCkToast(null), 3600); return () => window.clearTimeout(t); }, [ckToast]);
    const [areaCard, setAreaCard] = useState<{ id: number; first: boolean; k: number } | null>(null);
    /** 行き先の板(どこに何があるか。行ける所へは ここから飛べる) */
    const [goBoard, setGoBoard] = useState(false);
    /** さがしている言葉(2026-12-14 物語: 言葉は野生が抱えている)。こわれた物にさわったとき その言葉をまだ持っていなければ ここに入り、次の野生が その言葉を抱えて出てくる */
    const [seek, setSeek] = useState<string | null>(null);
    useEffect(() => { try { setSeek(localStorage.getItem(SEEK_KEY) || null); } catch { /* 無い */ } }, []);
    const seekSet = (id: string | null) => { setSeek(id); try { if (id) localStorage.setItem(SEEK_KEY, id); else localStorage.removeItem(SEEK_KEY); } catch { /* 同上 */ } };
    useEffect(() => { if (!areaCard) return; const t = window.setTimeout(() => setAreaCard(null), 2600); return () => window.clearTimeout(t); }, [areaCard]);
    useEffect(() => { if (view !== 'field') setSheet(null); }, [view]);
    useEffect(() => { if (sheet !== 'team') setResPick(null); }, [sheet]);
    const [movie, setMovie] = useState(false);
    // 低い窓(ノートPCで窓を小さくしている人): 判定の1戦を1画面に収める。本人の窓 1024x532 で札と案内が切れていた(2026-12-07)
    const [short, setShort] = useState(false);
    useEffect(() => { const f = () => setShort(window.innerHeight < 720); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    // つかまえる: 白い札を指で投げて、野生を札に封じる
    const [cst, setCst] = useState<'aim' | 'fly' | 'seal' | 'done'>('aim');
    /** 弾いたあとの回転で当たった経験(仲間になった子に足す) */
    const [cbonus, setCbonus] = useState(0);
    const cCard = useRef<HTMLDivElement | null>(null);
    /** 仲間にする子の言葉(一騎で最後に当てた語)。札に刻む */
    const cWord = useRef<{ id: string; w: string; j: string } | null>(null);
    const cMon = useRef<HTMLImageElement | null>(null);
    const [el, setEl] = useState<El | null>(null);
    /** 相棒えらびで、いま見ている子(押すと下に詳しく出る。決めるのは下のボタン) */
    const [look, setLook] = useState<El>('fire');
    /** 力だめしの1戦の前に出す説明(2026-12-11 本人「battle も説明がないとイミフ」) */
    const [judgeHow, setJudgeHow] = useState(false);
    const [save, setSave] = useState<Save | null>(null);
    useEffect(() => { void preload(artOf(area || save?.land || 500)); }, [area, save?.land]);   // 表紙にいる間に いまの地図も読む
    useEffect(() => { if (view !== 'field') return; const t = window.setTimeout(() => nextArts(area || save?.land || 500).forEach(s => void preload(s)), 1500); return () => window.clearTimeout(t); }, [view, area, save?.land]);   // となりの地図を先に読む
    // 記録を読み終えるまで はじめの画面を出さない(2026-12-18 本人「スタート画像が一瞬だけ映るバグ」: 旅の続きの人にも、読みこみの間 はじめの絵が見えていた)
    const [boot, setBoot] = useState(false);
    const live = useMeter();   // TOEIC の予想(サイト全体で同じ数字)
    const [scoreOpen, setScoreOpen] = useState(false);
    // 霧の主(2026-12-22): fog = 開いている戦い('' は 7体の表)、weak = Part 5 の弱い型(その主が 地図に立つ)
    const [fog, setFog] = useState<string | null>(null), [weak, setWeak] = useState(''), fogJoin = useRef('');
    useEffect(() => { if (fog === null && huntPlays() >= 2) fetchP5().then(q => setWeak(weakest(typeRows(q)))).catch(() => { /* 取れなければ 日替わりで立つ */ }); }, [fog, view]);
    const fogWin = (w: FogWin) => { earnStones(w.stones); qc(`q_fog_win_${w.rank + 1}`); if (w.star === 3 && w.k && !(save?.party || []).includes(w.k)) fogJoin.current = w.k; };
    const fogClose = () => {
        setFog(null); const k = fogJoin.current; fogJoin.current = ''; if (!k || !save) return;
        cWord.current = null; const { n, g } = grow(save, 60, k); persist(n); setGain(g); resetCatch(); setCaught({ key: k, win: true, at: Date.now() }); setView('catch');
    };
    // 土地の子の表: 押している子 / さがしている子(草むらで出やすくなる)
    const [colPick, setColPick] = useState<string | null>(null);
    const [wantMon, setWantMon] = useState<string | null>(null);
    useEffect(() => { try { setWantMon(localStorage.getItem('duel:quest:want:v1')); } catch { /* 読めなくても続く */ } }, []);
    const seekMon = (k: string | null) => { setWantMon(k); try { if (k) localStorage.setItem('duel:quest:want:v1', k); else localStorage.removeItem('duel:quest:want:v1'); } catch { /* 同上 */ } };
    // 白い紙: 白紙団・回し台・ノルマの ごほうびは「まだ開いていない白い紙」。祠(祭壇)で開くと 言葉を抱えた子が出る(石10 = 紙1枚)
    const [paper, setPaper] = useState<{ n: number; why: string; k: number } | null>(null);
    /** 散らばった白い紙: 白紙団に勝ったあとの 弾く場面 */
    const [papers, setPapers] = useState<{ words: PaperWord[]; land: number; then?: string } | null>(null);
    // 毎日の最初に野原へ出た時: おかえりの画面(つづけて来た日数のごほうび・3つの目標の のび)。本人「毎日確実に開かせる」「目標と成長が分からないとやらない」(2026-12-23)
    const [okaeri, setOkaeri] = useState(false);
    useEffect(() => { if (view !== 'field' || !save) return; const t = window.setInterval(() => { if (!okaeriDue()) { window.clearInterval(t); return; } if (huntPlays() < 1) return; try { if (JSON.parse(localStorage.getItem(KEY) || '{}').tut) return; } catch { /* 読めなければ 前のとおり */ } /* 森の練習が終わるまで出さない(2026-12-25)。物語の入口を抜けた直後に 数字の画面をはさまない。野原で1度 戦ったあとに出す(2026-12-25) */ if (document.querySelector('[data-talk], [data-paper], [data-film-id], [data-badge-get], [data-trial], [data-fog], [data-hunt-seat], [data-tale], [data-tale-name], [data-sk-word], [data-sk-flee], [data-bt-msg]')) return; window.clearInterval(t); setOkaeri(true); }, 2500); return () => window.clearInterval(t); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [view, !!save]);
    // 練習の1段め: 自分で1体つかまえたら 2段めへ
    /** 道のコインに書く言葉: いまの土地の帯から。半分は もう取り戻した言葉(歩くだけで 見直しになる) */
    const coinWords = useMemo(() => { if (!wl || !save) return undefined; const b = bandFor(save, save.land || 500), ok = new Set(save.ok || []), band = wl.filter(x => x.b === b && !x.w.includes(' ') && x.w.length <= 11), mine = band.filter(x => ok.has(x.i)), rest = band.filter(x => !ok.has(x.i)).slice(0, 40); return [...mine.slice(-20), ...rest].map(x => ({ w: x.w, j: x.j.split(/[、,]/)[0] })); }, [wl, save?.land, save?.lvl, save?.ok?.length]);   // eslint-disable-line react-hooks/exhaustive-deps
    const [introSeen, setIntroSeen] = useState<string[] | null>(null);
    useEffect(() => { try { setIntroSeen(JSON.parse(localStorage.getItem(INTRO_KEY) || '[]')); } catch { setIntroSeen([]); } }, []);
    const introOk = (k: string) => { const n = [...new Set([...(introSeen || []), k])]; setIntroSeen(n); try { localStorage.setItem(INTRO_KEY, JSON.stringify(n)); } catch { /* 残せなくても進む */ } };
    useEffect(() => { if (save && save.tut === 1 && (save.party || []).length > (save.tutN ?? 99)) { qc('q_tut_catch'); persist({ ...save, tut: 2 }); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [save?.party?.length, save?.tut]);
    const givePaper = (n: number, why: string) => { earnStones(n * 10); qc('q_paper'); setPaper({ n, why, k: Date.now() }); };
    // 祠から戻った時: 新しく開いた紙があれば、その子の一族が 草むらに来ていると知らせる
    useEffect(() => {
        if (view !== 'field') return;
        try { const K = 'duel:quest:pulls:v1', now = readGacha().pulls || 0, was = Number(localStorage.getItem(K) || 0); if (now > was) { localStorage.setItem(K, String(now)); if (was > 0 || now > 0) window.setTimeout(() => show('紙から出た子の一族が 草むらに 出やすくなった'), 1200); } } catch { /* 読めなくても続く */ }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view]);
    const [norm, setNorm] = useState(10);   // 1日のノルマ(新しく取り戻す言葉)。実力の表で 5 / 10 / 20 から選ぶ
    useEffect(() => { setNorm(loadNorm()); }, []);
    // ノルマを越えた日は 1回だけ 石 +20(野原に戻った時に知らせる)
    useEffect(() => {
        if (view !== 'field' || sk || bt || enc) return;
        try { const K = 'duel:quest:normdone:v1', d = String(Math.floor((Date.now() + 9 * 3600e3) / 864e5)); if (newToday() >= norm && localStorage.getItem(K) !== d && huntPlays() >= 1) {   /* 最初の入口を抜けて 野原に出た直後は出さない(紙の祠へ寄り道して そのまま閉じる人が多かった 2026-12-25)。野原で1度 戦ったあとに出る */ localStorage.setItem(K, d); qc('q_norm_done'); window.setTimeout(() => { sx('win'); confetti('light', 70); givePaper(2, 'きょうの目標 達成！'); }, 900); } } catch { /* 数えられなくても続く */ }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view, norm, !sk && !bt && !enc]);
    // 判定の1戦
    const [bi, setBi] = useState(0);             // いまの点数帯(0〜4)
    const [ci, setCi] = useState(0);             // その帯の何枚目(0,1)
    const [phase, setPhase] = useState<'appear' | 'ask' | 'quiz' | 'hit' | 'miss' | 'turn' | 'spell' | 'spellres' | 'win'>('appear');
    const [order, setOrder] = useState<string[]>([]);
    const [pick, setPick] = useState<string | null>(null);
    const [ok, setOk] = useState<string[]>([]);
    const [miss, setMiss] = useState<string[]>([]);
    const [wildHp, setWildHp] = useState(10);
    const [myHp, setMyHp] = useState(20);
    const [hitMe, setHitMe] = useState(0);
    const [banner, setBanner] = useState<{ t: string; k: number } | null>(null);
    const [greet, setGreet] = useState<{ img: string; name: string; c: string; n: number } | null>(null);
    const [flash, setFlash] = useState(0);
    /** バッジを受け取る場面(2026-12-09 本人「ジムバッジ作ったの？勝ってもつまらない」) */
    const [badgeGot, setBadgeGot] = useState<{ land: number; then?: string } | null>(null);
    const [landIn, setLandIn] = useState<number | null>(null), [evoQ, setEvoQ] = useState<{ list: { from: string; to: string; lv: number }[]; go: () => void } | null>(null);   // 新しい土地に着く場面・控えの子の進化(Deluxe.tsx)
    /** ことばLv が上がった場面 */
    const [wlvUp, setWlvUp] = useState<{ from: number; to: number; all: number } | null>(null);
    /** 図鑑で開いている子 */
    const [dexPick, setDexPick] = useState<string | null>(null);
    const [p5, setP5] = useState<P5 | null>(null);
    const [p5pick, setP5pick] = useState<number | null>(null);
    const [mute, setMute] = useState(false);
    const audio = useRef<HTMLAudioElement | null>(null);
    /** 効果音(本編と同じ音)。音 OFF なら鳴らさない */
    const sx = (n: string) => { if (!mute) playSfx(n); };
    // モンスターの鳴き声は外した(2026-12-09 本人「鳴き声削除で」)。音のファイル・作る道具も消した。戻すなら git の履歴から
    // 曲: 野原は町の曲、判定と試練は対戦の曲。最初に押したときに鳴り始める(端末は操作の前に音を出せない)
    const want = useRef<string | null>(null);
    // 聞く問題(鳴き声・語り)の間は曲を止める。英語の音にかぶるため
    // 旅立ちの祝福の段。曲を段ごとに替える(スロットは台が自分の曲を鳴らすので止める)
    const [tourStep, setTourStep] = useState('gacha');
    const [slotLoud, setSlotLoud] = useState(false);   // 野原のスロットが自分の曲を鳴らしている間
    // 押したら必ず鳴る(2026-12-10 本人「すべてに適切に音がないと」)。自分で鳴らす台(スロット・はじく・祭壇)の中は除く
    useEffect(() => {
        const on = (e: MouseEvent) => {
            const t = e.target as Element | null;
            const b = (t?.closest?.('button, a, [role=button]') || (t?.matches?.('[data-sheet], [data-talk]') ? t : null)) as HTMLButtonElement | null;   // 引き出しの外を押して閉じる・会話を送るも鳴らす
            if (!b || b.disabled || (b.closest('[data-own-sfx]') && !b.closest('[data-tour-bar]'))) return;
            sx(b.matches('[data-start], [data-tour-next], [data-tour-play], [data-tour-story], .q-cta') ? 'select' : 'click');
        };
        document.addEventListener('click', on, true);
        return () => document.removeEventListener('click', on, true);
    });
    const listening = view === 'exam' && !!exam && exam.qs.some(q => q.au);
    /** はじく = 単語帳スロットの大当たり(2026-12-10 本人と決めた輪)。台の BONUS・RUSH・FEVER が終わった瞬間に3投。100枚めくって平均1.3回、0回は1割強(100枚×2000回の試算) */
    const [jack, setJack] = useState<{ foe: BUnit; team: BUnit[]; land: number; words?: PaperWord[] } | null>(null);
    /** 第2部「声の国」の開幕(Koe.tsx)。open = 声が消える夜〜遠吠え / after = 仲間にしたあとの引き */
    const [koe, setKoe] = useState<null | { act: KoeAct | 'after' | 'raiAfter' | 'otoAfter' | 'chikuAfter' | 'garanAfter' | 'hinoAfter' | 'koriAfter' | 'tale'; night?: boolean; then?: string }>(null), [koeQuiet, setKoeQuiet] = useState(false), koeAuto = useRef(false);
    useEffect(() => { want.current = mute || listening || koeQuiet ? null : talk && /^(yoru_|tegami_|maku_|boss_win|rival_lose)/.test(talk.id) ? 'r-steal' : talk && /^depart_/.test(talk.id) ? 'r-sea' : talk && talk.id === 'finale' ? 'r-open' : view === 'exam' ? (exam?.mode === 'badge' ? 'battle-3' : exam?.mode === 'awake' ? 'battle-7' : 'home') : view === 'title' ? 'battle-7' : view === 'tour' ? (tourStep === 'slot-loud' ? null : tourStep === 'pool' ? 'battle-5' : tourStep === 'end' ? 'victory' : tourStep === 'end-loop' ? 'battle-7' : 'home') : view === 'slot' ? (jack ? 'battle-5' : slotLoud ? null : 'home') : bt ? (bt.kind === 'boss' ? 'battle-4' : bt.kind === 'gym' ? 'battle-3' : bt.kind === 'wild' ? 'battle' : 'battle-2') : fog !== null ? 'battle-2' : sk ? 'battle' : badgeGot ? 'victory' : view === 'battle' ? 'battle-3' : 'home'; setBgm(want.current); }, [view, mute, listening, bt, sk, badgeGot, tourStep, slotLoud, jack, koeQuiet, talk]);
    useEffect(() => {
        const on = () => { loadSfx(); setBgm(want.current); };
        window.addEventListener('pointerdown', on); window.addEventListener('keydown', on);   // 矢印キーだけで歩く人にも 曲が鳴るように
        return () => { window.removeEventListener('pointerdown', on); window.removeEventListener('keydown', on); setBgm(null); };
    }, []);
    const started = useRef(0);
    const forceShiny = useRef(false);   // 確認用: ?shiny で野原の1体を必ず色違いに

    // 前に判定を済ませていれば、出発点の画面から
    useEffect(() => { setBoot(true); }, []);
    useEffect(() => {
        try {
            if (/[?&]reset\b/.test(window.location.search)) { localStorage.removeItem(KEY); window.history.replaceState(null, '', window.location.pathname); return; }   // 消さないと再読み込みのたびに旅が消えていた
            forceShiny.current = /[?&]shiny\b/.test(window.location.search);
            qc('q_open');
            const s0 = JSON.parse(localStorage.getItem(KEY) || 'null') as Save | null;
            if (s0 && s0.el && s0.start) {
                // 前の記録(fire-1 など)を図鑑の番号へ
                const s: Save = { ...s0, party: (s0.party || [LEADS[s0.el], WILD.id]).map(mid).filter((k, i, a) => MON[k] && a.indexOf(k) === i) };
                // 物語はどの点数でも第1章から(本人 2026-12-08「どのレヴェルでも物語はしっかりできるように」)。バッジがまだ無い前の記録は、はじまりの森へ戻す
                if (!s.full && s.start > 500 && !(s.badges || []).length) { s.full = true; s.land = 500; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 同上 */ } }
                setSave(s); setEl(s.el); setView('field');   // 2回目からは地図へ直行(2026-12-11 本人「個々の画面が全然だめ」)
                const c = JSON.parse(localStorage.getItem('duel:quest:caught:v1') || 'null') as Caught | null;
                if (c && MON[mid(c.key)] && c.at > (s.caughtAt || 0)) {
                    settle(s, c, JSON.parse(localStorage.getItem(PEND) || 'null') as Pend | null);
                } else if (/[?&]dex\b/.test(window.location.search)) setView('dex');
                else if (/[?&]back\b/.test(window.location.search)) setView('field');
                if (/[?&](back|dex)\b/.test(window.location.search)) window.history.replaceState(null, '', window.location.pathname);
            } else if (!/[?&]old\b/.test(window.location.search)) { window.location.replace('/word-duel/first'); return; }   // 初めての人は 最初の1分へ(first/First.tsx)。前のはじまり方は ?old
            setMute(localStorage.getItem('duel:quest:mute:v1') === '1');
        } catch { /* 無ければ最初から */ }
    }, []);
    /** 勝ち負けの後始末: 経験・進化・封じる・物語の続き。本編のデュエルから戻ったときと、地図の上の一騎のあとで、同じものを通す */
    const settle = (s: Save, c: Caught, pd: Pend | null) => {
        setFled(null);
                    const key = mid(c.key);
                    const had = (s.party || []).includes(key);
                    const kind = pd && mid(pd.key) === key ? pd.kind : 'wild';
                    const land = pd?.land || s.land || s.start;
                    localStorage.removeItem(PEND);
                    const beat = [...(s.beat || [])];
                    if (c.win && kind !== 'wild') beat.push(`${kind}${land}`);
                    // 野生は勝てば封じる。団長に勝つと、フダノヅチが言葉を取りもどして仲間になる。相棒の育ちと進化は grow
                    const shiny = c.win && kind === 'wild' && pd?.shiny && mid(pd.key) === key ? [...new Set([...(s.shiny || []), key])] : s.shiny;
                    // 毎日、最初の勝利は経験3倍
                    const first = c.win && s.day !== today();
                    const { n, g } = grow({ ...s, caughtAt: c.at, beat, shiny, day: first ? today() : s.day }, pd?.amt !== undefined && mid(pd.key) === key ? pd.amt : c.win ? (first ? 90 : 30) : 10, c.win && (kind === 'wild' || kind === 'boss') ? key : undefined);
                    const ev = g.evo;
                    if (c.win) qc(kind === 'wild' ? 'q_catch' : `q_win_${kind}`); else qc(`q_lose_${kind}`);
                    if ((n.party || []).length >= 6) qc('q_catch5');
                    localStorage.setItem(KEY, JSON.stringify(n)); setSave(n);
                    setGain({ ...g, daily: first });
                    if (c.win) dailyNote([...dailyAdd('win'), ...(kind === 'wild' && !had ? dailyAdd('catch') : [])], 2600);
                    if (g.lv > g.lv0) { const ld = n.party?.[0] || '', nw = learned(tOf(g.evo ? g.evo.from : ld), g.lv0, g.lv); if (nw.length) window.setTimeout(() => show(`${MON[ld]?.n || '相棒'}は「${nw.join('」「')}」を覚えた！`), 1500); }
                    const after = ev ? 'view:evolve' : 'view:field';
                    if (kind === 'wild') { if (c.win && had) { setView(ev ? 'evolve' : 'field'); window.setTimeout(() => show(`${MON[key].n}に勝った ・ 経験 +${g.xp}${first ? '(今日の最初 3倍)' : ''}`), 60); } else if (c.win) { resetCatch(); setCaught({ ...c, key }); setView('catch'); } else { setFled(key); setView(ev ? 'evolve' : 'field'); } }
                    else {
                        setView('field');
                        if (kind === 'gym') { if (c.win) setTalk({ id: 'exam_intro', then: `exam:${land}` }); else { setTalk(null); window.setTimeout(() => show(`${who(`g${land}`)}に押し返された`), 100); if (ev) setView('evolve'); } }
                        else if (kind === 'rival') { const w = c.win ? 'win' : 'lose'; setTalk({ id: ST.scenes[`rival_${land}_${w}`] ? `rival_${land}_${w}` : `rival_${w}`, then: after }); }
                        else if (kind === 'dan') { if (c.win) givePaper(1, '白紙団が 落としていった'); if (c.win && ST.scenes[`dan_${land}_win`]) setTalk({ id: `dan_${land}_win`, then: land === 700 ? after : `papers:${land}>${after}` }); else if (ev) setView('evolve'); }
                        else if (kind === 'boss') setTalk({ id: c.win ? 'boss_win' : 'boss_lose', then: c.win ? 'talk:finale>view:end' : after });
                    }
    };
    useEffect(() => { if (window.location.hostname === 'localhost') { const w = window as unknown as { __talk?: (id: string, then?: string) => void; __go?: (then: string) => void }; w.__talk = (id, then) => setTalk({ id, then }); w.__go = goNext; } });
    // 必殺技の詠唱に使う Part 5(自作模試8回分の240問から1問)
    useEffect(() => {
        if (view !== 'battle' || p5) return;
        fetch('/duel/reading.json').then(r => r.json()).then((d: { p5: P5[] }) => { const list = (d.p5 || []).filter(q => q.s.length < 170); if (list.length) setP5(list[Math.floor(Math.random() * list.length)]); }).catch(() => { /* 読めなければ詠唱なしで押し切る */ });
    }, [view, p5]);

    const say = (id: string) => {
        if (mute) return;
        try { audio.current?.pause(); const a = new Audio(`/duel/voice/w-${id}.mp3?v=2`); a.volume = .9; audio.current = a; a.play().catch(() => { /* 鳴らなくても進む */ }); } catch { /* 同上 */ }
    };
    // 知らせの帯は1枚ずつ。出会い・仲間になる儀式・進化の間は ためておき、終わってから出す(儀式に3枚かぶっていた 2026-12-22)
const hush = !!enc || !!koe || view === 'catch' || view === 'evolve', hushNow = useRef(hush); hushNow.current = hush;
    const [bq, setBq] = useState<string[]>([]);
    const show = (t: string) => { if (hushNow.current) setBq(q => q.includes(t) ? q : [...q, t].slice(-4)); else setBanner({ t, k: Date.now() }); };   // 歩いているときの手ごたえは すぐ返す
    useEffect(() => { if (hush || !bq.length) return; const t = window.setTimeout(() => { setBanner({ t: bq[0], k: Date.now() }); setBq(q => q.slice(1)); }, banner ? Math.max(350, bannerSec(banner.t) * 1000 - (Date.now() - banner.k)) : 350); return () => window.clearTimeout(t); }, [bq, hush, banner]);
    const [back, setBack] = useState<null | { w: string; j: string; n: number; fix?: { t: string; img: string }; k: number }>(null);   // 言葉を1つ取り戻した瞬間
    const card = judge[bi]?.[ci];

    // 札が出る
    useEffect(() => {
        if (view !== 'battle' || phase !== 'appear' || !card || judgeHow) return;
        say(card.id);
        setOrder(mix(card.choices)); setPick(null); setFly(null); setDrag(null); setAim(-1);
        const t = window.setTimeout(() => setPhase('ask'), 650);
        return () => window.clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view, phase, bi, ci, judgeHow]);

    // ── 指ではじく: 札をつかんで、上の意味の玉へ投げる。下へはらうと見送る(=知らない札としてデッキへ) ──
    const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
    const [fly, setFly] = useState<{ x: number; y: number; down?: boolean } | null>(null);
    const [aim, setAim] = useState(-1);
    const [wildHit, setWildHit] = useState(0);
    const from = useRef<{ x: number; y: number; t: number } | null>(null);
    const cardRef = useRef<HTMLDivElement | null>(null);
    const orbRefs = useRef<(HTMLButtonElement | null)[]>([]);
    /** 指の向きで、どの玉をねらっているか(上へ40px以上動かしたときだけ) */
    const aimOf = (dx: number, dy: number) => { if (dy > -40) return -1; const r = dx / -dy; return r < -0.32 ? 0 : r > 0.32 ? 2 : 1; };
    const throwAt = (i: number) => {
        if (phase !== 'ask' || !card || fly || i < 0 || !order[i]) return;
        const o = orbRefs.current[i]?.getBoundingClientRect(), c = cardRef.current?.getBoundingClientRect();
        const d = drag || { x: 0, y: 0 };
        setFly(o && c ? { x: d.x + (o.left + o.width / 2) - (c.left + c.width / 2), y: d.y + (o.top + o.height / 2) - (c.top + c.height / 2) } : { x: 0, y: -200 });
        setDrag(null); setAim(-1);
        window.setTimeout(() => answer(order[i]), 260);
    };
    const pass = () => {
        if (phase !== 'ask' || !card || fly) return;
        setFly({ x: (drag?.x || 0) * .5, y: 420, down: true }); setDrag(null); setAim(-1);
        window.setTimeout(dontKnow, 240);
    };
    const onDown = (e: React.PointerEvent) => {
        if (phase !== 'ask' || fly) return;
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        from.current = { x: e.clientX, y: e.clientY, t: Date.now() };
        setDrag({ x: 0, y: 0 });
    };
    const onMove = (e: React.PointerEvent) => {
        const f = from.current; if (!f) return;
        const x = e.clientX - f.x, y = e.clientY - f.y;
        setDrag({ x, y }); setAim(aimOf(x, y));
    };
    const onUp = (e: React.PointerEvent) => {
        const f = from.current; from.current = null; if (!f) return;
        const x = e.clientX - f.x, y = e.clientY - f.y, dt = Math.max(1, Date.now() - f.t);
        const quick = -y / dt > .5;   // 短く速いはじきも投げた扱い
        if (y < -70 || (quick && y < -25)) return throwAt(aimOf(x, Math.min(y, -41)));
        if (y > 70) return pass();
        setDrag(null); setAim(-1);
        if (Math.abs(x) < 8 && Math.abs(y) < 8 && card) say(card.id);
    };

    const mouse = typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const begin = (e: El) => {
        qc('q_pick');
        setEl(e); setView('battle'); setBi(0); setCi(0); setOk([]); setMiss([]); setWildHp(10); setMyHp(20); setPhase('appear'); setP5pick(null);
        started.current = Date.now();
        setJudgeHow(true);
    };
    const judgeGo = () => { qc('q_judge_how'); sx('click'); setJudgeHow(false); window.setTimeout(() => show(`野生の${WILD.name}が あらわれた！`), 50); };
    const dontKnow = () => { if (!card) return; setPick(null); landMiss(); };
    const combo = useRef(0);
    const $fx = (s: string) => (typeof document === 'undefined' ? null : document.querySelector(s));
    const answer = (c: string) => {
        if (!card || pick) return;
        qc('q_card1');
        setPick(c);
        if (c === card.ja) { combo.current += 1; const n = combo.current; window.setTimeout(() => strike($fx('[data-fx-me]'), $fx('[data-fx-foe]'), fxEl(el || ''), { power: n, text: n >= 2 ? `${n}連撃` : '命中' }), 40); sx('hit'); setOk(o => [...o, card.id]); setWildHp(h => Math.max(1, h - 1)); setWildHit(k => k + 1); setPhase('hit'); window.setTimeout(next, 1250); }
        else { window.setTimeout(() => setFly(null), 350); window.setTimeout(landMiss, 800); }
    };
    function landMiss() {
        if (!card) return;
        combo.current = 0; strike($fx('[data-fx-foe]'), $fx('[data-fx-me]'), 'thunder', { power: 2, text: '-2', hurt: true });
        sx('die'); setMiss(m => [...m, card.id]); setMyHp(h => Math.max(4, h - 2)); setHitMe(k => k + 1); setFly(null); setPhase('miss');
    }
    /** 次の札へ。帯の2枚目を終えたら、2枚とも見切れていれば上の帯へ。ちがえば判定はここまで */
    function next() {
        setPick(null);
        if (ci === 0) { setCi(1); setPhase('appear'); return; }
        // 外した札は miss に入っている(見切った札の流れでは miss は変わらない)
        const clear = !judge[bi].some(c => miss.includes(c.id));
        if (clear && bi < BANDS.length - 1) { setBi(bi + 1); setCi(0); setPhase('appear'); window.setTimeout(() => show(`${BANDS[bi + 1]} の札が来た`), 30); }
        else { setPhase('turn'); window.setTimeout(() => show(`${el ? PARTNERS[el].name : '相棒'}の番！`), 30); }
    }
    const startBand = () => {
        // 1枚でも外した最初の帯。全部見切れたら 900
        for (let i = 0; i < BANDS.length; i++) if (judge[i].some(c => miss.includes(c.id))) return BANDS[i];
        return BANDS[Math.min(bi, BANDS.length - 1)];
    };
    const toSpell = () => { if (p5) setPhase('spell'); else finish(false); };
    const castSpell = (i: number) => {
        if (p5pick !== null || !p5) return;
        sx(i === p5.a ? 'win' : 'die');
        setP5pick(i);
        setPhase('spellres');
    };
    function finish(spell: boolean) {
        qc('q_judge');
        setFlash(k => k + 1); setWildHp(0); setPhase('win');
        window.setTimeout(() => { burst($fx('[data-fx-foe]') || { x: window.innerWidth / 2, y: window.innerHeight * .3 }, fxEl(el || ''), 3, 'とどめ'); confetti(fxEl(el || '')); }, 60);
        const s: Save = { el: el as El, start: startBand(), ok, miss, at: Date.now(), spell, party: [LEADS[el as El], WILD.id], caughtAt: Date.now(), xp: 0, land: 500, full: true };
        try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できなくても続く */ }
        setSave(s);
        show(spell ? '必殺 ・ 詠唱成功！' : '押し切った！');
    }

    /** デッキ20枚: 外した札が先、残りは出発点の帯から */
    const bag = (s: Save) => {
        const out = s.miss.filter(id => byId(id));
        for (const id of ids[s.start] || []) { if (out.length >= 20) break; if (!out.includes(id) && !s.ok.includes(id)) out.push(id); }
        return out.slice(0, 20);
    };
    /** 本編へ: デッキと出発点を本編の記録に書く。見切った札は殿堂(糸)に。幕開けと練習は済んだ扱い */
    const writeProg = () => {
        if (!save) return;
        try {
            const p = JSON.parse(localStorage.getItem(PROG) || 'null') || { words: {}, placed: false, start: 0, bosses: [], deck: [], bench: [], loot: [] };
            for (const id of save.ok) { const o = p.words[id]; if (!o || !(o.ok || []).length) p.words[id] = { seen: (o?.seen || 0) + 1, ok: ['q0'], miss: o?.miss || 0 }; }
            // 本編がデッキと出発点を持っていれば、本編のを正とする(旅は覚えた語を足すだけ。上書きしない)
            if (!p.placed || !(p.deck || []).length) {
                const mine = bag(save);
                p.deck = [...mine, ...((p.deck || []) as string[]).filter(id => !mine.includes(id))].filter((id, i, a) => a.indexOf(id) === i && !save.ok.includes(id)).slice(0, 20);
                p.placed = true; p.start = Math.max(0, BANDS.indexOf(save.start));
            }
            localStorage.setItem(PROG, JSON.stringify(p));
            localStorage.setItem('duel:demo:seen:v1', '1');   // 練習(1分)は済ませない: 最初の対戦の前に本編が練習を出す
        } catch { /* 書けなくても本編は開く */ }
    };
    const go = () => { qc('q_town'); writeProg(); try { localStorage.setItem('duel:quest:town:v1', '1'); const k = save?.party?.[0]; if (k) localStorage.setItem('duel:quest:lead:v1', JSON.stringify({ art: monImg(k), name: MON[k]?.n })); } catch { /* 同上 */ } window.location.href = '/english/duel?town=1'; };
    /**
     * 相手の強さ。lv = 本編の塔の階(相手の札の重さと言葉の帯)、hp = 相手リーダーの体力(本編の既定は10)。
     * 強さの主役は札の重さ。体力は少しだけ足す(本編は「一試合を短く」で20→10にした経緯がある)。野生がいちばん軽く、団長がいちばん重い
     */
    const foeStrength = (kind: Pend['kind'], land: number): { lv: number; hp?: number } => {
        const i = Math.max(0, Math.min(4, Math.round((land - 500) / 100)));
        if (kind === 'gym') return { lv: 22 + i * 18, hp: 12 + i };
        if (kind === 'rival') return { lv: 16 + i * 18, hp: 11 + i };
        if (kind === 'dan') return { lv: i === 0 ? 5 : 22 + i * 18, hp: i === 0 ? 8 : 12 + i };   // 森の新入りは弱い。港からは、その土地のジムと同じ重さ
        if (kind === 'boss') return { lv: 96, hp: 16 };
        // 野生: 半分しか知らない人でも森で勝てる強さから(ボットの実測: 体力10・階4 だと5割の人が3戦3敗、体力7で2戦2勝だが10ターンかかった)
        return { lv: i === 0 ? 1 : 4 + i * 14, hp: 6 + i };
    };
    /** 野生に挑む: 本編のカードバトルへ。相棒が自分のリーダー、野生が相手のリーダー */
    /** 戦いに出す語の束。技の重さで問いの形が変わる(0 = 意味を3択 / 1 = 意味を4択 / 2 = 日本語から英語) */
    const mkAsk = (land: number): ((hard: 0 | 1 | 2, wordId?: string) => BQ | null) | null => {
        const words = wl || []; if (words.length < 20 || !save) return null;
        let prog: { words?: Record<string, { ok?: string[] }>; deck?: string[] } = {};
        try { prog = JSON.parse(localStorage.getItem(PROG) || '{}') || {}; } catch { /* 読めなければ空 */ }
        const pw = prog.words || {};
        const known = (id: string) => save.ok.includes(id) || (pw[id]?.ok || []).length > 0;
        const by = new Map(words.map(x => [x.i, x]));
        const sh = <T,>(a: T[]) => a.map(x => ({ x, r: Math.random() })).sort((u, v) => u.r - v.r).map(u => u.x);
        const deck = (prog.deck && prog.deck.length ? prog.deck : bag(save)).filter(id => !known(id) && by.has(id));
        const band = (ids[wb(land)] || []).filter(id => !known(id) && by.has(id));
        const rest = (ids[wb(land)] || []).filter(id => by.has(id));
        const picks = [...sh(deck), ...sh(band), ...sh(rest)].filter((id, k, a) => a.indexOf(id) === k).slice(0, 40);
        if (picks.length < 4) return null;
        // 知ってる語を多め・新しい語を少し(2026-12-09 本人「知らない単語ばかりだと攻撃もできないし離脱する。知っている単語だけでもだめ。その仕組みがカギ」)
        // 新しい語 35% / 知ってる語 65%。知ってる語は、前に外した語 → この土地の語 → ほか の順。知ってる語が3つ未満のうちは新しい語だけ
        const fresh = picks.filter(id => !known(id));
        // 外した語は、当てるまで戻ってくる(2026-12-09 本質: 外して終わりでは覚えない)。最後の結果が外れの語。前の save.miss は最初の判定の名残なので使わない
        const retry = sh(Object.keys(pw).filter(id => (pw[id] as { last?: number })?.last === 0 && by.has(id)));
        const old = [ ...sh((ids[wb(land)] || []).filter(id => by.has(id) && known(id))), ...sh(words.filter(w => known(w.i)).map(w => w.i))].filter((id, k, a) => a.indexOf(id) === k).slice(0, 40);
        let n = 0, o = 0, r = 0;
        const pick1 = () => (retry.length && Math.random() < .3) ? retry[r++ % retry.length] : (old.length >= 3 && (fresh.length === 0 || Math.random() < .65)) ? old[o++ % old.length] : (fresh.length ? fresh[n++ % fresh.length] : picks[n++ % picks.length]);
        // 同じ語が続かない: 直近8問に出た語は飛ばす(2026-12-09 本人「ベンダーばっかでてくる」)
        const recent: string[] = [];
        const next = () => { let id = pick1(); for (let t = 0; t < 12 && recent.includes(id); t++) id = pick1(); return id; };
        return (hard, wordId) => {
            const x = (wordId && by.get(wordId)) || by.get(next())!;
            recent.push(x.i); if (recent.length > 8) recent.shift();
            const pool = words.filter(y => y.b === x.b && y.i !== x.i), same = pool.filter(y => y.p === x.p);
            const others = farFrom(x, [...sh(same), ...sh(pool)], hard === 0 ? 2 : 3);
            const fr = !known(x.i), again = retry.includes(x.i);
            if (hard === 2) return { id: x.i, prompt: x.j, tag: again ? 'もう一度 ・ 英語では？' : fr ? 'NEW ・ 英語では？' : '英語では？', choices: sh([x.w, ...others.map(y => y.w)]), answer: x.w, word: x.w, ja: x.j, line: x.l, lineJa: x.lj, rev: true, fresh: fr };
            return { id: x.i, prompt: x.w, tag: again ? 'もう一度 ・ 意味は？' : fr ? 'NEW ・ 意味は？' : '意味は？', choices: sh([x.j, ...others.map(y => y.j)]), answer: x.j, word: x.w, ja: x.j, line: x.l, lineJa: x.lj, fresh: fr };
        };
    };
    const unitOf = (k: string, lv: number, shiny = false): BUnit => ({ id: k, name: MON[k]?.n || '', img: monImg(k), type: tOf(k), el: MON[k]?.el || '', color: MON[k]?.c || GOLD, lv, shiny, word: wordOf(save?.carve, k), base: baseOf(MON[k]?.m) });
    /** 相手の隊。野生は1体。ジムは3体(最後が切り札)、ライバルと白紙団は2体、団長は3体 */
    const foeTeam = (k: string, kind: Pend['kind'], land: number, shiny: boolean): BUnit[] => {
        const i = Math.max(0, BANDS.indexOf(land)), base = 1 + 2 * i, pool = poolOf(land).filter(x => x !== k);
        // 森のジムは切り札を1つ下げる(2026-12-09 検証の席 scripts/duel-gym-sim.mts: 正解7割・最短で 炎61/水35/草59% → 案Eで 79/63/80%)
        // 水を選んだ人だけ、森のジムの1・2体目を ヨツリ(闇)・ワタリム(風) に。1体目のピリヌク(雷)が水に強すぎた(検証の席: 水 64% → 80%、炎・草は 79% のまま)
        if (kind === 'gym' && land === 500 && save?.el === 'water' && pool[2]) return [unitOf(pool[1], base + 1), unitOf(pool[2], base + 1), unitOf(k, base + 2)];
        if (kind === 'gym') return [unitOf(pool[0] || k, base + 1), unitOf(pool[1] || k, base + 1), unitOf(k, base + (land === 500 ? 2 : 3))];
        if (kind === 'rival') return [unitOf(pool[2] || pool[0] || k, base), unitOf(k, base + 2)];
        if (kind === 'dan') return i === 0 ? [unitOf(k, 1)] : [unitOf(pool[3] || pool[0] || k, base), unitOf(k, base + 1)];
        if (kind === 'boss') return [unitOf(DAN_MON, 10), unitOf(pool[0] || DAN_MON, 11), unitOf(k, 13)];
        return [unitOf(k, lvOf(startXp(k)) + (MON[k]?.m.rarity === 'legend' ? 3 : MON[k]?.m.rarity === 'myth' ? 4 : 0), shiny)];
    };
    const fight = (k: string, kind: Pend['kind'] = 'wild', land?: number, shiny = false) => {
        const L = land || (save ? fieldCur : 500);
        const ask = mkAsk(L);
        if (!ask || !save || !MON[k]) { fightOld(k, kind, land, shiny); return; }
        writeProg(); qc(kind === 'wild' ? 'q_fight' : `q_fight_${kind}`);
        const owner = kind === 'gym' ? who(`g${L}`) : kind === 'rival' ? who('kai') : kind === 'dan' ? who('dan') : kind === 'boss' ? who('boss') : '';
        const me = (save.party || []).slice(0, 3).map(x => unitOf(x, lvOf(xpIn(save, x)), (save.shiny || []).includes(x)));
        setEnc(null); setBt({ k, kind, land: L, shy: shiny, me, foe: foeTeam(k, kind, L, shiny), owner, ask });
    };
    /** 戦いのあと: 当てた語と外した語を本編の記録へ。出た子(先頭のほか)にも経験。あとは settle */
    const [refight, setRefight] = useState<{ k: string; kind: Pend['kind']; land: number; shy: boolean } | null>(null);
    useEffect(() => {
        if (!refight || !save) return;
        const a = refight; setRefight(null);
        if (view === 'evolve') return;   // 負けで進化したら、進化の場面を先に見せる(上に戦いを重ねない)
        setTalk(null); window.setTimeout(() => fight(a.k, a.kind, a.land, a.shy), 120);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refight, save]);
    const btDone = (win: boolean, right: string[], wrong: string[], used: string[], downed: number[] = [], left = 1) => {
        const cur = bt; if (!cur || !save) return;
        cWord.current = null;   // 前の一騎の言葉を、別の子に刻まない
        const words: ResWord[] = [];
        try {
            const p = JSON.parse(localStorage.getItem(PROG) || 'null');
            {   // この戦いのことば(結果の札に出す)。書き込む前の状態で 初めて/外していた を決める
                const pw: Record<string, { ok?: string[]; last?: number }> = p?.words || {}, by = new Map((wl || []).map(x => [x.i, x]));
                const r = [...new Set(right)], w = [...new Set(wrong)].filter(id => !r.includes(id));
                for (const id of r) { const x = by.get(id); if (!x) continue; const was = save.ok.includes(id) || (pw[id]?.ok || []).length > 0; words.push({ w: x.w, j: x.j, k: pw[id]?.last === 0 || wrong.includes(id) ? 'again' : was ? 'ok' : 'new' }); }
                for (const id of w) { const x = by.get(id); if (x) words.push({ w: x.w, j: x.j, k: 'miss' }); }
                const order = { new: 0, again: 1, miss: 2, ok: 3 } as const; words.sort((a, b) => order[a.k] - order[b.k]);
            }
            if (p) {
                p.words = p.words || {}; const mark = `q${today()}`;
                right.forEach(id => { const o = p.words[id] || { seen: 0, ok: [], miss: 0 }; o.seen = (o.seen || 0) + 1; o.ok = [...new Set([...(o.ok || []), mark])]; o.last = 1; p.words[id] = o; });
                wrong.forEach(id => { const o = p.words[id] || { seen: 0, ok: [], miss: 0 }; o.seen = (o.seen || 0) + 1; o.miss = (o.miss || 0) + 1; o.last = 0; p.words[id] = o; });
                localStorage.setItem(PROG, JSON.stringify(p));
            }
        } catch { /* 書けなくても続く */ }
        earnStones(new Set(right).size);   // 当てた語1つで石1つ(ガチャ /word-duel/gacha の石)
        const party = save.party || [];
        const mxp: Record<string, number> = Object.fromEntries(party.map(x => [x, xpIn(save, x)]));
        // 経験の配り方(本人 2026-12-08「経験値の振り分けとかもてきとーなのはしってる」):
        //   倒した相手1体ごとに 8 + 相手のLv x 7。人が連れている相手は1.5倍。負けても、倒した分は入る(最低6)
        //   戦いに出た子は全部、控えの子は半分。毎日の最初の勝ちは3倍
        const first = win && save.day !== today();
        const base = Math.max(6, Math.round(downed.reduce((a, lv) => a + 8 + lv * 7, 0) * (cur.kind === 'wild' ? 1 : 1.5)));
        const total = base * (first ? 3 : 1);
        const rows: ResRow[] = [];
        for (const x of party) {
            const fought = used.includes(x), add = fought ? total : Math.round(total / 2), x0 = mxp[x];
            const got = learned(tOf(x), lvOf(x0), lvOf(x0 + add));
            const row: ResRow = { id: x, add, x0, x1: x0 + add, fought, got };
            rows.push(row);
            if (x !== party[0]) {   // 先頭の子は settle の grow が足す(進化もそこで)
                mxp[x] = x0 + add;
                // 先頭でない子も、段の境目を越えたらその場で進化する(それまでは先頭に出すまで進化しなかった)
                const st = MON[x]?.m.stage || 1, to = nextStage(x);
                if (to && EVO[st] && lvOf(mxp[x]) >= EVO[st] && !party.includes(to)) { row.evo = to; mxp[to] = Math.max(mxp[x], mxp[to] || 0); delete mxp[x]; }
            }
        }
        const party2 = party.map(x => rows.find(r => r.id === x)?.evo || x);
        const L = cur.land, isNew = win && cur.kind === 'wild' && !party.includes(mid(cur.k));
        const cnt = trail(L) + (isNew && MON[mid(cur.k)]?.m.land === L && !party.some(p => MON[p]?.m.line === MON[mid(cur.k)]?.m.line) ? 1 : 0);
        const hasBadge = (save.badges || []).includes(L);
        const next = cur.kind === 'gym' ? (win ? '次は バッジ試験。受かればバッジ' : '草むらで勝つと 隊が育つ。強くなって、もう一度ジムへ')
            : hasBadge ? (L === 900 ? '次は 王城の奥へ' : '次は 道しるべから、次の土地へ')
                : cnt < UNLOCK ? `次は 草むら・水辺・岩場で、あと${UNLOCK - cnt}種 仲間にする。そろったらジムに挑戦だ` : `次は ジムの${who(`g${L}`)}に挑戦だ`;
        const carve = save.carve;   // 刻んだ言葉は外した(古いセーブの値はそのまま持ち回るだけ)
        const go = () => { setRes(null); settle({ ...save, party: party2, mxp, carve, shiny: rows.reduce((sh, r) => (r.evo ? keepShiny(sh, r.id, r.evo) : sh), save.shiny) }, { key: cur.k, win, at: Date.now() }, { kind: cur.kind, land: cur.land, key: cur.k, shiny: cur.shy, amt: rows[0]?.add }); /* 刻んだ言葉は勝利の札の中で見せる */ };
        // 結果の札を読んでいる間に閉じても、勝ちが消えないように先に書いておく(「つづける」で settle が上書きする 2026-12-22)
        if (win && cur.kind !== 'wild') { try { localStorage.setItem(KEY, JSON.stringify({ ...save, party: party2, mxp: rows[0] && !rows[0].evo ? { ...mxp, [rows[0].id]: rows[0].x1 } : mxp, beat: [...new Set([...(save.beat || []), `${cur.kind}${cur.land}`])] })); } catch { /* 書けなくても続く */ } }
        setBt(null); setEnc(null);
        const near = !win && left <= .35 ? Math.max(1, Math.round(left * 100)) : undefined;
        const retry = !win ? () => { go(); setRefight({ k: cur.k, kind: cur.kind, land: cur.land, shy: cur.shy }); } : undefined;
        const ld = rows[0], lv1 = ld ? lvOf(ld.x1) : 0, up = ld && nextStage(ld.id), ev = ld ? EVO[MON[ld.id]?.m.stage || 1] : 0, bdg = `/duel/quest/badge-${L}.webp`;
        const tease = up && ev > lv1 && ev - lv1 <= 2 ? { text: `あと${ev - lv1}レベルで、進化する`, img: monImg(up), shadow: true } : cur.kind === 'gym' ? { text: '次は、バッジ試験', img: bdg, shadow: true } : hasBadge ? { text: L === 900 ? '王城の奥へ' : `${LANDS[BANDS.indexOf(L) + 1]?.name || ''}への道が ひらいている` } : cnt < UNLOCK ? { text: `あと${UNLOCK - cnt}種で、ジムに挑戦`, img: bdg, shadow: true } : { text: 'ジムに挑戦できる', img: bdg, shadow: true };
        setRes({ win, first, total, rows, next, go, words, near, retry, tease });
        dailyNote([...dailyAdd('right', new Set(right).size), ...dailyAdd('fresh', words.filter(x => x.k === 'new').length)], 900);
    };
    // 手元の確認用: 歩かずに戦いを開く(localhost だけ)
    // 画面の検査(2026-12-09 本人「PC画面だとみきれてる。100人いるんだから誰かしら気づかないと」): 本番に出す前に、決まった5つの大きさで各場面を開き、これが返す物が0であること
    useEffect(() => { if (typeof window === 'undefined' || window.location.hostname !== 'localhost') return; (window as unknown as { __fit?: () => { vw: number; vh: number; out: string[] } }).__fit = () => {
        const vw = window.innerWidth, vh = window.innerHeight, out: string[] = [];
        // 重なって出ている場面(戦い・一騎・引き出し)は、その中だけを見る。いちばん手前の固定の層
        const root = document.querySelector<HTMLElement>('[data-skirmish]') || document.querySelector<HTMLElement>('[data-battle]') || document.querySelector<HTMLElement>('[data-sheet]') || document.body;
        root.querySelectorAll<HTMLElement>('button, a, [data-bt-msg], [data-sk-word], [data-bt-word]').forEach(el => {
            const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
            const name = (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().replace(/s+/g, ' ').slice(0, 24);
            if (r.right > vw + 1 || r.left < -1) out.push(`横にはみ出し: ${name}`);
            else if (root !== document.body && r.bottom > vh + 1) out.push(`下に切れる: ${name}`);
            if (r.height < 40 && el.tagName === 'BUTTON' && r.width < 40) out.push(`小さい(${Math.round(r.width)}x${Math.round(r.height)}): ${name}`);
        });
        if (document.documentElement.scrollWidth > vw + 1) out.push(`ページが横に ${document.documentElement.scrollWidth - vw}px はみ出す`);
        return { vw, vh, out };
    }; }, []);
    useEffect(() => { if (typeof window !== 'undefined' && window.location.hostname === 'localhost') { const w = window as unknown as { __fight?: typeof fight; __evo?: (from: string, to: string) => void; __catch?: (k: string) => void; __exam?: (l: number) => void }; w.__fight = fight; w.__exam = startExam; (w as unknown as { __meet?: (k: string, land?: number) => void }).__meet = (k: string, land = 500) => meet(k, false, land); (w as unknown as { __badge?: (l: number) => void }).__badge = l => { setBadgeGot({ land: l }); }; (w as unknown as { __awake?: unknown }).__awake = startAwake; (w as unknown as { __cry?: unknown }).__cry = startCry; (w as unknown as { __letter?: unknown }).__letter = startLetter; (w as unknown as { __box?: (i: number) => void }).__box = i => openBox(500, i); w.__catch = k => { resetCatch(); setCaught({ key: k, win: true, at: Date.now() }); setView('catch'); }; w.__evo = (from, to) => { setGain({ xp: 0, lv0: 8, lv: 9, evo: { from, to } }); setView('evolve'); }; } });
    const fightOld = (k: string, kind: Pend['kind'] = 'wild', land?: number, shiny = false) => {
        writeProg(); qc(kind === 'wild' ? 'q_fight' : `q_fight_${kind}`);
        // 本編の対戦に、相棒と相手の顔と名前を渡す。ジム・ライバル・団員は「〇〇の〜」
        const lead = save?.party?.[0] || (el ? LEADS[el] : 'm001');
        const b = land || save?.land || save?.start || 500;
        const owner = kind === 'gym' ? who(`g${b}`) : kind === 'rival' ? who('kai') : kind === 'dan' ? who('dan') : kind === 'boss' ? who('boss') : '';
        try {
            const lv = save ? lvOf(xpIn(save, lead)) : 1, edge = edgeOf(lead, k), st = foeStrength(kind, b);
            localStorage.setItem('duel:quest:fight:v1', JSON.stringify({ me: { art: monImg(lead), label: `${MON[lead]?.n || ''} Lv${lv}` }, foe: { art: monImg(k), label: `${owner ? `${owner}の` : shiny ? '色違いの' : ''}${MON[k]?.n || ''}`, key: k }, lv: st.lv, hp: (st.hp || 10) + (edge < 0 ? 2 : 0), meHp: hpOfLv(lv) + (edge > 0 ? 2 : 0) + (kind === 'wild' && b === 500 ? 2 : 0), kind, shiny, flv: kind === 'wild' ? lvOf(startXp(k)) : undefined, at: Date.now() }));
            localStorage.setItem(PEND, JSON.stringify({ kind, land: b, key: k, shiny } satisfies Pend));
        } catch { /* 渡せなければ本編の顔で */ }
        window.location.href = `/english/duel?from=quest&wild=${k}`;
    };
    /** 野生を押す → 出会いの場面(1.5秒) → 本編の対戦 */
    /** 一騎に出す語: いま覚える20枚でまだの語 → この土地の帯でまだの語 → この土地の語 */
    const buildQs = (land: number, n: number): SkQ[] => {
        const words = wl || []; if (words.length < 20 || !save) return [];
        let prog: { words?: Record<string, { ok?: string[] }>; deck?: string[] } = {};
        try { prog = JSON.parse(localStorage.getItem(PROG) || '{}') || {}; } catch { /* 読めなければ空 */ }
        const pw = prog.words || {};
        const known = (id: string) => save.ok.includes(id) || (pw[id]?.ok || []).length > 0;
        const by = new Map(words.map(x => [x.i, x]));
        const sh = <T,>(a: T[]) => a.map(x => ({ x, r: Math.random() })).sort((u, v) => u.r - v.r).map(u => u.x);
        const deck = (prog.deck && prog.deck.length ? prog.deck : bag(save)).filter(id => !known(id) && by.has(id));
        const band = (ids[wb(land)] || []).filter(id => !known(id) && by.has(id));
        const rest = (ids[wb(land)] || []).filter(id => by.has(id));
        const all = [...sh(deck), ...sh(band), ...sh(rest)].filter((id, k, a) => a.indexOf(id) === k);
        // 戦いと同じ混ぜ方: 知ってる語を多め、新しい語を少し(3問なら新1・知2、5問なら新2・知3)。知ってる語が足りなければ新しい語で埋める
        const freshIds = all.filter(id => !known(id));
        // 知ってる語の順(2026-12-18): 前に外した語 → 星がきょう育つ語(1〜2個で きょうはまだ) → ほかの語。もう星3つの語は いちばん後ろ(同じ語ばかり出さない)
        const st = loadStars();
        const oldIds = [...sh(Object.keys(pw).filter(id => (pw[id] as { last?: number })?.last === 0 && by.has(id))), ...sh(Object.keys(st).filter(id => by.has(id) && canGrow(st, id))), ...sh((ids[wb(land)] || []).filter(id => by.has(id) && known(id) && starsIn(st, id) < 3)), ...sh((ids[wb(land)] || []).filter(id => by.has(id) && known(id)))].filter((id, k, a) => a.indexOf(id) === k);
        // 新しい語の割合は人で変える: この土地の言葉を 8割がた知っていそうな人と、きょうのノルマがまだの人には多め。半分も知らなそうな人には少なめ
        const chance = live && !live.m.thin ? knowChance(live.m.theta, wb(land)) : .65, behind = newToday(st) < norm;
        const share = chance >= .8 ? .6 : chance < .5 ? .25 : behind ? .5 : .35;
        const nNew = Math.max(1, Math.round(n * share)), nOld = Math.min(oldIds.length, n - nNew);
        // 並び: 知ってる語 → 新しい語 → … (勝ちに要る数を当てる前に、新しい語が必ず1つは出る)
        const fq = freshIds.slice(0, n - nOld), oq = oldIds.slice(0, nOld), picks: string[] = [];
        while (picks.length < n && (fq.length || oq.length)) { const p = picks.length % 2 === 1 ? (fq.shift() ?? oq.shift()) : (oq.shift() ?? fq.shift()); if (p) picks.push(p); }
        for (const id of all) { if (picks.length >= n) break; if (!picks.includes(id)) picks.push(id); }
        return picks.map(id => {
            const x = by.get(id)!;
            return { id, word: x.w, ja: x.j, choices: mix([x.j, ...wrongJa(words, x)]), line: x.l, lineJa: x.lj, fresh: !known(id) };
        });
    };
    /** 駆け引き(Hunt.tsx)で配る言葉。段 0 = 知ってる語 / 1 = この土地の新しい語・前に外した語 / 2 = 1つ上の帯。同じ勝負の中では同じ語を出さない */
    /** 連の熱(2026-12-18): 連が4つ続くごとに、野生が出す言葉が 1つ上の帯に上がる。外すと連が切れて この土地の帯に戻る。
     *  はじめの判定は全員500で、知っている人には customer や absent しか出ず 作業になっていた。当て続ける人ほど 自分の限界の言葉に早く着く */
    const heatBand = (land: number) => { let n = 0; try { n = Number(JSON.parse(localStorage.getItem('duel:quest:chain:v1') || '{}').n) || 0; } catch { /* 読めなければ 0 */ } return BANDS[Math.min(BANDS.length - 1, Math.max(0, BANDS.indexOf(wb(land))) + Math.min(4, Math.floor(n / 4)))]; };
    const huntDraw = (land: number, hot?: number): ((t: Tier) => SkQ) | null => {
        const words = wl || []; if (words.length < 60 || !save) return null;
        let pw: Record<string, { ok?: string[]; last?: number }> = {};
        try { pw = JSON.parse(localStorage.getItem(PROG) || '{}')?.words || {}; } catch { /* 読めなければ空 */ }
        const known = (id: string) => save.ok.includes(id) || (pw[id]?.ok || []).length > 0, missed = (id: string) => pw[id]?.last === 0;
        const b = hot && hot > wb(land) ? hot : wb(land), up = BANDS[Math.min(BANDS.length - 1, BANDS.indexOf(b) + 1)], heated = b > wb(land), low = BANDS[Math.max(0, BANDS.indexOf(b) - 1)];
        const all = mix(words), ok = all.filter(x => known(x.i) && !missed(x.i)), band = all.filter(x => x.b === b && !known(x.i));
        // 知ってる語がまだ少ないうちは、この土地と500の帯の語で埋める
        // 星つきの言葉(自分の武器)を 先に配る。育て中の言葉と 極めた言葉を 混ぜて出す(極めた言葉は 使えるのがごほうび)
        const st = loadStars(), mine = all.filter(x => starsIn(st, x.i) > 0);
        const want = seek && starsIn(st, seek) === 0 ? all.filter(x => x.i === seek) : [];   // さがしている言葉は どの手でも 最初に出る
        const pools: Record<Tier, typeof words> = heated ? {
            0: [...want, ...all.filter(x => x.b === low && !known(x.i)), ...all.filter(x => x.b === low)],
            1: [...want, ...band, ...all.filter(x => x.b === b)],
            2: [...want, ...all.filter(x => x.b === up && !known(x.i)), ...all.filter(x => x.b === up)],
        } : {
            0: [...want, ...mine, ...ok, ...all.filter(x => x.b === 500), ...band],
            1: [...want, ...mix([...all.filter(x => missed(x.i) && x.b <= b).slice(0, 4), ...band.slice(0, 8)]), ...band, ...all.filter(x => x.b === b)],
            2: [...want, ...all.filter(x => x.b === up && !known(x.i)), ...all.filter(x => x.b === up)],
        };
        const out = new Set<string>();
        return t => {
            const x = pools[t].find(y => !out.has(y.i)) || all.find(y => !out.has(y.i)) || all[0]; out.add(x.i);
            return { id: x.i, word: x.w, ja: x.j, choices: mix([x.j, ...wrongJa(words, x)]), line: x.l, lineJa: x.lj, fresh: !known(x.i), band: x.b };
        };
    };
    /** 草むらで飛び出した → 出会いの場面(1.3秒) → 地図の上でそのまま一騎。問題が作れないときだけ、前のとおり本編の対戦へ */
    const meet = (k: string, shy: boolean, land: number, tough = false) => {
        if (enc || sk || bt) return;
        qc('q_meet'); setFled(null); cWord.current = null;
        if (seek && starsIn(loadStars(), seek) === 0) { const sp = SPELLS.find(x => x.w === seek); if (sp) window.setTimeout(() => show(`この野生が 「${sp.before}」を動かす言葉を 抱えている`), 300); }
        const had = (save?.party || []).includes(k);
        const unseen = !(save?.party || []).some(p => MON[p]?.m.line === MON[k]?.m.line);   // 系統ごと図鑑にまだいない
        if (!mute) snd('grass-cast', 0, { vol: .5 }); /* 草がゆれる音。前の音は 殴られたように聞こえた */ setEnc({ k, shy, land, long: unseen });
        setTimeout(() => {
// 草むらの野生は、前の短い勝負(先に2問)。本人 2026-12-08「野生のバトルは前の方がよかった」。技と入れ替えの戦いは、ジム・ライバル・白紙団・団長・伝説だけ
            // 名無しの子(2026-12-09): 森で、まだ封じていない子との2回目の勝負から。名前を呼べるまで出る
            let nl = false;
            if (land === 500 && !had) { try { const o = JSON.parse(localStorage.getItem(NL_KEY) || '{}'); if (!o.done && (o.n || 0) >= 1) nl = true; else if (!o.done) localStorage.setItem(NL_KEY, JSON.stringify({ n: (o.n || 0) + 1 })); } catch { /* 書けなくても続く */ } }
            // 駆け引き(2026-12-12)。名無しの子と、メニューで前の3択を選んだ人は前の一騎のまま
            const hot = heatBand(land), draw = nl || oldWild() ? null : huntDraw(land, hot);
            if (draw && save) {
                const team = (save.party || []).slice(0, 3).map(x => ({ id: x, name: MON[x]?.n || '', img: monImg(x), el: MON[x]?.el || '', color: MON[x]?.c || GOLD, lv: lvOf(xpIn(save, x)), edge: edgeOf(x, k), shiny: (save.shiny || []).includes(x) }));
                let plus = 0;
                if (team.length && land === 500 && (shy || tough || MON[k]?.m.rarity !== 'common')) { const b = loadBag(); if (has(b, 'whistle') > 0) { plus = 1; const nb = give(b, { whistle: -1 }); setKit(nb); saveBag(nb); } }   // 追い風の笛: 手ごわい相手にだけ吹く
                if (team.length) { writeProg(); qc('q_fight'); setSk({ k, shy, land, qs: [], need: 0, hunt: { draw, team, plus, hot: hot > wb(land) ? hot : undefined, hp: tough ? BOUNTY.hp : huntPlays() < 2 || team.length < 3 ? HUNT_HP.first : had ? HUNT_HP.had : MON[k]?.m.rarity === 'common' ? HUNT_HP.fresh : HUNT_HP.rare } }); setEnc({ k, shy, land, long: unseen, out: true }); return; }
            }
            const qs = buildQs(land, had ? 1 : nl ? 5 : 3);
            if (qs.length >= (had ? 1 : 3)) { writeProg(); qc(nl ? 'q_nameless' : 'q_fight'); setSk({ k, shy, land, qs, need: had ? 1 : nl ? 3 : 2, nl }); setEnc({ k, shy, land, long: unseen, out: true }); }
            else fight(k, 'wild', land, shy);
        }, unseen ? 2150 : 1500);
    };
    /** 森めぐり: 森で何かをやりとげた。はじめての種類なら灯りがつく。灯りの数だけ石を上乗せ */
    const deed = (k: Deed) => {
        const r = loadRound(), fresh = !r.lit.includes(k), lit = fresh ? [...r.lit, k] : r.lit, n = lit.length, whole = fresh && n >= DEEDS.length && !r.full;
        const nr: Round = { ...r, lit, full: r.full || whole }; saveRound(nr); setRound(nr);
        earnStones(n + (whole ? ROUND_FULL : 0));
        if (whole) { const nb = give(loadBag(), { sachet: 1 }); setKit(nb); saveBag(nb); qc('q_round_full'); window.setTimeout(() => { sx('win'); confetti('light', 60); }, 300); }
        else if (fresh) qc(`q_round_${n}`);
        window.setTimeout(() => setRdToast({ t: whole ? '7つ ぜんぶ灯った ・ かおり袋' : fresh ? `${DEEDS.find(d => d.id === k)?.t} の灯り` : '森めぐり', n, st: n + (whole ? ROUND_FULL : 0), k: Date.now() }), fresh ? 900 : 500);
    };
    /** 野生に負けた: 最後の灯りが1つ消える(7つそろった日は消えない) */
    const douse = () => { const r = loadRound(); if (!r.lit.length || r.full) return; const nr = { ...r, lit: r.lit.slice(0, -1) }; saveRound(nr); setRound(nr); window.setTimeout(() => setRdToast({ t: '負けて 灯りが1つ消えた', n: nr.lit.length, st: 0, out: true, k: Date.now() }), 3200); };
    const caughtRef = useRef(kit.caught || 0);
    useEffect(() => { const c = kit.caught || 0; if (c > caughtRef.current) deed('fish'); caughtRef.current = c;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kit.caught]);
    useEffect(() => { if (!rdToast) return; const t = window.setTimeout(() => setRdToast(null), 3400); return () => window.clearTimeout(t); }, [rdToast]);
    /** 当てた語・外した語を、単語の記録に入れる(野生の勝負と釣りで使う) */
    const markWords = (right: string[], wrong: string[]) => {
        try {
            const p = JSON.parse(localStorage.getItem(PROG) || 'null');
            if (p) {
                p.words = p.words || {}; const mark = `q${today()}`;
                right.forEach(id => { const o = p.words[id] || { seen: 0, ok: [], miss: 0 }; o.seen = (o.seen || 0) + 1; o.ok = [...new Set([...(o.ok || []), mark])]; o.last = 1; p.words[id] = o; });
                wrong.forEach(id => { const o = p.words[id] || { seen: 0, ok: [], miss: 0 }; o.seen = (o.seen || 0) + 1; o.miss = (o.miss || 0) + 1; o.last = 0; p.words[id] = o; });
                localStorage.setItem(PROG, JSON.stringify(p));
            }
        } catch { /* 書けなくても続く */ }
    };
    const skDone = (win: boolean, right: string[], wrong: string[], qs?: SkQ[], extra?: HuntExtra) => {
        const cur = sk && qs ? { ...sk, qs, shy: !!extra?.shiny } : sk; if (!cur || !save) return;
        { const lq = cur.qs.find(q => q.id === right[right.length - 1]); cWord.current = win && lq ? { id: lq.id, w: lq.word, j: lq.ja } : null; }
        markWords(right, wrong);
        if (seek && right.includes(seek)) { const sp = SPELLS.find(x => x.w === seek && !spellFixed(kit, x.id)), w = cur.qs.find(x => x.id === seek)?.word || ''; seekSet(null); qc('q_seek_got'); const j = cur.qs.find(x => x.id === seek)?.ja || ''; window.setTimeout(() => { sx('win'); setBack({ w, j, n: starCount().any, fix: sp ? { t: sp.before, img: spellImg(sp.id, false) } : undefined, k: Date.now() }); }, 5200); }
        earnStones(new Set(right).size + (extra?.stones || 0) + (extra?.dug || 0));   // 当てた語1つで石1つ + 賭けに勝った分
        if (extra?.stones) qc('q_bet_win');
        if (bountyRef.current && bountyRef.current === cur.k) {   // 今日のおたずね者
            if (win) { const d = dropOf(MON[cur.k]?.m.type || ''), b0 = loadBag(), nb = { ...give(b0, { [d]: BOUNTY.drops, bait: 2 }), bountyDay: today(), bounties: (b0.bounties || 0) + 1 }; setKit(nb); saveBag(nb); earnStones(BOUNTY.stones); qc('q_bounty_win'); deed('bounty'); window.setTimeout(() => { sx('win'); show(`おたずね者を倒した ・ ことだま +${BOUNTY.stones} ・ ${THINGS[d].name} ${BOUNTY.drops}つ ・ えさ 2つ`); }, 5400); }
            else douse();
            bountyRef.current = '';
        } else
        if (win && cur.land === 500) {   // 森: 勝つと素材を落とす。色違いは ぬしの証
            const d = dropOf(MON[cur.k]?.m.type || ''); let nb = give(loadBag(), { [d]: 1 }); if (cur.shy) nb = give(nb, { proof: 1 });
            setKit(nb); saveBag(nb); window.setTimeout(() => show(`${THINGS[d].name}${cur.shy ? ' と ぬしの証' : ''} を手に入れた`), 3600); deed('win');
        } else if (!win && cur.land === 500) douse();
        if (cur.nl && win) { try { localStorage.setItem(NL_KEY, JSON.stringify({ done: 1 })); } catch { /* 同上 */ } qc('q_nameless_win'); }
        setSk(null); setEnc(null);
        dailyNote([...dailyAdd('right', new Set(right).size), ...dailyAdd('fresh', cur.qs.filter(q => q.fresh && right.includes(q.id)).length)], 3200);
        const add = win ? (save.day !== today() ? 90 : 30) : lossXp(new Set(right).size);   // 勝ちは settle と同じ量。負けは 当てた言葉の分だけ増える
        // 隊にいる子と同じ種に勝って、その子がこの勝負で進化したとき: 進化前の名前のままだと「まだ持っていない子」と数えられ、もう1体増えていた
        const team2 = shareTeam(save, add), at = (save.party || []).indexOf(cur.k), key = at >= 0 && !(team2.party || []).includes(cur.k) ? (team2.party || [])[at] || cur.k : cur.k;
        settle(team2, { key, win, at: Date.now() }, { kind: 'wild', land: cur.land, key, shiny: cur.shy, ...(win ? {} : { amt: add }) });
    };
    /** 会話のあとの行き先。'view:field' / 'fight:gym:600' / 'exam:600' / 'talk:finale>view:end' */
    /** 旅立ちの祝福(Tour.tsx)へ。終わったら物語 */
    const startTour = () => { qc('q_tour'); window.scrollTo(0, 0); setTourStep('gacha'); setView('tour'); };
    const endTour = () => { setView('title'); setTalk({ id: 'intro', then: 'view:pick' }); };
    const goNext = (then?: string) => {
        if (!then) return;
        const [head, ...rest] = then.split('>');
        const [a, b, c] = head.split(':');
        const tail = rest.join('>') || undefined;
        if (a === 'view') setView(b as typeof view);
        else if (a === 'talk') { if (b.startsWith('yoru_')) markSeen(b); setTalk({ id: b, then: tail }); return; }
        else if (a === 'fight' && el) {
            const L = Number(c);
            const k = b === 'gym' ? GYM_ACE[L] : b === 'rival' ? rivalMon(el, L) : b === 'dan' ? DAN_MON : b === 'boss' ? BOSS_MON : '';
            if (k) fight(k, b as Pend['kind'], L);
        } else if (a === 'exam') startExam(Number(b));
        else if (a === 'land' && save) { const n = { ...save, land: Number(b) }; try { localStorage.setItem(KEY, JSON.stringify(n)); localStorage.removeItem(AREA_KEY); } catch { /* 書けなくても続く */ } setSave(n); setSeed(x => x + 1); setSheet(null); setArea(null); setPlay(null); }
        else if (a === 'enter') { setLandIn(Number(b)); return; }   // 着いた土地の題と影を見せてから、land へ
        else if (a === 'wild') fight(b);
        else if (a === 'papers') { void openPapers(Number(b), tail); return; }
        else if (a === 'goto') window.setTimeout(() => document.querySelector<HTMLElement>('[data-goto]')?.click(), 500);   // 地図の「つぎ」へ そのまま歩きだす
        if (tail) goNext(tail);
    };
    /** 紙の言葉: その土地の語から5つ。前に外した語を先に、意味のかぶる語は入れない */
    /** 弾く場面に出す言葉の札。間違えた語を3つまで先に、あとはその土地の語。日本語が重ならない10語 */
    const flickWords = (all: NonNullable<typeof wl>, land: number): PaperWord[] => {
        const cut = (j: string) => j.replace(/[（(][^）)]*[）)]/g, '').split(/[、,;；・]/).map(x => x.trim()).filter(Boolean), miss = new Set(save?.miss || []);
        const pool = all.filter(x => x.b === wb(land) && x.w.length <= 13).sort(() => Math.random() - .5).sort((x, y) => Number(miss.has(y.i)) - Number(miss.has(x.i)));
        const out: PaperWord[] = [], used = new Set<string>();
        for (const x of pool) { const js = cut(x.j); if (!js.length || js.some(q => used.has(q)) || (miss.has(x.i) && out.length >= 3)) continue; js.forEach(q => used.add(q)); out.push({ id: x.i, en: x.w, ja: js[0] }); if (out.length === 10) break; }
        return out;
    };
    const flickHit = (id: string) => { paperGot.current++; say(id); markWords([id], []); markStar(id, true); };
    /** 白紙団に勝ったあとの 弾く場面。個人アプリの弾く場面(Flick)をそのまま使う(2026-12-22 本人「コードそのまま使えばいいじゃん」) */
    const openPapers = async (land: number, then?: string) => {
        let all = wl; if (!all) { try { all = (await fetch('/quest/words.json').then(x => x.json())).words as NonNullable<typeof wl>; setWl(all); } catch { goNext(then); return; } }
        const out = flickWords(all, land); if (out.length < 3) { goNext(then); return; }
        qc('q_papers'); paperGot.current = 0; setPapers({ words: out, land, then });
    };
    const paperGot = useRef(0);
    // 弾く場面の絵は、手前の台詞の間に先に取っておく(始まった時に真っ黒だった 2026-12-22)
    useEffect(() => {
        const m = /^dan_(\d+)_win$/.exec(talk?.id || ''); if (!m) return; const L = +m[1];
        [...['circle', 'gem', 'orb', 'pin', 'portal', 'ring', 'shield', 'weak', 'ice', 'sheet'].map(n => `/duel/flick/${n}.webp`), L === 500 ? '/duel/arena/501.webp' : LAND_BG[L], ...[DAN_MON, ...(save?.party || []).slice(0, 3)].map(monImg)].forEach(u => { new Image().src = u; });
    }, [talk?.id]); // eslint-disable-line react-hooks/exhaustive-deps
    const papersDone = (r: CapRes) => { const p = papers, got = paperGot.current, st = JACK_STONES[r.slot] + got * 5; setPapers(null); earnStones(st); qc(`q_papers_${got}`); goNext(p?.then); window.setTimeout(() => show(got ? `言葉を ${got}つ 取り返した ・ ことだま +${st}` : `ことだま +${st}`), 300); };
    const endTalk = () => { const t = talk; if (t) qc(`q_story_${t.id}`); setTalk(null); goNext(t?.then); };
    /** 一度だけ見せる場面 */
    const seenIt = (k: string) => (save?.seen || []).includes(k);
    const markSeen = (k: string) => setSave(s => { if (!s) return s; const n = { ...s, seen: [...(s.seen || []), k] }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 同上 */ } return n; });
    const scene = (id: string, then?: string, once = true) => { if (once) markSeen(id); setTalk({ id, then }); };

    /** 問題の束を読む(1回だけ) */
    const loadPacks = async () => {
        const [r, l] = await Promise.all([readPack<Reading>('/duel/reading.json'), readPack<Listen>('/quest/listen.json')]);
        return { r, l };
    };
    /** まだ出していない問題から1つ(全部出したら、また最初から) */
    const freshOf = <T extends { k: string }>(a: T[]): T => { const d = save?.qdone || []; const f = a.filter(x => !d.includes(x.k)); return mix(f.length ? f : a)[0]; };
    const persist = (n: Save) => { try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 保存できなくても続く */ } setSave(n); };
    /** 当てたことのある語の数(全990語のうち) */
    const wordsAll = (sv: Save | null) => {
        if (!sv || !wl) return 0;
        let pw: Record<string, { ok?: string[] }> = {};
        try { pw = JSON.parse(localStorage.getItem(PROG) || 'null')?.words || {}; } catch { /* 読めなければ空 */ }
        let n = 0; for (const w of wl) if ((sv.ok || []).includes(w.i) || (pw[w.i]?.ok || []).length > 0) n++;
        return n;
    };
    // 野原に戻った時に ことばLv が上がっていたら、上がった場面を出す(戦い・結果・会話の最中は待つ)
    useEffect(() => {
        if (view !== 'field' || !save || !wl || bt || sk || res || enc || talk || exam || badgeGot || landIn || evoQ || wlvUp || book || daily) return;
        const all = wordsAll(save), lv = wordLv(all);
        if (save.wlv === undefined) { persist({ ...save, wlv: lv }); return; }
        if (lv > save.wlv) setWlvUp({ from: save.wlv, to: lv, all });
    }, [view, save, wl, bt, sk, res, enc, talk, exam, badgeGot, landIn, evoQ, wlvUp, book, daily]);   // eslint-disable-line react-hooks/exhaustive-deps
    // 団長に勝った人が野原に立つと、声が消える夜が始まる(1度だけ自動。途中で離れたら、王城に立つコルリから)
    const koeNight = (act: KoeAct = 'open') => { if (!save) return; koeAuto.current = true; const n = { ...save, land: 900 }; try { localStorage.setItem(KEY, JSON.stringify(n)); localStorage.removeItem(AREA_KEY); } catch { /* 書けなくても続く */ } setSave(n); setArea(null); setPlay(null); setSheet(null); const s = KOE_STORY.find(x => x.act === act)!; qc(`q_${s.qc}_start`); setKoe({ act, night: !(n.seen || []).includes(s.seen) }); };
    useEffect(() => {
        if (koeAuto.current || view !== 'field' || !save || !(save.beat || []).includes('boss900') || koe || bt || sk || res || enc || talk || exam || badgeGot || wlvUp || book || daily || paper || papers || play || sheet) return;
        const s = koeNext(save.party); if (!s || (save.seen || []).includes(s.seen)) return;   // まだ見ていない次の話があれば、開いた時に始まる
        const t = window.setTimeout(() => koeNight(s.act), 1400); return () => window.clearTimeout(t);
    });   // 野原が落ち着くまで待つ
    const koeDraw = useCallback(async () => { const { l } = await loadPacks(), d = save?.qdone || [], a = mix(l.p2); return [...a.filter(x => !d.includes(x.k)), ...a.filter(x => d.includes(x.k))].slice(0, 5); }, [save?.qdone]);   // eslint-disable-line react-hooks/exhaustive-deps
    const raiDraw = useCallback(async () => { const { l } = await loadPacks(), d = save?.qdone || [], a = mix(l.p34); return [...a.filter(x => !d.includes(x.k)), ...a.filter(x => d.includes(x.k))].slice(0, 3); }, [save?.qdone]);   // eslint-disable-line react-hooks/exhaustive-deps
    const otoDraw = useCallback(async () => {
        const all: OtoQ[] = await fetch('/quest/oto.json').then(r => r.json()), d = save?.qdone || [], a = mix(all), pool = [...a.filter(x => !d.includes(x.k)), ...a.filter(x => d.includes(x.k))];
        // 短い文から始めて、だんだん長く。同じ音からは1つだけ
        const list: OtoQ[] = []; for (const [lo, hi, n] of [[4, 5, 3], [6, 7, 1], [6, 9, 2]]) { let k = 0; for (const x of pool) { if (k >= n) break; if (x.w.length < lo || x.w.length > hi || list.some(y => y.au === x.au)) continue; list.push(x); k++; } }
        return { list, noise: mix([...new Set(all.filter(x => !list.includes(x)).flatMap(x => x.w))].filter(x => /^[a-z']{2,7}$/.test(x))).slice(0, 60) };
    }, [save?.qdone]);
    const chikuDraw = useCallback(async () => { const all: Disc[] = await fetch('/quest/disc.json').then(r => r.json()), d = save?.qdone || []; return all.find(x => !d.includes(x.k)) || all[0]; }, [save?.qdone]);
    const garanDraw = useCallback(async () => { const { l } = await loadPacks(), d = save?.qdone || [], a = mix(l.p1); return [...a.filter(x => !d.includes(x.k)), ...a.filter(x => d.includes(x.k))].slice(0, 5) as Look[]; }, [save?.qdone]);   // eslint-disable-line react-hooks/exhaustive-deps
    const hinoDraw = useCallback(async () => { const { l } = await loadPacks(); return hinoPick(l.p2 as Reply[], save?.qdone || []); }, [save?.qdone]);   // eslint-disable-line react-hooks/exhaustive-deps
    const koriDraw = useCallback(async () => { const { l } = await loadPacks(); return koriPick(l.p34 as unknown as Cast[], save?.qdone || []); }, [save?.qdone]);   // eslint-disable-line react-hooks/exhaustive-deps
    /** 続きの話(KoeTale)で 名前の札が出た子は、戦わずに 仲間になる */
    const taleGot = (k: string) => setSave(s => { if (!s || (s.party || []).includes(k)) return s; qc(`q_tale_${k}`); const n = grow(s, 0, k).n; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 保存できなくても続く */ } return n; });
    const koeWin = (n: number, key = NAKANUGA) => { if (!save) return; setKoe(null); cWord.current = null; qc(`q_${KOE_STORY.find(s => s.id === key)?.qc}_win_${n}`); settle(save, { key, win: true, at: Date.now() }, { kind: 'wild', land: 900, key }); setCst('done'); };
    const openTrial = (x: Omit<Exam, 'ok' | 'at'>, used: string[], more: Partial<Save> = {}) => {
        if (save) persist({ ...save, ...more, qdone: [...(save.qdone || []), ...used].slice(-400) });
        setExam({ ...x, ok: 0, at: Date.now() }); setView('exam');
    };
    const fail = (e?: unknown) => { console.error('試練を始められない', e); show('電波が切れた。つながったら もう一度'); setView('field'); };
    const cryQ = (l: Listen, land: number): { q: XQ; k: string } => {
        // 低い土地は写真(Part 1)が多め、上の土地は問いかけ(Part 2)
        const usePic = l.p1.length > 0 && Math.random() < (land <= 600 ? .45 : .15);   // 写真を使わない時は p1 を空で渡す(2026-12-23: 空から引いて 港のバッジ試験が28%で始まらなかった)
        if (usePic) { const x = freshOf(l.p1); return { k: x.k, q: { k: x.k, au: x.au, ph: x.ph, c: x.c, a: x.a, n: x.n, hide: true } }; }
        const x = freshOf(l.p2); return { k: x.k, q: { k: x.k, au: x.au, c: x.c, a: x.a, n: x.n, hide: true, p: x.p } };
    };
    // バッジの試験: ジムリーダーの最後の技。500 = Part 5 ×3 / 600 = Part 5 ×2 + 問いかけ(Part 2)×2 / 700〜 = Part 5 ×2 + リーダーの語り(Part 3・4 の1組 = 3問)。6割で合格
    // Part 5 は 模試11〜23 から、いまの実力と弱い型に合わせて選ぶ(2026-12-22 本人「11以降のつかって」)。答えは TOEIC 予想に入る
    const startExam = (land: number) => {
        const lv = wb(land);   // 形も 言葉の帯に合わせる。長い聞き取り(Part 3・4)は 700の帯から
        Promise.all([loadPacks(), fetchP5()]).then(([{ l }, bank]) => {
            const p5: XQ[] = []; const rest = [...bank];
            while (p5.length < (lv === 500 ? EXAM_N[500] : 2)) { const x = pickP5(rest); if (!x) break; const q = x.q; rest.splice(rest.indexOf(q), 1); p5.push({ k: q.k, s: q.s, c: q.c, a: q.a, n: q.why, jp: q.jp, cj: q.cj, item: q.p }); }
            const qs: XQ[] = [...p5];
            const used: string[] = p5.map(q => q.k);
            if (lv === 600) for (let j = 0; j < 2; j++) { const c = cryQ({ ...l, p1: [] }, 900); if (!used.includes(c.k)) { qs.push(c.q); used.push(c.k); } }
            if (lv >= 700) { const set = freshOf(l.p34); used.push(set.k); set.qs.forEach((q, j) => qs.push({ k: `${set.k}-${j}`, au: set.au, q: q.q, c: q.c, a: q.a, n: q.n })); openTrial({ mode: 'badge', land, qs, tr: set.tr }, used); return; }
            openTrial({ mode: 'badge', land, qs }, used);
        }).catch(fail);
    };
    /** 草むらの鳴き声: 音を聞いて答えを当てると、鳴いていた子がそのまま封じられる */
    const startCry = (mon: string, land: number) => { loadPacks().then(({ l }) => { const c = cryQ(l, wb(land)); openTrial({ mode: 'cry', land, mon, qs: [c.q] }, [c.k]); }).catch(fail); };
    /** 住人からの手紙(Part 7)。全問当てると、お礼にその土地の子を1体くれる */
    const startLetter = (land: number, mon?: string) => {
        loadPacks().then(({ r }) => {
            const list = r.p7.filter(x => wb(land) >= 800 ? true : x.kind === 'single');
            const x = freshOf(list);
            openTrial({ mode: 'letter', land, mon, docs: x.docs, kind: x.type, qs: x.q.map((q, j) => ({ k: `${x.k}-${j}`, q: q.q, c: q.c, a: q.a, n: q.n, jp: q.jp })) }, [x.k], { mailAt: Date.now() });
        }).catch(fail);
    };
    /** 相棒の覚醒(Part 6)。文の空所を順に埋める。1つ当てるごとに経験 +20 */
    const startAwake = (land: number) => {
        loadPacks().then(({ r }) => {
            const x = freshOf(r.p6);
            openTrial({ mode: 'awake', land, passage: x.p, jp: x.jp, kind: x.type, qs: x.q.map(q => ({ k: `${x.k}-${q.no}`, no: q.no, c: q.c, a: q.a, n: q.n, t: q.t })) }, [x.k]);
        }).catch(fail);
    };
    /** ことばの箱: その土地の帯の語を1つ見せて、相棒に経験。1つの土地に3つ、開けたら空 */
    const openBox = (land: number, i: number) => {
        if (!save || (save.box || []).includes(`${land}:${i}`)) return;
        if (Math.floor(land / 100) === 5) deed('open');
        const pool = (wl || []).filter(x => x.b === wb(Math.floor(land / 100) * 100));   // 奥の場所(501 など)の箱も、その土地の言葉
        const w = pool.length ? pool[Math.floor(Math.random() * pool.length)] : undefined;
        const nb = [...(save.box || []), `${land}:${i}`];
        const { n, g } = grow({ ...save, box: nb }, 20);
        persist(n); setGain(g); qc('q_box'); sx('win');
        window.setTimeout(() => { burst({ x: window.innerWidth / 2, y: window.innerHeight * .4 }, 'light', 2); confetti('light', 28); }, 80);
        setBox({ w: w?.w, j: w?.j, l: w?.l, lj: w?.lj, xp: 20, n: nb.filter(k => k.startsWith(`${land}:`)).length, evo: !!g.evo });
    };
    /** 判定の結果を X に書く(書くのは本人。文を入れた投稿の画面を開くだけ) */
    const shareX = () => {
        if (!save) return;
        qc('q_share');
        const land = LANDS[BANDS.indexOf(save.start)] || LANDS[0];
        const t = `${MONSTER_GAME.name} の判定の1戦、${save.full ? `単語は${save.start}点の帯から` : `出発点は${save.start}点の帯「${land.name}」`}だった。相棒は${MON[save.party?.[0] || '']?.n || PARTNERS[save.el].name}。\n#TOEIC #WORDMONSTERS`;
        window.open(`https://x.com/intent/post?text=${encodeURIComponent(t)}&url=${encodeURIComponent('https://www.toniolab.com/word-duel/quest')}`, '_blank', 'noopener');
    };
    /** 言の葉スロットで3つそろった子。はじめての子は仲間に、もういる子は相棒の経験に */
    const slotJack = (id: string) => {
        let s: Save | null = null;
        try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* 読めなければ何もしない */ }
        if (!s) return;
        const had = (s.party || []).includes(id);
        const { n } = grow(s, 30, had ? undefined : id);
        persist(n); qc('q_slot_jack');
        if ((n.party || []).length >= 6) qc('q_catch5');
    };
    const openSlot = () => {
        qc('q_slot'); window.scrollTo(0, 0); setSlotLoud(false); wasLoud.current = false; setJack(null); setSlotIds(undefined);
        slotRun.current = { xp: 0, known: new Set(), unknown: new Set(), lap: null, band: bookBand, stones: 0, carry: 0 };
        if (!wl) fetch('/quest/words.json').then(r => r.json()).then((d: { words: NonNullable<typeof wl> }) => setWl(d.words)).catch(() => setWl([]));
        setView('slot');   // 2026-12-18 本人「爺の前置きもいらない」: 回し台の説明の場面をやめて、すぐ台へ
    };
    const wasLoud = useRef(false);
    const JACK_STONES = { jack: 30, reach: 15, miss: 5 } as const;
    const slotMode = (loud: boolean) => {
        setSlotLoud(loud);
        if (wasLoud.current && !loud && save) {
            const land = fieldCur, lp = poolOf(land), i = Math.max(0, BANDS.indexOf(land));
            const k = lp[Math.floor(Math.random() * lp.length)];
            const team = (save.party || []).slice(0, 3).map(x => unitOf(x, lvOf(xpIn(save, x))));
            if (k && team.length) window.setTimeout(() => setJack({ foe: unitOf(k, 3 + 2 * i), team, land, words: wl ? flickWords(wl, land) : undefined }), 900);
        }
        wasLoud.current = loud;
    };
    const jackDone = (r: CapRes) => {
        qc('q_book_flick'); const n = JACK_STONES[r.slot]; earnStones(n); slotRun.current.stones += n; setSlotTick(x => x + 1);
        setJack(null); show(`はじく ${r.slot === 'jack' ? '大当たり' : r.slot === 'reach' ? 'おしい' : 'おつかれ'} ・ ことだま +${n}`);
    };
    const slotCard = (id: string, known: boolean) => {
        if (!wl) return;
        qc('q_slot_card');
        const r = slotRun.current, { lap } = markBook(wl, id, known ? 1 : 0, r.band);
        r.xp += BOOK_XP + (lap ? LAP_XP : 0); if (lap) r.lap = lap;
        (known ? r.known : r.unknown).add(id); (known ? r.unknown : r.known).delete(id);
        setSlotTick(t => t + 1);
    };
    /** 台を離れる: めくった分の経験を相棒へ、知らなかった語は戦いで「もう一度」へ(単語帳と同じ渡し方) */
    const leaveSlot = (then?: () => void) => {
        const r = slotRun.current;
        if (r.xp > 0) bookDone({ xp: r.xp, known: [...r.known], unknown: [...r.unknown], lap: r.lap, band: r.band });
        if (r.stones > 0) window.setTimeout(() => show(`ことだま +${r.stones} ・ 10個で 白い紙1枚`), r.xp > 0 ? 2600 : 0);
        if (r.known.size > 0 && !seenIt('slot_first')) { markSeen('slot_first'); window.setTimeout(() => givePaper(1, '回し台の下から すべり出た'), r.xp > 0 ? 3400 : 600); }
        slotRun.current = { ...r, xp: 0, known: new Set(), unknown: new Set(), lap: null, stones: 0 };
        setView('field'); window.scrollTo(0, 0); then?.();
    };
    const resetCatch = () => { setCst('aim'); setCbonus(0); };
    /** 鳴き声・手紙・覚醒のしめくくり: 経験と、封じた子 */
    const finishTrial = (x: Exam) => {
        if (!save) return;
        const all = x.ok === x.qs.length;
        const per = x.mode === 'cry' ? 15 : x.mode === 'letter' ? 12 : 20;
        const add = x.xp ?? (x.mode === 'cry' && !all ? 5 : x.ok * per), woke = (x.torn ?? x.ok) >= 2;
        const join = all && (x.mode === 'cry' || x.mode === 'letter') && x.mon && !(save.party || []).includes(x.mon) ? x.mon : undefined;
        cWord.current = null;
        const seen = x.mode === 'awake' && woke ? [...(save.seen || []), `awake${x.land}`] : save.seen;
        const { n, g } = grow({ ...save, seen }, add, join);
        persist(n); setGain(g); setExam(null); setFled(null);
        if (join) { resetCatch(); setCaught({ key: join, win: true, at: Date.now() }); setView('catch'); return; }
        setView(g.evo ? 'evolve' : 'field');
        const lvUp = g.lv > g.lv0 ? ` ・ Lv ${g.lv}` : '';
        if (x.mode === 'cry') show(all ? `${MON[x.mon || '']?.n || ''}がなついた ・ 経験 +${add}` : `${MON[x.mon || '']?.n || '鳴き声の主'}は逃げた`);
        else if (x.mode === 'letter') show(`手紙 ${x.ok} / ${x.qs.length} ・ 経験 +${add}${lvUp}`);
        else show(woke ? `覚醒 ・ 経験 +${add}${lvUp}` : `光が消えた ・ 経験 +${add}`);
    };
    /** 試練の1問の記録。Part 5 は TOEIC 予想にも入れる */
    const examNote = (i: number, right: boolean) => { const q = exam?.qs[i]; if (q?.item) { logItem(q.k, q.item, right); noteP5(q.k, right); } };
    useEffect(() => { if (!bt && !sk) setSkipNow(false); }, [bt, sk]);
    const badgeWin = (land: number) => {
        if (!save) return;
        const n: Save = { ...save, badges: [...new Set([...(save.badges || []), land])] };
        qc(`q_badge${land}`);
        try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 同上 */ }
        setSave(n); setExam(null); setView('field');
        setBadgeGot({ land, then: gain?.evo ? 'view:evolve' : undefined });
    };
    const badgeClose = () => { const b = badgeGot; if (!b) return; setBadgeGot(null); setFlash(k => k + 1); const tail = [ST.scenes[`yoru_${b.land}`] && !(save?.seen || []).includes(`yoru_${b.land}`) ? `talk:yoru_${b.land}` : '', ST.scenes[`maku_${b.land}`] ? `talk:maku_${b.land}` : '', b.then || ''].filter(Boolean).join('>'); setTalk({ id: `gym_${b.land}_win`, then: tail || undefined }); };
    /** 次の土地の絵は、旅立ちの話が流れている間に読んでおく(着いた瞬間に黒い画面にしない) */
    useEffect(() => { const m = /^depart_([5-8])00$/.exec(talk?.id || '') || /^gym_([5-8])00_win$/.exec(talk?.id || ''); if (!m) return; const to = (+m[1] + 1) * 100, l = legendOf(to); [LAND_BG[to], l && monImg(l)].forEach(s => { if (s) { const i = new Image(); i.src = s; void i.decode?.().catch(() => { /* 出す時にもう一度読む */ }); } }); }, [talk?.id]);
    const [againArm, setAgainArm] = useState(false);
    useEffect(() => { if (!againArm) return; const t = window.setTimeout(() => setAgainArm(false), 4000); return () => window.clearTimeout(t); }, [againArm]);
    const again = () => { if (!againArm) { setAgainArm(true); return; } setAgainArm(false); try { localStorage.removeItem(KEY); } catch { /* 同上 */ } setSave(null); setView('pick'); };
    const toggleMute = () => { const m = !mute; setMute(m); try { localStorage.setItem('duel:quest:mute:v1', m ? '1' : '0'); } catch { /* 同上 */ } };

    // 勝って捕まえる場面に入ったら、少し見せてから そのまま仲間にする(はじく場面は無し)
    useEffect(() => { if (view !== 'catch' || cst !== 'aim' || !caught) return; const t = window.setTimeout(() => cSeal({ caught: true, slot: 'miss', gauge: 0, hits: 0, maxCombo: 0 }), 900); return () => window.clearTimeout(t); }, [view, cst, caught]);   // eslint-disable-line react-hooks/exhaustive-deps
    /** 隊の子を弾き終わった(Capture)。回転の当たりを経験に足して、言葉を札に刻む場面へ。仲間になるのは勝った時点で決まっている */
    const cSeal = (r: CapRes) => {
        const ck = caught?.key, add = r.slot === 'jack' ? 30 : r.slot === 'reach' ? 8 : 0, fe = fxEl(ck ? tOf(ck) : 'light');
        setCbonus(add); sx('ward'); setCst('seal');
        window.setTimeout(() => { if (cMon.current) { burst(cMon.current, 'light', 2); sealFx(cMon.current, cCard.current, fe); } }, 80);
        window.setTimeout(() => {
            setCst('done'); sx('win');
            const cw = cWord.current;
            if (ck && (cw || add)) setSave(p => { if (!p) return p; const n = { ...p, ...(cw ? { carve: { ...(p.carve || {}), [ck]: cw } } : {}), ...(add ? { mxp: { ...(p.mxp || {}), [ck]: xpIn(p, ck) + add } } : {}) }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 保存できない時はその場だけ */ } return n; });
            burst({ x: window.innerWidth / 2, y: window.innerHeight * .36 }, fe, 3); confetti(fe, 46);
        }, 2200);
    };

    // 野原の土地: 出発点までの土地は最初から。その先は、手前の土地のバッジで開く
    /** ジムに挑むために数える種類。最初の90秒でもらった子は 1体だけ数える(着いた瞬間に門が開くのを防ぐ) */
    const trail = (b: number) => Math.max(0, caughtIn(b) - (b === 500 ? save?.gift || 0 : 0));
    const caughtIn = (b: number) => new Set((save?.party || []).filter(k => MON[k]?.m.land === b && MON[k].m.rarity !== 'partner').map(k => MON[k].m.line)).size;   // 相棒はかぞえない。進化しても減らないよう系統で数える
    /** 戦う相棒(隊の先頭)を入れ替える */
    const setLead = (k: string) => { if (!save || !(save.party || []).includes(k)) return; const mxp = Object.fromEntries((save.party || []).map(x => [x, xpIn(save, x)])); persist({ ...save, tut: save.tut === 2 ? 3 : save.tut, mxp, party: [k, ...(save.party || []).filter(x => x !== k)], xp: mxp[k] }); show(`${MON[k]?.n}を先頭にした`); };
    /** 隊(先頭から3体)と控えを入れ替える */
    const swapIn = (res: string, team: string) => { if (!save) return; const p = [...(save.party || [])]; const a = p.indexOf(res), b = p.indexOf(team); if (a < 0 || b < 0) return; [p[a], p[b]] = [p[b], p[a]]; const mxp = Object.fromEntries(p.map(x => [x, xpIn(save, x)])); persist({ ...save, tut: save.tut === 2 ? 3 : save.tut, mxp, party: p, xp: mxp[p[0]] }); setResPick(null); show(`${MON[res]?.n}がチームに入った`); };
    const shinyF = (k: string) => (save?.shiny || []).includes(k) ? SHINY : undefined;
    const opened = (b: number): boolean => { if (!save) return false; const i = BANDS.indexOf(b); return b <= (save.full ? 500 : save.start) || (i > 0 && opened(BANDS[i - 1]) && (save.badges || []).includes(BANDS[i - 1])); };
    /** 森のチェッカー(5×5)。マスの中身と、いま開いているか */
    const forestCells = (): Cell[] => {
        const boxes = (save?.box || []).filter(x => x.startsWith('50')).length, kinds = FISH.filter(f => kit.fish[f.id]).length;
        const lords = [501, 502, 503, 505, 506].filter(a => (save?.shiny || []).some(x => MON[x]?.m.line === MON[lordOf(a)]?.m.line)).length, kids = caughtIn(500), allKids = poolOf(500).length;
        const g = (id: string) => kit.got.includes(id);
        const HINT: Record<string, string> = { a501: '森の入口の 右はしの道', fish1: '渓流の釣り台。ナギが ざおをくれる', a503: '渓流の 東の穴', mine: '洞窟のロクが つるはしをくれる。紫に光る岩で', a502: '渓流の 北の道', kinoko: '大樹の根もとに 5本', door1: '洞窟の奥。4つの水晶を 英語の順に', box3: '場所ごとに 3つある', lord1: '奥の場所に立っている 色のちがう子', nagi: '渓流の釣り台', tochi: '大樹の祠の横', roku: '洞窟の扉の前', f3: '渓流。珍しい', f6: '大樹の池。ナギの大物ざおが要る', shrine: '渓流で3匹めに釣れる鍵を、大樹の祠へ', a504: 'うろは 3人の頼みごとの後。谷は ロクの なわばしご', nest: '大樹のうろの いちばん奥', lord3: '渓流・大樹・洞窟・橋・花畑に 1体ずつ' };
        return ([
            { id: 'a501', t: '渓流に着く', ok: been.includes(501) }, { id: 'fish1', t: '魚を1匹釣る', ok: kinds >= 1 }, { id: 'box3', t: '箱を3つ開ける', ok: boxes >= 3, now: `${boxes}` }, { id: 'nagi', t: 'ナギの頼みを全部', ok: folkDone(kit, 'nagi'), now: `${kit.q.nagi || 0}/3` }, { id: 'kids10', t: '森の子を10種', ok: kids >= 10, now: `${kids}` },
            { id: 'a502', t: '大樹に着く', ok: been.includes(502) }, { id: 'kinoko', t: 'きのこを1日で全部', ok: g('kinoko5') }, { id: 'lord1', t: 'ぬしを1体 仲間に', ok: lords >= 1 }, { id: 'tochi', t: 'トチばあの頼みを全部', ok: folkDone(kit, 'tochi'), now: `${kit.q.tochi || 0}/2` }, { id: 'fish5', t: '魚を5種', ok: kinds >= 5, now: `${kinds}` },
            { id: 'a503', t: '洞窟に着く', ok: been.includes(503) }, { id: 'mine', t: '水晶を掘る', ok: g('mined') }, { id: 'door1', t: '水晶の扉を開ける', ok: kit.doors >= 1 }, { id: 'roku', t: 'ロクの頼みを全部', ok: folkDone(kit, 'roku'), now: `${kit.q.roku || 0}/3` }, { id: 'box8', t: '箱を8つ', ok: boxes >= 8, now: `${boxes}` },
            { id: 'f3', t: 'ニジノボリを釣る', ok: !!kit.fish.f3 }, { id: 'shrine', t: '祠の錠を開ける', ok: g('shrine') }, { id: 'door5', t: '扉を5日 開ける', ok: kit.doors >= 5, now: `${kit.doors}` }, { id: 'lord3', t: 'ぬしを3体', ok: lords >= 3, now: `${lords}/5` }, { id: 'a504', t: '森の7つの場所ぜんぶ', ok: [501, 502, 503, 504, 505, 506].every(a => been.includes(a)), now: `${1 + [501, 502, 503, 504, 505, 506].filter(a => been.includes(a)).length}/7` },
            { id: 'f6', t: 'ヌマノヌシを釣る', ok: !!kit.fish.f6 }, { id: 'fish9', t: '魚をぜんぶ', ok: kinds >= FISH.length, now: `${kinds}` }, { id: 'box15', t: '箱を15こ', ok: boxes >= 15, now: `${boxes}` }, { id: 'kidsAll', t: '森の子をぜんぶ', ok: allKids > 0 && kids >= allKids, now: `${kids}/${allKids}` }, { id: 'nest', t: '玉座の樹液に触れる', ok: g('nest') },
        ] as Cell[]).map(x => ({ ...x, hint: HINT[x.id] }));
    };
    const CK_LINES = [...[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => r * 5 + c)), ...[0, 1, 2, 3, 4].map(c => [0, 1, 2, 3, 4].map(r => r * 5 + c)), [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]];
    const ckLines = (cells: Cell[]) => CK_LINES.filter(l => l.every(i => cells[i].ok)).length;
    // 開いたマス・そろった列・半分・全部のごほうびを、気づいた時に渡す
    useEffect(() => {
        if (!save || view !== 'field' || fieldCur !== 500) return;
        const cells = forestCells(), got = new Set(kit.got), add: string[] = [], says: string[] = []; let st = 0;
        cells.forEach(x => { if (x.ok && !got.has(`c:${x.id}`)) { add.push(`c:${x.id}`); st += 10; says.push(x.t); } });
        CK_LINES.forEach((l, i) => { if (l.every(j => cells[j].ok) && !got.has(`l:${i}`)) { add.push(`l:${i}`); st += 50; says.push('1列そろった'); } });
        const pct = Math.round(cells.filter(x => x.ok).length / cells.length * 100);
        LOG_REWARD.forEach(r => { if (pct >= r.at && !got.has(r.id)) { add.push(r.id); st += r.stones; says.push(`${r.at}% 達成`); } });
        if (!add.length) return;
        const nb = { ...kit, got: [...kit.got, ...add] }; setKit(nb); saveBag(nb); earnStones(st); qc('q_checker');
        window.setTimeout(() => { sx('win'); setCkToast({ t: says[0], more: says.length - 1, st, k: Date.now() }); }, 1400);
        // 片づけで消さない: もちものを書きかえた時点で この効果がもう一度走るので、消すと札が出ない
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kit, been, save, view]);
    const fieldCur = save ? (save.land && opened(save.land) ? save.land : save.full ? 500 : save.start) : 500;
    /** 土地 = 物語の章。出てくる単語の帯は bandFor */
    const wb = (land: number) => bandFor(save, land);
    // 単語帳 = 言の葉スロット(2026-12-10 本人「いいよ」: 単語帳をめくると台が回る、を本線に)。1枚めくるたびに1回まわり、知ってた/知らないは単語帳の記録にそのまま書く
    const bookBand = BANDS.includes(wb(fieldCur)) ? wb(fieldCur) : 500;
    const [slotIds, setSlotIds] = useState<string[] | undefined>(undefined);
    const [, setSlotTick] = useState(0);
    const slotRun = useRef<{ xp: number; known: Set<string>; unknown: Set<string>; lap: number | null; band: number; stones: number; carry: number }>({ xp: 0, known: new Set(), unknown: new Set(), lap: null, band: 500, stones: 0, carry: 0 });
    // 石は1つの通貨(2026-12-10 本人と決めた輪: めくる→戦う→大当たり→祭壇)。払い出し2枚で石1つ。60枚めくって平均およそ60個(60枚×2000回の試算: 払い出しの平均 124・下位1割 63・上位1割 195)
    const STONE_PER_PAY = 2;
    const slotPay = (n: number) => {
        const r = slotRun.current, t = r.carry + n, got = Math.floor(t / STONE_PER_PAY);
        r.carry = t % STONE_PER_PAY;
        if (got > 0) { earnStones(got); r.stones += got; setSlotTick(x => x + 1); }
    };
    useEffect(() => { if (view === 'slot' && wl && !slotIds) setSlotIds(slotOrder(wl, bookBand)); }, [view, wl, slotIds, bookBand]);
    const beaten = (k: string) => (save?.beat || []).includes(k);
    useEffect(() => { if (view === 'field') qc('q_field'); }, [view]);
    // 次の日に来た人へ: 相棒が きのうの言葉を覚えている(星を増やせる言葉があるときだけ、1日1回)
    useEffect(() => {
        if (view !== 'field' || !save) return; const n = growable(); if (!n || !greetOnce()) return;
        const lead = MON[mid((save.party || [])[0] || LEADS[save.el])]; qc('q_star_greet');
        const k = mid((save.party || [])[0] || LEADS[save.el]);
        const t = window.setTimeout(() => setGreet({ img: monImg(k), name: lead?.n || '相棒', c: lead?.c || '#F6C85F', n }), 900), t2 = window.setTimeout(() => setGreet(null), 7500);
        return () => { window.clearTimeout(t); window.clearTimeout(t2); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view, !!save]);
    // 離れたとき、どの画面だったかが足あとに残る
    useEffect(() => {
        const V: Record<string, string> = { title: '題の画面', pick: '相棒えらび', result: '出発点の画面', catch: '仲間にした画面', evolve: '進化の画面', dex: '図鑑', exam: 'バッジの試験', end: '大試験', words: 'ことば帳' };
        const w = talk ? `台詞 ${talk.id}` : movie ? '主題歌の映像' : bt ? `戦い ${bt.kind}(${bt.land})` : sk ? `野生との勝負(${fieldCur})` : enc ? '野生との出会い' : view === 'battle' ? `判定の1戦 ${bi * 2 + ci + 1}枚目 ${phase}` : view === 'field' ? `野原 ${fieldCur}` : V[view] || view;
        trackWhere(w);
    }, [view, talk, movie, sk, bt, enc, bi, ci, phase, fieldCur]);
    // 画面が替わったら一番上から(前の画面のスクロール位置のまま、野原の目標や結果の見出しが切れていた。2026-12-07)
    useEffect(() => { document.getElementById('duel-quest')?.scrollTo(0, 0); }, [view]);
    // 背の低い画面: 外したあとの解説・次へ・必殺技のボタンが画面の下に隠れて止まっていた(2026-12-07 本人の画面で遊んで発見)。出たら見える所まで送る
    useEffect(() => {
        if (!['miss', 'turn', 'spell', 'spellres', 'win'].includes(phase)) return;
        const t = setTimeout(() => { const el = document.querySelector('[data-ops]'); if (el && el.getBoundingClientRect().bottom > window.innerHeight) el.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, 350);
        return () => clearTimeout(t);
    }, [phase]);
    /** 力だめし: 決めていない人に 野原で1回だけ出す。メニューから いつでも やり直せる */
    const [checkAgain, setCheckAgain] = useState(false);
    const needCheck = !!save && !!el && !!wl && wl.length > 60 && view === 'field' && !talk && !bt && !sk && !res && !enc && !exam && !badgeGot && !papers && !evoQ && !wlvUp && landIn === null && (checkAgain || !save.lvl);
    const checkSet = (lvl: number) => { if (save) persist({ ...save, lvl }); setCheckAgain(false); setSeed(x => x + 1); };
    // 新しい土地に着いたら、その土地の空気を2行。ライバルと白紙団と住人は、地図の上に立っている(本人 2026-12-07「どんどんストーリーおもしろく」)
    useEffect(() => {
        if (view !== 'field' || talk || !save || !el || !save.lvl) return;
        if (ST.scenes[`arrive_${fieldCur}`] && !seenIt(`arrive_${fieldCur}`)) { scene(`arrive_${fieldCur}`); return; }
        // 時計塔: 噴水のふちの固いパン。トワキが川で取られた言葉は まだ だれにも分からない(2026-12-24 足した場面。元の行は変えていない)
        if (fieldCur === 700 && !seenIt('pan_700') && !beaten('rival700')) { scene('pan_700'); return; }
        // 森: 結末(ホサクとシオン、トワキの相棒の名前)の仕込み。入口を /first に変えてから、ここに出る人が だれにも会わないまま野原に立っていた(2026-12-22)
        if (fieldCur !== 500 || papers || bt || sk || enc || badgeGot || wlvUp || (save.badges || []).length || beaten('gym500')) return;
        const got = trail(500);
        if (!seenIt('first_500') && !seenIt('after_judge')) scene('first_500');
        else if (!seenIt('kai_500') && !seenIt('after_judge') && save.caughtAt && got >= 1 && got < UNLOCK) scene('kai_500');
        else if (!seenIt('gate_500') && got >= UNLOCK) scene('gate_500', 'goto');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view, fieldCur, talk, bt, sk, enc, badgeGot, wlvUp, save?.caughtAt, save?.lvl]);

    const P = el ? PARTNERS[el] : null;
    const shell: React.CSSProperties = { position: 'fixed', inset: 0, overflow: 'auto', background: '#0B0907', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif', zIndex: 50 };
    const col: React.CSSProperties = { position: 'relative', maxWidth: 460, margin: '0 auto', minHeight: '100%', padding: '18px 18px 28px', boxSizing: 'border-box' };
    const bg = (src: string, dim = .55): React.CSSProperties => ({ position: 'fixed', inset: 0, backgroundImage: `linear-gradient(rgba(11,9,7,${dim}), rgba(11,9,7,${dim + .2})), url(${src})`, backgroundSize: 'cover', backgroundPosition: '50% 40%', zIndex: -1, pointerEvents: 'none' });   // 背景の上でホイールを回しても画面が動くように

    return (
        <div id="duel-quest" style={shell}>
            <style>{DUEL_CSS}</style>
            <style>{CSS}</style>
            {greet && view === 'field' && (
                <button data-star-greet onClick={() => setGreet(null)} style={{ position: 'fixed', left: 0, right: 0, margin: '0 auto', top: '34%', zIndex: 130, width: 'min(340px, 88vw)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px 10px 8px', borderRadius: 18, border: `2px solid ${greet.c}`, background: 'rgba(11,9,7,.94)', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer', boxShadow: `0 0 26px ${greet.c}88`, animation: 'q-in .45s cubic-bezier(.2,1.4,.4,1) both' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={greet.img} alt="" style={{ width: 64, height: 64, objectFit: 'contain', flex: 'none' }} />
                    <span style={{ minWidth: 0 }}>
                        <b style={{ display: 'block', fontSize: 10.5, letterSpacing: 2, color: greet.c }}>{greet.name}</b>
                        <span style={{ display: 'block', fontSize: 16, fontWeight: 900, lineHeight: 1.4 }}>きのうの言葉、まだ言える？</span>
                        <span style={{ display: 'block', fontSize: 12, color: '#E8D9A8', marginTop: 2 }}>星を増やせる言葉 {greet.n}つ ・ 野生との勝負で出る</span>
                    </span>
                </button>
            )}
            {okaeri && view === 'field' && !talk && !paper && !sk && !bt && !enc && save && !save.tut && <Okaeri land={save.land || 500} lead={(() => { const k = (save.party || [])[0]; return k && MON[mid(k)] ? { name: MON[mid(k)].n, img: monImg(k) } : undefined; })()} review={(() => { const ids = save.ok || [], d = Math.floor((Date.now() + 9 * 3600e3) / 864e5); if (!wl || !ids.length) return undefined; const x = wl.find(y => y.i === ids[d % ids.length]); if (!x) return undefined; const pool = wl.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j); return pool.length < 2 ? undefined : { en: x.w, ja: x.j, wrong: [pool[(d * 7) % pool.length].j, pool[(d * 13 + 5) % pool.length].j] }; })()} toeic={live && !live.m.thin ? live.m.total : null} words={live ? live.m.known.size : (save.ok || []).length} dex={(save.party || []).length} dexTotal={151} stones={readGacha().stones} onClaim={(st, pp) => { earnStones(st + pp * 10); qc('q_okaeri'); }} onClose={() => setOkaeri(false)} sfx={sx} />}
            {calmNow(save) && view === 'field' && <style>{`[data-go-open], [data-next-line]${save?.tut ? ', [data-today-open]' : ''} { display: none !important; } [data-goto] { animation: q-calm-go 1.6s ease-in-out infinite; } @keyframes q-calm-go { 0%, 100% { box-shadow: 0 6px 14px rgba(0,0,0,.45), 0 0 0 0 rgba(246,200,95,.55); } 50% { box-shadow: 0 6px 14px rgba(0,0,0,.45), 0 0 0 9px rgba(246,200,95,0); } } ${save?.tut === 2 ? '[data-goto] { display: none !important; }' : ''} [data-dock-btn="team"] { ${save?.tut === 2 ? 'animation: q-calm-go 1.2s ease-in-out infinite; grid-column: 1 / -1;' : ''} }`}</style>}
            {(() => {
                if (!save || save.tut || view !== 'field' || talk || sheet || !introSeen) return null;
                const k = ['team', 'dex', 'menu', 'altar', 'slot'].find(x => dockShow(save, x) && !introSeen.includes(x)); if (!k) return null;
                return <div data-intro={k} onClick={() => { sx('click'); introOk(k); }} style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'linear-gradient(180deg, rgba(7,5,12,.55), rgba(7,5,12,.55) calc(100% - 96px - env(safe-area-inset-bottom)), transparent calc(100% - 96px - env(safe-area-inset-bottom)))', cursor: 'pointer' }}>
                    <style>{`[data-dock-btn] { opacity: .3; pointer-events: none; } [data-dock-btn="${k}"] { opacity: 1; animation: q-calm-go 1.2s ease-in-out infinite; }`}</style>
                    <div style={{ position: 'absolute', left: 12, right: 12, maxWidth: 460, margin: '0 auto', bottom: 'calc(env(safe-area-inset-bottom) + 108px)', padding: '14px 16px 12px', borderRadius: 16, background: 'linear-gradient(180deg, rgba(40,28,10,.98), rgba(11,9,7,.98))', border: `1.5px solid ${GOLD}`, boxShadow: '0 10px 26px rgba(0,0,0,.6)', color: '#FFF8E2', animation: 'q-intro .4s cubic-bezier(.2,1.3,.4,1) both' }}>
                        <style>{`@keyframes q-intro { from { opacity: 0; transform: translateY(16px) scale(.96); } to { opacity: 1; transform: none; } }`}</style>
                        <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 2, color: GOLD }}>下のボタンが ひとつ 増えた</div>
                        <div style={{ marginTop: 3, fontSize: 19, fontWeight: 900, fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif' }}>{k === 'dex' ? `${BADGE[BANDS.includes(save.land as typeof BANDS[number]) ? save.land! : 500] || 'この土地'}の子` : INTRO[k].t}</div>
                        <div style={{ marginTop: 4, fontSize: 13, fontWeight: 700, lineHeight: 1.7 }}>{INTRO[k].b}</div>
                        <div style={{ marginTop: 10, minHeight: 44, display: 'grid', placeItems: 'center', borderRadius: 12, background: 'linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E)', color: '#2A1F08', fontSize: 15, fontWeight: 900, letterSpacing: 2 }}>わかった</div>
                    </div>
                </div>;
            })()}
            {save?.tut && view === 'field' && !talk && <button data-tut-skip onClick={() => { qc('q_tut_skip'); persist({ ...save, tut: 3 }); }} style={{ position: 'fixed', right: 10, top: 'calc(env(safe-area-inset-top) + 132px)', zIndex: 60, minHeight: 36, padding: '0 12px', borderRadius: 99, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(11,9,7,.72)', color: '#E8D9A8', fontFamily: 'inherit', fontSize: 12, fontWeight: 800, cursor: 'pointer', display: save.tut >= 3 ? 'none' : undefined }}>練習をとばす</button>}
            {paper && view === 'field' && !talk && (
                <div data-paper key={paper.k} style={{ position: 'fixed', inset: 0, zIndex: 95, display: 'grid', placeItems: 'center', padding: 20, background: 'rgba(8,6,2,.84)', animation: 'q-fade .25s both', overflow: 'hidden' }}>
                    <style>{`@keyframes pp-ray{to{transform:translate(-50%,-50%) rotate(360deg)}}@keyframes pp-drop{0%{opacity:0;transform:translateY(-70vh) rotate(var(--r0)) scale(.6)}70%{opacity:1;transform:translateY(8px) rotate(var(--r1)) scale(1.06)}100%{opacity:1;transform:translateY(0) rotate(var(--r1)) scale(1)}}@keyframes pp-glow{0%,100%{box-shadow:0 0 18px rgba(255,255,255,.7),0 8px 16px rgba(0,0,0,.5)}50%{box-shadow:0 0 38px rgba(255,236,170,1),0 8px 16px rgba(0,0,0,.5)}}@keyframes pp-pop{0%{opacity:0;transform:scale(.5)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:scale(1)}}@keyframes pp-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes pp-btn{0%,100%{box-shadow:0 0 0 0 rgba(246,200,95,.55),0 5px 0 #9A7420}50%{box-shadow:0 0 0 12px rgba(246,200,95,0),0 5px 0 #9A7420}}`}</style>
                    <span aria-hidden style={{ position: 'absolute', left: '50%', top: '42%', width: '180vmax', height: '180vmax', background: 'repeating-conic-gradient(from 0deg, rgba(246,200,95,.16) 0 6deg, rgba(246,200,95,0) 6deg 18deg)', WebkitMaskImage: 'radial-gradient(circle, #000 0, rgba(0,0,0,.5) 22%, transparent 46%)', maskImage: 'radial-gradient(circle, #000 0, rgba(0,0,0,.5) 22%, transparent 46%)', animation: 'pp-ray 40s linear infinite', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />
                    <div style={{ position: 'relative', width: '100%', maxWidth: 360, textAlign: 'center' }}>
                        <div style={{ fontFamily: serif, fontSize: 30, fontWeight: 900, letterSpacing: 2, color: '#FFE9A0', textShadow: '0 0 22px rgba(246,200,95,.8), 0 3px 0 #5A4410', animation: 'pp-pop .5s .1s both' }}>{paper.why}</div>
                        <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 4, color: '#E8D9A8', marginTop: 14, animation: 'pp-up .4s .5s both' }}>ごほうび</div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, margin: '14px 0 14px', minHeight: 124 }}>
                            {Array.from({ length: paper.n }, (_, i) => { const r = (i - (paper.n - 1) / 2) * 9; return <span key={i} style={{ ['--r0' as string]: `${r * 6 - 40}deg`, ['--r1' as string]: `${r}deg`, position: 'relative', width: 86, height: 118, borderRadius: 8, background: 'linear-gradient(160deg, #FFFFFF, #EFE8D2)', animation: `pp-drop .7s ${.6 + i * .22}s cubic-bezier(.2,.9,.3,1.1) both, pp-glow 1.6s ${1.4 + i * .3}s ease-in-out infinite`, display: 'grid', placeItems: 'center' }}><b style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 44, color: '#C9A23E', lineHeight: 1 }}>?</b></span>; })}
                        </div>
                        <div style={{ fontFamily: serif, fontSize: 24, fontWeight: 900, color: '#FFF8E2', animation: `pp-up .4s ${.9 + paper.n * .22}s both` }}>白い紙を <span style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 34, color: GOLD }}>{paper.n}</span> 枚 もらった</div>
                        <div style={{ fontSize: 14, lineHeight: 1.7, color: '#E8D9A8', marginTop: 6, animation: `pp-up .4s ${1.05 + paper.n * .22}s both` }}>紙を1枚 開くと、<b style={{ color: '#FFF8E2' }}>新しい子が1体</b> 図鑑にのる。<br />旅で会えるようになるから、つかまえて仲間にしよう。</div>
                        <button data-paper-open onClick={() => { qc('q_paper_open'); window.location.href = '/word-duel/gacha'; }} style={{ display: 'block', width: '100%', minHeight: 60, marginTop: 20, borderRadius: 16, border: 'none', background: 'linear-gradient(180deg, #FFE9A0, #F6C85F)', color: '#2A1F08', fontFamily: 'inherit', fontWeight: 900, fontSize: 18, cursor: 'pointer', animation: `pp-up .4s ${1.2 + paper.n * .22}s both, pp-btn 1.5s 2s ease-in-out infinite` }}>いま 開けに行く</button>
                        <button data-paper-later onClick={() => setPaper(null)} style={{ display: 'block', width: '100%', minHeight: 46, marginTop: 10, borderRadius: 12, border: 'none', background: 'none', color: '#E8D9A8', fontFamily: 'inherit', fontWeight: 800, fontSize: 13.5, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 4, animation: `pp-up .4s ${1.3 + paper.n * .22}s both` }}>あとで開く(紙は なくならない)</button>
                    </div>
                </div>
            )}
            {fog !== null && save && <Fog start={fog || null} mute={mute} bg={arenaBg(fieldCur)} me={{ name: MON[save.party?.[0] || '']?.n || '相棒', img: monImg(save.party?.[0] || 'm001'), el: MON[save.party?.[0] || '']?.el || '' }} monOf={k => ({ name: MON[k]?.n || '', img: monImg(k), el: MON[k]?.el || '', color: MON[k]?.c || GOLD, had: (save.party || []).includes(k) })} onWin={fogWin} onClose={fogClose} />}
            {scoreOpen && live && <ScoreSheet onFog={() => { setScoreOpen(false); qc('q_fog_board'); setFog(''); }} live={live} land={fieldCur} start={save?.start || 500} got={starCount().any} norm={norm} today={newToday()} onNorm={n => { saveNorm(n); setNorm(n); qc(`q_norm_${n}`); }} onClose={() => setScoreOpen(false)} onWords={() => { setScoreOpen(false); openWords(); }} />}
            {back && (
                <div key={back.k} data-word-back={back.w} onAnimationEnd={e => { if (e.animationName === 'q-back') setBack(null); }} style={{ position: 'fixed', inset: 0, zIndex: 1001, pointerEvents: 'none', display: 'grid', placeItems: 'center', background: 'radial-gradient(circle at 50% 44%, #5A4514, #171106 46%, #0B0907 70%)', animation: 'q-back 3.6s both' }}>
                    <div style={{ textAlign: 'center', padding: '0 18px' }}>
                        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 6, color: '#FFF6C8' }}>言葉が 戻った</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(64px, 15vw)', lineHeight: 1.1, color: '#FFE9A6', textShadow: '0 0 28px rgba(246,200,95,.9), 0 4px 0 #6B4E12', margin: '6px 0 2px', animation: 'q-back-w .7s cubic-bezier(.2,1.6,.4,1) both' }}>{back.w}</div>
                        <div style={{ fontSize: 17, fontWeight: 800, color: '#FFF8E2' }}>{back.j}</div>
                        <div style={{ marginTop: 12, fontSize: 13, fontWeight: 900, letterSpacing: 2, color: GOLD }}>取り戻した言葉 {back.n} / 990</div>
                        {back.fix && <div style={{ marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 16px 8px 8px', borderRadius: 14, background: 'rgba(14,11,7,.88)', border: `1px solid ${GOLD}` }}><img src={back.fix.img} alt="" style={{ width: 58, height: 58, objectFit: 'cover', borderRadius: 10 }} /><span style={{ fontSize: 13, fontWeight: 800, color: '#FFF6C8', textAlign: 'left', lineHeight: 1.5 }}>{back.fix.t}の前で<br />となえれば、動く</span></div>}
                    </div>
                </div>
            )}
            {banner && (() => { const [head, ...got] = banner.t.split(/ ・ (?=石)/); return (
                <div key={banner.k} data-banner lang="ja" style={{ position: 'fixed', top: '30%', left: 0, right: 0, zIndex: 1000, pointerEvents: 'none', textAlign: 'center', animation: `q-bin .3s cubic-bezier(.2,.8,.3,1) both, q-bout .3s ${bannerSec(banner.t) - .3}s ease-in forwards` }}>
                    <div className="q-ban" style={{ display: 'inline-block', padding: '10px 34px', background: 'linear-gradient(90deg, transparent, rgba(11,9,7,.92) 15%, rgba(11,9,7,.92) 85%, transparent)', borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}`, fontFamily: serif, fontWeight: 800, fontSize: head.length > 24 ? 'min(18px, 4.5vw)' : 'min(22px, 5.4vw)', letterSpacing: 1.5, maxWidth: '92vw', boxSizing: 'border-box', lineHeight: 1.55, color: '#FFF6C8' }}>{head}{got.map(x => <div key={x} style={{ marginTop: 2, fontSize: 15, letterSpacing: 1, color: GOLD }}>{x}</div>)}</div>
                </div>
            ); })()}
            {papers && save && <div data-papers={papers.land}><Flick mode="bonus" kind="rival" land={papers.land} foe={unitOf(DAN_MON, 4 + Math.max(0, BANDS.indexOf(papers.land)) * 2)} team={(save.party || []).slice(0, 3).map(x => unitOf(x, lvOf(xpIn(save, x))))} bonus={0} sure={false} fresh strip={[DAN_MON, ...(save.party || []).slice(0, 5)].map(id => ({ id, img: monImg(id) }))} bg={papers.land === 500 ? '/duel/arena/501.webp' : LAND_BG[papers.land]} prize={`ことだま +${JACK_STONES.jack}`} z={95} words={papers.words} sfx={sx} debug={process.env.NODE_ENV !== 'production'}
                onWord={flickHit} onDone={papersDone} /></div>}
            {koe && save && (koe.act === 'rai' || koe.act === 'raiAfter') && <Rai key={koe.act} act={koe.act === 'rai' ? 'open' : 'after'} skipNight={!koe.night} draw={raiDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('rai_night')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n, RAIGOKU)} onNext={koe.then === 'view:field' && !(save.party || []).includes(OTONUKI) ? () => { goNext(koe.then); koeNight('oto'); } : undefined} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {koe && save && (koe.act === 'oto' || koe.act === 'otoAfter') && <Oto key={koe.act} act={koe.act === 'oto' ? 'open' : 'after'} skipNight={!koe.night} draw={otoDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('oto_dawn')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n, OTONUKI)} onNext={koe.then === 'view:field' && !(save.party || []).includes(CHIKUONJI) ? () => { goNext(koe.then); koeNight('chiku'); } : undefined} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {koe && save && (koe.act === 'chiku' || koe.act === 'chikuAfter') && <Chiku key={koe.act} act={koe.act === 'chiku' ? 'open' : 'after'} skipNight={!koe.night} draw={chikuDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('chiku_night')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n, CHIKUONJI)} onNext={koe.then === 'view:field' && !(save.party || []).includes(GARANDON) ? () => { goNext(koe.then); koeNight('garan'); } : undefined} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {koe && save && (koe.act === 'garan' || koe.act === 'garanAfter') && <Garan key={koe.act} act={koe.act === 'garan' ? 'open' : 'after'} skipNight={!koe.night} draw={garanDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('garan_night')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n, GARANDON)} onNext={koe.then === 'view:field' && !(save.party || []).includes(HINOKAGE) ? () => { goNext(koe.then); koeNight('hino'); } : undefined} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {koe && save && (koe.act === 'hino' || koe.act === 'hinoAfter') && <Hino key={koe.act} act={koe.act === 'hino' ? 'open' : 'after'} skipNight={!koe.night} draw={hinoDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('hino_dusk')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n, HINOKAGE)} onNext={koe.then === 'view:field' && !(save.party || []).includes(KOORINOSUKE) ? () => { goNext(koe.then); koeNight('kori'); } : undefined} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {koe && save && (koe.act === 'kori' || koe.act === 'koriAfter') && <Kori key={koe.act} onGot={taleGot} act={koe.act === 'kori' ? 'open' : 'after'} skipNight={!koe.night} draw={koriDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('kori_sea')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n, KOORINOSUKE)} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {koe && save && koe.act === 'tale' && <KoeTale onEnd={() => setKoe(null)} onLeave={() => setKoe(null)} setQuiet={setKoeQuiet} onGot={taleGot} />}
            {koe && save && (koe.act === 'open' || koe.act === 'after') && <Koe key={koe.act} act={koe.act} skipNight={!koe.night} draw={koeDraw} setQuiet={setKoeQuiet}
                onSeen={() => markSeen('koe_night')} onUsed={ks => persist({ ...save, qdone: [...(save.qdone || []), ...ks].slice(-400) })}
                onWin={n => koeWin(n)} onNext={koe.then === 'view:field' && !(save.party || []).includes(RAIGOKU) ? () => { goNext(koe.then); koeNight('rai'); } : undefined} onLeave={() => setKoe(null)} onAfter={() => { const t = koe.then; setKoe(null); goNext(t); window.scrollTo(0, 0); }} />}
            {talk && <Talk key={talk.id + (talk.then || '')} id={talk.id} onEnd={endTalk} manual /* 2026-12-25 本人「自動再生になってる タップしてから」 */ />}
            {movie && (
                <div data-movie-on onClick={() => setMovie(false)} style={{ position: 'fixed', inset: 0, zIndex: 95, background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 12 }}>
                    <video src="/duel/anthem/anthem.mp4" poster="/duel/anthem/poster.jpg" autoPlay controls playsInline onClick={e => e.stopPropagation()} onEnded={() => setMovie(false)} style={{ width: '100%', maxWidth: 860, aspectRatio: '16 / 9', background: '#000', borderRadius: 8 }} />
                    <button className="q-ghost" onClick={() => setMovie(false)} style={{ ...BACK, width: 'auto' }}>とじる</button>
                </div>
            )}
            {flash > 0 && <div key={flash} style={{ position: 'fixed', inset: 0, background: '#FFF6C8', zIndex: 79, pointerEvents: 'none', animation: 'q-flash .9s forwards' }} />}

            {/* ── 題: WORD MONSTERS(2026-12-11 本人「しょぼすぎる。ちょーはじめたくなるように」)。曲は battle-7 「Hope」= この遊びの主題。WORD DUEL の主題歌の動画は出さない ── */}
            {view === 'title' && !boot && <div data-boot style={{ position: 'fixed', inset: 0, background: '#0B0907' }} />}
            {view === 'title' && boot && (
                <div data-title style={{ position: 'relative', minHeight: '100dvh', overflowX: 'hidden' }}>
                    <div aria-hidden style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.35), rgba(7,5,12,.1) 30%, rgba(7,5,12,.75) 62%, #07050C 88%), center 35% / cover url(/word-monsters/hero.webp)', animation: 'qt-zoom 24s ease-in-out infinite alternate' }} />
                    <div aria-hidden className="qt-rays" />
                    <div aria-hidden className="qt-dust" />
                    <div style={{ position: 'relative', maxWidth: 460, margin: '0 auto', padding: 'calc(env(safe-area-inset-top) + 14px) 18px 30px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                        <div style={{ fontSize: 11, letterSpacing: 3, fontWeight: 900, color: '#FFF6C8', padding: '4px 12px', borderRadius: 99, background: 'rgba(0,0,0,.55)', border: '1px solid rgba(246,200,95,.5)', animation: 'q-in .6s both' }}>TOEIC&reg; L&amp;R 頻出990語 × モンスター151体</div>
                        {/* モンスター: 伝説を大きく後ろに、最終形の相棒3体を前に */}
                        <div data-title-mons style={{ position: 'relative', width: '100%', height: 'min(62vw, 270px)', marginTop: 6 }}>
                            <div style={{ position: 'absolute', left: '50%', top: '-6%', width: '78%', translate: '-50% 0' }}><img data-tp="foe" src={monImg('m150')} alt="" style={{ display: 'block', width: '100%', opacity: .55, filter: 'brightness(.55) drop-shadow(0 0 30px rgba(246,200,95,.6))', animation: 'qt-in 1.2s .2s both, qt-breathe 5s 1.4s ease-in-out infinite' }} /></div>
                            <img src={monImg('m006')} alt="" style={{ position: 'absolute', left: '-2%', bottom: '2%', width: '40%', filter: 'drop-shadow(0 10px 16px rgba(0,0,0,.8))', animation: 'qt-left .8s .55s cubic-bezier(.2,1.3,.4,1) both, q-float 3s 1.4s ease-in-out infinite' }} />
                            <img src={monImg('m009')} alt="" style={{ position: 'absolute', right: '-2%', bottom: '2%', width: '40%', filter: 'drop-shadow(0 10px 16px rgba(0,0,0,.8))', animation: 'qt-right .8s .7s cubic-bezier(.2,1.3,.4,1) both, q-float 3.3s 1.6s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: '50%', bottom: '-4%', width: '52%', translate: '-50% 0' }}><img data-tp="me" src={monImg('m003')} alt="" style={{ display: 'block', width: '100%', filter: 'drop-shadow(0 12px 20px rgba(0,0,0,.85)) drop-shadow(0 0 18px rgba(239,68,68,.45))', animation: 'qt-up .9s .4s cubic-bezier(.2,1.3,.4,1) both, q-float 2.8s 1.4s ease-in-out infinite' }} /></div>
                        </div>
                        <h1 aria-label={MONSTER_GAME.name} style={{ margin: '4px 0 0', lineHeight: .95, animation: 'qt-logo .9s .9s cubic-bezier(.2,1.4,.4,1) both' }}>
                            <span style={{ display: 'block', fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 20, letterSpacing: 14, paddingLeft: 14, color: '#FFF6C8', textShadow: '0 2px 0 #000, 0 0 12px rgba(246,200,95,.8)' }}>{MONSTER_GAME.name.split(' ')[0]}</span>
                            <span className="qt-logo" style={{ display: 'block', fontFamily: '"Arial Black", Arial, sans-serif', fontWeight: 900, fontSize: 'min(13.5vw, 60px)', letterSpacing: 1 }}>{MONSTER_GAME.name.split(' ').slice(1).join(' ')}</span>
                        </h1>
                        <p style={{ fontFamily: serif, fontSize: 16, fontWeight: 800, lineHeight: 1.6, margin: '10px 0 0', textShadow: '0 2px 8px #000, 0 0 2px #000', animation: 'q-in .6s 1.2s both' }}>英単語を当てるたび、相棒が強くなる。<br /><span style={{ color: GOLD }}>151体を集めて、5つの土地を越えろ。</span></p>
                        {/* 開いてすぐ1発撃てる(12/12)。外から来た人が題で何も押さずに帰っていたので、押す前に遊びを見せる */}
                        <TitlePlay onStep={qc} />
                        {/* これは何: 3つだけ */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, width: '100%', marginTop: 14, animation: 'q-in .6s 1.4s both' }}>
                            {[['戦う', '単語の意味を当てて攻撃'], ['集める', '追いつめて仲間に。図鑑151体'], ['覚える', '990語が単語帳に残る']].map(([h, t]) => (
                                <div key={h} style={{ padding: '8px 4px', borderRadius: 12, background: 'rgba(0,0,0,.62)', border: '1px solid rgba(246,200,95,.35)' }}>
                                    <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 900, color: GOLD }}>{h}</div>
                                    <div style={{ fontSize: 10.5, lineHeight: 1.45, color: '#E8D9A8', fontWeight: 700, marginTop: 2 }}>{t}</div>
                                </div>
                            ))}
                        </div>
                        <button className="q-cta" data-start onClick={startTour} style={{ marginTop: 16, fontSize: 21, letterSpacing: 4, minHeight: 62, animation: 'q-in .5s 1.6s both, q-glow 1.6s 2.2s ease-in-out infinite' }}>冒険をはじめる</button>
                        <div style={{ fontSize: 12, fontWeight: 800, color: '#E8D9A8', marginTop: 8, textShadow: '0 1px 4px #000', animation: 'q-in .5s 1.7s both' }}>無料・登録なし。最初の3分で、ぜんぶの遊びを体験できる</div>
                        <div style={{ width: '100%', marginTop: 26 }}>
                            <div style={{ fontSize: 11, letterSpacing: 4, fontWeight: 900, color: GOLD, marginBottom: 8 }}>この旅でできること</div>
                            <Showcase />
                        </div>
                        <button className="q-cta" onClick={startTour} style={{ marginTop: 16 }}>冒険をはじめる</button>
                        <p style={{ fontSize: 10, color: 'rgba(255,246,200,.55)', lineHeight: 1.6, margin: '16px 0 0' }}>TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.</p>
                    </div>
                    <style>{`
                        @keyframes qt-zoom { from { transform: scale(1) } to { transform: scale(1.08) } }
                        @keyframes qt-in { from { opacity: 0; transform: scale(.7) } to { opacity: .55; transform: none } }
                        @keyframes qt-breathe { 0%,100% { transform: scale(1) } 50% { transform: scale(1.04) } }
                        @keyframes qt-up { from { opacity: 0; transform: translateY(60px) scale(.6) } to { opacity: 1; transform: none } }
                        @keyframes qt-left { from { opacity: 0; transform: translateX(-80px) } to { opacity: 1; transform: none } }
                        @keyframes qt-right { from { opacity: 0; transform: translateX(80px) } to { opacity: 1; transform: none } }
                        @keyframes qt-logo { 0% { opacity: 0; transform: scale(2.2); filter: blur(8px) } 100% { opacity: 1; transform: none; filter: none } }
                        @keyframes qt-shine { 0%, 60% { background-position: -150% 0 } 100% { background-position: 250% 0 } }
                        @keyframes qt-spin { to { transform: translate(-50%, -50%) rotate(360deg) } }
                        @keyframes qt-dust { from { background-position: 0 0, 0 0 } to { background-position: 0 -600px, 0 -400px } }
                        .qt-logo { background: linear-gradient(100deg, #B8860B 0%, #FFE9A8 22%, #FFFFFF 30%, #FFE9A8 38%, #D4AF37 60%, #8B5A00 100%); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 1.5px #3b2300; filter: drop-shadow(0 4px 0 #000) drop-shadow(0 0 18px rgba(246,200,95,.7)); animation: qt-shine 4s 1.8s ease-in-out infinite; }
                        .qt-rays { position: fixed; left: 50%; top: 18%; width: 1200px; height: 1200px; transform: translate(-50%, -50%); background: repeating-conic-gradient(rgba(255,233,168,.12) 0 6deg, transparent 6deg 18deg); -webkit-mask-image: radial-gradient(circle, #000 5%, transparent 55%); mask-image: radial-gradient(circle, #000 5%, transparent 55%); animation: qt-spin 60s linear infinite; pointer-events: none; }
                        .qt-dust { position: fixed; inset: 0; pointer-events: none; opacity: .7; background-image: radial-gradient(2px 2px at 20% 30%, #FFE9A8, transparent), radial-gradient(1.5px 1.5px at 70% 60%, #fff, transparent); background-size: 220px 300px, 170px 200px; animation: qt-dust 18s linear infinite; }
                    `}</style>
                </div>
            )}

            {/* ── 相棒えらび(2026-12-11 本人「しょぼい。もっと選びたくなるように」): 3体を並べ、押した子の 進化の先・戦い方・決めの一言 を下に大きく出す。決めるのは下のボタン ── */}
            {view === 'pick' && (() => {
                const p = PARTNERS[look], base = Number(LEADS[look].slice(1));
                const line = [0, 1, 2].map(i => `m${String(base + i).padStart(3, '0')}`);
                const STYLE: Record<El, [string, number][]> = { fire: [['攻める', 5], ['数で押す', 2], ['守る', 2]], water: [['攻める', 3], ['数で押す', 5], ['守る', 3]], grass: [['攻める', 2], ['数で押す', 3], ['守る', 5]] };
                return (
                    <div data-pick style={{ position: 'relative', minHeight: '100dvh' }}>
                        <div aria-hidden style={{ position: 'fixed', inset: 0, background: `radial-gradient(90% 55% at 50% 38%, ${p.color}55, transparent 70%), linear-gradient(180deg, rgba(7,5,12,.55), rgba(7,5,12,.95)), center / cover url(/quest/bg700.webp)`, transition: 'background .4s' }} />
                        <div style={{ position: 'relative', maxWidth: 460, margin: '0 auto', padding: 'calc(env(safe-area-inset-top) + 14px) 16px 24px', boxSizing: 'border-box', textAlign: 'center' }}>
                            <div className="q-lbl">PARTNER</div>
                            <h2 style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 2, margin: '4px 0 4px' }}>最初の相棒を1体えらぶ</h2>
                            <p style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8', margin: 0 }}>ずっといっしょに戦う、旅の先頭の子。<br />押すと、どう育つかが見られる。</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 12 }}>
                                {(Object.keys(PARTNERS) as El[]).map((e, k) => {
                                    const q = PARTNERS[e], on = e === look;
                                    return (
                                        <button key={e} data-partner-look={e} onClick={() => { sx('click'); setLook(e); }} style={{ position: 'relative', padding: '8px 4px 8px', borderRadius: 16, border: `2px solid ${on ? q.color : 'rgba(255,255,255,.18)'}`, background: on ? `linear-gradient(180deg, ${q.color}55, rgba(11,9,7,.85))` : 'rgba(11,9,7,.7)', color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit', transform: on ? 'translateY(-4px) scale(1.04)' : 'none', boxShadow: on ? `0 0 22px ${q.color}aa` : 'none', transition: 'all .25s', animation: `q-in .5s ${.1 + k * .1}s both` }}>
                                            <img src={mon(e)} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', filter: on ? 'drop-shadow(0 6px 10px rgba(0,0,0,.7))' : 'grayscale(.5) brightness(.75)', animation: on ? 'q-float 2.4s ease-in-out infinite' : undefined }} />
                                            <div style={{ fontSize: 10, fontWeight: 900, color: q.color, letterSpacing: 1 }}>{q.el}</div>
                                            <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 900 }}>{q.name}</div>
                                        </button>
                                    );
                                })}
                            </div>
                            {/* 見ている子の詳しく */}
                            <div key={look} data-pick-detail style={{ marginTop: 12, padding: '12px 12px 14px', borderRadius: 18, background: 'rgba(11,9,7,.82)', border: `1.5px solid ${p.color}`, boxShadow: `0 0 30px ${p.color}44`, textAlign: 'left', animation: 'q-in .35s both' }}>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                                    <span style={{ fontFamily: serif, fontSize: 24, fontWeight: 900 }}>{p.name}</span>
                                    <span style={{ fontSize: 11.5, fontWeight: 900, color: p.color, letterSpacing: 1 }}>{p.el}タイプ ・ {p.cls}型</span>
                                </div>
                                <div style={{ fontSize: 14, fontWeight: 800, color: '#FFF6C8', marginTop: 2 }}>「{p.say}」</div>
                                <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 2, color: GOLD, margin: '12px 0 4px' }}>育つとこうなる</div>
                                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                                    {line.map((id, i) => (
                                        <Fragment key={id}>
                                            {i > 0 && <span style={{ color: p.color, fontWeight: 900, fontSize: 18, paddingBottom: 30 }}>›</span>}
                                            <div style={{ textAlign: 'center', flex: 1 }}>
                                                <img src={monImg(id)} alt="" style={{ width: `${62 + i * 12}%`, aspectRatio: '1', objectFit: 'contain', filter: i ? `brightness(${i === 2 ? .9 : 1}) drop-shadow(0 0 10px ${p.color}88)` : 'none', animation: `q-in .4s ${.15 + i * .15}s both` }} />
                                                <div style={{ fontSize: 11.5, fontWeight: 900 }}>{MON[id]?.n}</div>
                                                <div style={{ fontSize: 9.5, color: '#A8A29E', fontWeight: 800 }}>{['はじめ', `Lv ${EVO[1]}`, `Lv ${EVO[2]}`][i]}</div>
                                            </div>
                                        </Fragment>
                                    ))}
                                </div>
                                <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 2, color: GOLD, margin: '12px 0 4px' }}>戦い方</div>
                                {STYLE[look].map(([t, n]) => (
                                    <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                                        <span style={{ width: 64, fontSize: 12, fontWeight: 800, color: '#E8D9A8' }}>{t}</span>
                                        <span style={{ flex: 1, display: 'flex', gap: 3 }}>{[1, 2, 3, 4, 5].map(i => <i key={i} style={{ flex: 1, height: 8, borderRadius: 3, background: i <= n ? p.color : 'rgba(255,255,255,.12)' }} />)}</span>
                                    </div>
                                ))}
                            </div>
                            <button className="q-cta" data-partner={look} onClick={() => begin(look)} style={{ position: 'sticky', bottom: 'calc(env(safe-area-inset-bottom) + 10px)', zIndex: 3, marginTop: 14, minHeight: 60, fontSize: 19, letterSpacing: 2, background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, animation: 'q-glow 1.6s ease-in-out infinite' }}>{p.name}と旅に出る</button>
                            <div style={{ fontSize: 11.5, color: '#A8A29E', marginTop: 8 }}>決めたら、すぐに力だめしの1戦。どの子でも最後まで行ける</div>
                        </div>
                    </div>
                );
            })()}

            {/* ── 野生との1戦(レベル判定) ── */}
            {view === 'battle' && P && el && (
                <div data-fx-root style={{ ...col, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                    <div style={bg('/study-monster/battle.webp', .25)} />
                    {judgeHow && (
                        <div data-judge-how style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'radial-gradient(100% 60% at 50% 20%, rgba(234,179,8,.25), rgba(7,5,12,.96) 65%), rgba(7,5,12,.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'calc(env(safe-area-inset-top) + 18px) 18px 20px', overflowY: 'auto', textAlign: 'center', animation: 'q-in .35s both' }}>
                            <div className="q-lbl">FIRST BATTLE</div>
                            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, marginTop: 6 }}>
                                <img src={mon(el)} alt="" style={{ width: 92, height: 92, objectFit: 'contain', animation: 'q-float 2.2s ease-in-out infinite' }} />
                                <span style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 22, color: GOLD, paddingBottom: 30, textShadow: '0 2px 0 #000' }}>VS</span>
                                <img src={WILD.img} alt="" style={{ width: 92, height: 92, objectFit: 'contain', transform: 'scaleX(-1)', animation: 'q-float 2.6s .3s ease-in-out infinite' }} />
                            </div>
                            <h2 style={{ fontFamily: serif, fontWeight: 900, fontSize: 28, letterSpacing: 3, margin: '6px 0 2px', textShadow: `0 0 18px ${GOLD}` }}>力だめしの1戦</h2>
                            <div style={{ fontSize: 13.5, fontWeight: 800, color: GOLD }}>野生の{WILD.name}が、英単語を撃ってくる</div>
                            <div style={{ width: '100%', maxWidth: 380, display: 'grid', gap: 8, marginTop: 14, textAlign: 'left' }}>
                                {([
                                    ['やり方', mouse ? '英単語の札が飛んでくる。上の3つの意味から、正しいものを押す' : '英単語の札が飛んでくる。札をつかんで、上の3つの意味の玉から正しいほうへ はじき返す', GOLD],
                                    ['決まること', '500 → 600 → 700 → 800 → 900 と、帯ごとに2枚ずつ。2枚とも当てたら次の帯へ。止まった帯が、君の旅の出発点になる', '#86EFAC'],
                                    ['知らない時', '「見送る」でいい。外しても減るものは無い。知らない単語は単語帳に入って、あとで覚えられる', '#C4B5FD'],
                                ] as [string, string, string][]).map(([k, t, c]) => (
                                    <div key={k} style={{ display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 12, background: 'rgba(0,0,0,.5)', border: '1px solid rgba(246,200,95,.22)' }}>
                                        <span style={{ flex: 'none', minWidth: 66, fontSize: 10.5, fontWeight: 900, color: c, paddingTop: 2 }}>{k}</span>
                                        <span style={{ fontSize: 13.5, lineHeight: 1.6, color: '#FFF6C8', fontWeight: 700 }}>{t}</span>
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', gap: 4, justifyContent: 'center', marginTop: 14 }}>{BANDS.map((b, i) => <span key={b} style={{ fontSize: 12, fontWeight: 900, padding: '4px 10px', borderRadius: 99, border: `1px solid ${i ? 'rgba(255,246,200,.3)' : GOLD}`, background: i ? 'rgba(0,0,0,.4)' : 'rgba(246,200,95,.25)', color: '#FFF6C8' }}>{b}</span>)}</div>
                            <button className="q-cta" data-judge-go onClick={judgeGo} style={{ marginTop: 16, maxWidth: 340, minHeight: 58, fontSize: 20, letterSpacing: 4, animation: 'q-glow 1.6s ease-in-out infinite' }}>戦う</button>
                        </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1 }}><Bar v={wildHp} max={10} color="#EAB308" label={`野生の${WILD.name}`} /></div>
                        <button onClick={toggleMute} className="q-ghost" style={{ width: 'auto', padding: '5px 10px', fontSize: 11 }}>{mute ? '音 OFF' : '音 ON'}</button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4, position: 'relative' }}>
                        <img data-fx-foe src={WILD.img} alt="" width={120} height={120} style={{ width: short ? 60 : 120, height: short ? 60 : 120, objectFit: 'contain', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.7))', animation: phase === 'win' ? 'q-break .8s forwards' : 'q-float 2.6s ease-in-out infinite' }} />
                    </div>

                    {/* 判定の段: 何を決めている戦いかを、いつも上に一言で */}
                    <div data-judge-what style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 800, color: '#E8D9A8', margin: '0 0 4px', textShadow: '0 1px 3px #000' }}>出発点を決める力だめし ・ <b style={{ color: GOLD }}>2枚とも当てたら次の帯へ</b></div>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'center', margin: '0 0 8px' }}>
                        {BANDS.map((b, i) => {
                            const done = i < bi || (i === bi && ['turn', 'spell', 'spellres', 'win'].includes(phase));
                            const bad = judge[i].some(c => miss.includes(c.id));
                            return <span key={b} style={{ fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 99, border: `1px solid ${i === bi && !done ? GOLD : 'rgba(255,246,200,.3)'}`, background: done ? (bad ? 'rgba(239,68,68,.35)' : 'rgba(34,197,94,.3)') : i === bi ? 'rgba(246,200,95,.2)' : 'rgba(0,0,0,.4)', color: '#FFF6C8' }}>{b}</span>;
                        })}
                    </div>

                    {/* 札 */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: short ? 196 : 340, position: 'relative' }}>
                        {/* 意味の玉。札をここへ投げる(押してもいい) */}
                        {card && ['ask', 'hit'].includes(phase) && order.length > 0 && (
                            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6, zIndex: 3 }}>
                                {order.map((c, i) => {
                                    const right = pick !== null && c === card.ja, wrong = pick === c && c !== card.ja;
                                    return (
                                        <button key={c} ref={el2 => { orbRefs.current[i] = el2; }} onClick={() => throwAt(i)} data-orb={i}
                                            className={`q-orb${aim === i ? ' on' : ''}${right ? ' right' : ''}${wrong ? ' wrong' : ''}`}
                                            style={{ marginTop: i === 1 ? 0 : short ? 12 : 26, fontSize: c.length > 7 ? 11.5 : c.length > 5 ? 12.5 : undefined, borderRadius: c.length > 7 ? 24 : undefined, animation: `q-orbin .45s ${i * .07}s both, q-float ${2.2 + i * .35}s ${.5 + i * .2}s ease-in-out infinite`, opacity: pick && !right && !wrong ? .25 : undefined }}>{c}</button>
                                    );
                                })}
                            </div>
                        )}
                        {card && ['appear', 'ask', 'quiz', 'hit', 'miss'].includes(phase) && (
                            <div key={card.id} data-answer={process.env.NODE_ENV !== 'production' ? card.ja : undefined} style={{ position: 'relative', marginTop: phase === 'miss' ? 0 : short ? 60 : 96, zIndex: 4, animation: phase === 'hit' ? undefined : 'q-drop .55s cubic-bezier(.2,1.2,.4,1) both' }}>
                                <div ref={cardRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                                    style={{ cursor: phase === 'ask' ? 'grab' : 'default', touchAction: 'none', userSelect: 'none',
                                        transform: fly ? `translate(${fly.x}px, ${fly.y}px) scale(${fly.down ? .8 : .32}) rotate(${fly.down ? 0 : 540}deg)` : drag ? `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 14}deg) scale(${1 + Math.min(.08, Math.max(0, -drag.y) / 900)})` : 'none',
                                        transition: drag && !fly ? 'none' : fly ? 'transform .26s cubic-bezier(.3,.6,.4,1), opacity .2s .2s' : 'transform .3s cubic-bezier(.2,1.4,.4,1)',
                                        opacity: phase === 'hit' || (fly?.down) ? 0 : 1, filter: aim >= 0 ? `drop-shadow(0 0 18px ${GOLD})` : undefined }}>
                                    <DuelCard spec={{ ...card.spec, ability: 'NONE', spell: undefined, ja: phase === 'miss' || phase === 'hit' ? card.spec.ja : '' }} w={short ? (phase === 'miss' ? 80 : 98) : phase === 'miss' ? 112 : 168} noCost />
                                </div>
                            </div>
                        )}
                        {/* 外した札の意味と次へ: 札のすぐ下に出す。下の端に置くと見えない端末がある(2026-12-10 本人「下にボタン出しちゃだめ」) */}
                        {phase === 'miss' && card && (
                            <div data-miss style={{ position: 'relative', zIndex: 5, width: '100%', marginTop: 10, animation: 'q-in .3s both' }}>
                                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(11,9,7,.85)', border: '1px solid rgba(255,246,200,.3)', marginBottom: 8 }}>
                                    <div style={{ fontSize: 15, fontWeight: 800 }}><span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', color: GOLD }}>{card.word}</span> = {card.ja}</div>
                                    <div style={{ fontFamily: 'Georgia, serif', fontSize: 13.5, lineHeight: 1.55, marginTop: 6, color: '#FFF6C8' }}>{card.line}</div>
                                    <div style={{ fontSize: 12, lineHeight: 1.6, marginTop: 3, color: '#C9BB94' }}>{card.lineJa}</div>
                                </div>
                                <button className="q-btn" onClick={next} style={{ borderColor: GOLD }}>新しい札を入手 ・ 次へ</button>
                            </div>
                        )}
                        {phase === 'turn' && (
                            <div style={{ textAlign: 'center', animation: 'q-in .5s both' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, minHeight: 90 }}>
                                    {ok.slice(0, 8).map((id, k) => { const c = byId(id); return c ? <div key={id} style={{ marginLeft: k ? -44 : 0, transform: `rotate(${(k - (Math.min(ok.length, 8) - 1) / 2) * 7}deg)`, animation: `q-charge .7s ${1.1 + k * .08}s forwards` }}><DuelCard spec={{ ...c.spec, ability: 'NONE', spell: undefined }} w={64} noCost /></div> : null; })}
                                </div>
                                <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0, textShadow: '0 1px 4px #000' }}>
                                    {ok.length ? <>{P.name}が、見切った札 <b style={{ color: GOLD }}>{ok.length}枚</b> の力をためる。</> : <>{P.name}が、力をためる。</>}
                                </p>
                            </div>
                        )}
                        {(phase === 'spell' || phase === 'spellres') && p5 && (
                            <div style={{ width: '100%', animation: 'q-in .45s both' }}>
                                <div className="q-lbl" style={{ textAlign: 'center' }}>必殺技の詠唱 ・ Part 5 形式</div>
                                <div style={{ margin: '10px 0 0', padding: '16px 16px', borderRadius: 12, background: 'linear-gradient(180deg, #F7EED6, #E9DCB8)', color: '#2A1F08', border: `2px solid ${GOLD}`, fontFamily: 'Georgia, serif', fontSize: 15.5, lineHeight: 1.65, animation: 'q-glow 2.4s ease-in-out infinite' }}>{p5.s}</div>
                            </div>
                        )}
                        {phase === 'win' && (
                            <div style={{ textAlign: 'center', animation: 'q-in .6s .5s both' }}>
                                <img src={WILD.img} alt="" width={110} height={110} style={{ width: 110, height: 110, objectFit: 'contain', filter: 'drop-shadow(0 0 18px rgba(246,200,95,.7))' }} />
                                <p style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 2, margin: '6px 0 4px' }}>{WILD.name}が 仲間に加わった</p>
                                <p style={{ fontSize: 13, color: '#E8D9A8', margin: 0 }}>見切った札 {ok.length}枚 ・ 手に入れた札 {miss.length}枚</p>
                            </div>
                        )}
                    </div>

                    {/* 相棒 */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, margin: '6px 0 12px' }}>
                        <span data-fx-me style={{ display: 'block', flex: 'none', animation: 'q-float 2.2s ease-in-out infinite' }}><img src={mon(el)} alt="" width={96} height={96} style={{ display: 'block', width: 96, height: 96, objectFit: 'contain', filter: `drop-shadow(0 8px 14px rgba(0,0,0,.7)) drop-shadow(0 0 10px ${P.color}88)`, transform: 'scaleX(-1)' }} /></span>
                        <div style={{ flex: 1, paddingBottom: 10 }}><Bar v={myHp} max={20} color={P.color} label={`${P.name} ・ ${P.cls}`} /></div>
                    </div>

                    {/* 操作 */}
                    <div data-ops style={{ minHeight: 150 }}>
                        {phase === 'ask' && card && (
                            <div style={{ animation: 'q-in .3s both' }}>
                                <p style={{ textAlign: 'center', fontSize: 14, margin: '0 0 6px', textShadow: '0 1px 4px #000' }}>{WILD.name}が <b style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 17, color: GOLD }}>{card.word}</b> を放った</p>
                                <p className="q-hint">{mouse ? '上の3つから、正しい意味を選べ' : '札をつかんで、正しい意味へ はじき返せ'}</p>
                                <button className="q-ghost" onClick={pass} style={{ marginTop: 12, padding: '9px 12px', fontSize: 13 }}>{mouse ? 'わからない(見送る)' : '見送る(下にはらっても同じ)'}</button>
                            </div>
                        )}
                        {phase === 'turn' && <button className="q-cta" onClick={toSpell} style={{ animation: 'q-in .4s 1.6s both' }}>必殺技を放つ</button>}
                        {phase === 'spell' && p5 && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, animation: 'q-in .3s both' }}>
                                {p5.c.map((c, i) => <button key={c} className="q-btn" onClick={() => castSpell(i)} style={{ fontFamily: 'Georgia, serif', fontSize: 15 }}>{c}</button>)}
                            </div>
                        )}
                        {phase === 'spellres' && p5 && p5pick !== null && (
                            <div style={{ animation: 'q-in .3s both' }}>
                                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(11,9,7,.88)', border: `1px solid ${p5pick === p5.a ? '#22C55E' : '#EF4444'}`, marginBottom: 10 }}>
                                    <div style={{ fontWeight: 900, fontSize: 15, color: p5pick === p5.a ? '#86EFAC' : '#FCA5A5' }}>{p5pick === p5.a ? '詠唱成功 ・ 2倍' : `正解は ${p5.c[p5.a]}`}{p5.tag ? <span style={{ fontSize: 11, color: '#C9BB94', marginLeft: 8 }}>{p5.tag}</span> : null}</div>
                                    <div style={{ fontSize: 12.5, lineHeight: 1.7, marginTop: 6, color: '#E8D9A8' }}>{p5.n}</div>
                                </div>
                                <button className="q-cta" onClick={() => finish(p5pick === p5.a)}>{p5pick === p5.a ? '必殺技を放つ' : 'それでも押し切る'}</button>
                            </div>
                        )}
                        {phase === 'win' && <button className="q-cta" onClick={() => { if (seenIt('after_judge')) setView('result'); else scene('after_judge', 'view:result'); }} style={{ animation: 'q-in .4s 1.2s both' }}>出発点を見る</button>}
                    </div>
                </div>
            )}

            {/* 出会いの場面: 野生を押すと、金の帯が走って影から姿が出る。そのあと本編の対戦へ */}
            {enc && MON[enc.k] && <Encounter key={enc.k} out={!!enc.out} onGone={() => setEnc(null)} shy={enc.shy} long={!!enc.long} bg={arenaBg(enc.land || fieldCur)} grass={(enc.land || fieldCur) === 500 && ![503, 504, 507].includes(area || 0) && !['water', 'earth'].includes(fxEl(MON[enc.k].el)) ? GRASS_TONE[area || 0] || 'green' : ''}
                prefix={!(save?.party || []).includes(enc.k) && altarStars(enc.k) > 0 ? '祠で見た' : '野生の'} fresh={!(save?.party || []).some(p => MON[p]?.m.line === MON[enc.k].m.line)}
                mon={{ name: MON[enc.k].n, img: monImg(enc.k), el: MON[enc.k].el, color: MON[enc.k].c, lv: lvOf(startXp(enc.k)), no: MON[enc.k].m.no, trait: charmOf(enc.k)?.trait, rarity: MON[enc.k].m.rarity }} />}
            {bt && save && <Battle key={`${bt.k}${bt.kind}${bt.land}`} soft={bt.kind === 'gym' && bt.land === 500} me={bt.me} foe={bt.foe} kind={bt.kind} owner={bt.owner || undefined} bg={arenaBg(bt.land)} air={({ 500: 'leaf', 600: 'sea', 700: 'gear', 800: 'snow', 900: 'royal' } as const)[bt.land as 500]} grand={bt.kind === 'wild' && (MON[bt.k]?.m.rarity === 'legend' || MON[bt.k]?.m.rarity === 'myth')} types={D.types} ask={bt.ask} skip={skipNow} strip={[...new Set([bt.foe[bt.foe.length - 1].id, ...bt.foe.map(u => u.id), ...poolOf(bt.land)])].slice(0, 7).map(k => ({ id: k, img: monImg(k) }))} onDone={btDone} say={say} sfx={sx} />}
            {/* 勝った時: 経験が走り、言葉が飛んで 990 の数字が増える(Deluxe.tsx)。負けた時は 下の札のまま */}
            {res?.win && save && (() => {
                const f = (x: number) => { const l = lvOf(x); return Math.max(0, Math.min(1, (x - xpAt(l)) / (xpAt(l + 1) - xpAt(l)))); }, total = starCount().any, evs = res.rows.filter(r => r.evo && MON[r.evo]);
                return <div data-res="win"><WinScene words={(res.words || []).map(x => ({ w: x.w, j: x.j, k: x.k }))} exp={res.total} total={total} totalBefore={Math.max(0, total - (res.words || []).filter(x => x.k === 'new').length)} next={res.tease || null}
                    rows={[...res.rows].sort((a, z) => Number(z.fought) - Number(a.fought)).slice(0, 6).filter(r => MON[r.id]).map(r => ({ id: r.id, name: MON[r.id].n, img: monImg(r.id), color: MON[r.id].c, lv0: lvOf(r.x0), lv1: lvOf(r.x1), p0: f(r.x0), p1: f(r.x1), add: r.add, fought: r.fought, evo: r.evo && MON[r.evo] ? { name: MON[r.evo].n, img: monImg(r.evo) } : undefined, move: r.got[0] }))}
                    onDone={() => { const go = res.go; if (evs.length) { setRes(null); setEvoQ({ list: evs.map(r => ({ from: r.id, to: r.evo!, lv: lvOf(r.x1) })), go }); } else go(); }} /></div>;
            })()}
            {evoQ && evoQ.list[0] && <div data-evo-side><EvoScene key={evoQ.list[0].to} {...evoOf(evoQ.list[0].from, evoQ.list[0].to)} lv={evoQ.list[0].lv} onDone={() => { const q = evoQ; if (q.list.length > 1) setEvoQ({ ...q, list: q.list.slice(1) }); else { setEvoQ(null); q.go(); } }} /></div>}
            {landIn !== null && <div data-land-in={landIn}><LandScene no={BANDS.indexOf(landIn) + 1} name={LANDS[BANDS.indexOf(landIn)]?.name || ''} bg={LAND_BG[landIn]} shadow={legendOf(landIn) ? monImg(legendOf(landIn)!) : undefined} line={LAND_LINE[landIn] || ''} onDone={() => { setLandIn(null); goNext(`land:${landIn}`); }} /></div>}
            {res && !res.win && save && (
                <div data-res style={{ position: 'fixed', inset: 0, zIndex: 850, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, background: 'rgba(6,5,4,.86)', backdropFilter: 'blur(3px)', animation: 'q-in .3s both' }}>
                    <div style={{ width: '100%', maxWidth: 460, maxHeight: '100%', overflowY: 'auto', borderRadius: 18, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg,#1B150C,#0B0907)', color: '#FFF8E2', padding: '16px 16px 14px', boxShadow: '0 20px 60px rgba(0,0,0,.6)' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                            <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, letterSpacing: 4, color: res.win ? GOLD : res.near ? '#FCA5A5' : '#C9BB94' }}>{res.win ? '勝利' : res.near ? '惜しい' : '敗北'}</span>
                            <span style={{ fontSize: 13, color: '#E8D9A8' }}>経験 +{res.total}{res.first ? ' ・ 今日の初勝利で3倍' : ''}</span>
                        </div>
                        {/* この戦いのことば: 初めて当てた語・取り返した語・外した語(また出る)。戦いの結果は経験だけでなく、ことばで見せる(2026-12-09 本質) */}
                        {res.words && res.words.length > 0 && (
                            <div data-res-words style={{ margin: '10px 0 0', padding: '9px 10px', borderRadius: 14, background: 'rgba(0,0,0,.35)', border: '1px solid rgba(246,200,95,.35)', textAlign: 'left' }}>
                                <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: GOLD, marginBottom: 6 }}>この戦いのことば{res.words.some(x => x.k === 'new') ? ` ・ 新しく ${res.words.filter(x => x.k === 'new').length}語` : ''}</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                    {res.words.slice(0, 12).map((x, i) => {
                                        const c = x.k === 'new' ? GOLD : x.k === 'again' ? '#86EFAC' : x.k === 'miss' ? '#FCA5A5' : '#C9BB94';
                                        return <span key={i} data-res-word={x.k} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 5, padding: '3px 8px', borderRadius: 99, border: `1px solid ${c}`, background: x.k === 'new' ? 'rgba(120,90,20,.55)' : 'rgba(255,255,255,.05)', maxWidth: '100%' }}>
                                            <span style={{ fontSize: 9, fontWeight: 900, color: c, flex: 'none' }}>{x.k === 'new' ? 'NEW' : x.k === 'again' ? '取り返した' : x.k === 'miss' ? 'また出る' : '○'}</span>
                                            <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 13.5, color: '#FFF8E2' }}>{x.w}</span>
                                            <span style={{ fontSize: 10.5, color: '#C9BB94', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{x.j}</span>
                                        </span>;
                                    })}
                                </div>
                            </div>
                        )}
                        <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                            {res.rows.map((r, i) => {
                                const l0 = lvOf(r.x0), l1 = lvOf(r.x1), up = l1 > l0;
                                const p0 = up ? 0 : (r.x0 - xpAt(l0)) / (xpAt(l0 + 1) - xpAt(l0)), p1 = (r.x1 - xpAt(l1)) / (xpAt(l1 + 1) - xpAt(l1));
                                const nm = nextMove(tOf(r.id), l1), st = MON[r.id]?.m.stage || 1, evAt = nextStage(r.id) ? EVO[st] : 0;
                                return (
                                    <div key={r.id} data-res-row={r.id} ref={e => { if (e && up && !e.dataset.fx) { e.dataset.fx = '1'; window.setTimeout(() => levelFx(e), 750 + i * 140); } }} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', borderRadius: 12, background: 'rgba(255,246,200,.06)', border: `1px solid ${up ? GOLD : 'rgba(255,246,200,.14)'}`, animation: `q-in .35s ${.1 + i * .09}s both` }}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={monImg(r.evo || r.id)} alt="" width={46} height={46} style={{ width: 46, height: 46, objectFit: 'contain', flex: 'none', filter: (save.shiny || []).includes(r.id) ? SHINY : undefined, animation: r.evo ? 'q-res-evo 1.2s .5s both' : undefined }} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                                                <span style={{ fontWeight: 900, fontSize: 14.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{MON[r.id]?.n}</span>
                                                <span style={{ fontSize: 10.5, color: r.fought ? GOLD : '#9C9072', flex: 'none' }}>{r.fought ? '戦った' : '控え ・ 経験半分'}</span>
                                                <span style={{ marginLeft: 'auto', flex: 'none', fontFamily: serif, fontWeight: 900, fontSize: 14, color: up ? GOLD : '#FFF8E2' }}>{up ? `Lv ${l0} → ${l1}` : `Lv ${l1}`}</span>
                                            </div>
                                            <div style={{ position: 'relative', height: 7, borderRadius: 99, background: 'rgba(0,0,0,.55)', margin: '5px 0 4px', overflow: 'hidden' }}>
                                                <div style={{ position: 'absolute', inset: 0, width: `${Math.round(p1 * 100)}%`, borderRadius: 99, background: `linear-gradient(90deg,#7DD3FC,#38BDF8)`, ['--p0' as string]: `${Math.round(p0 * 100)}%`, animation: `q-res-bar .9s ${.35 + i * .09}s both cubic-bezier(.3,.7,.3,1)` }} />
                                            </div>
                                            <div style={{ fontSize: 11.5, color: '#C9BB94', lineHeight: 1.5 }}>
                                                +{r.add}
                                                {r.got.length > 0 && <span style={{ color: GOLD, fontWeight: 900 }}> ・ 「{r.got.join('」「')}」を覚えた</span>}
                                                {nm && <span> ・ Lv {nm.lv} で{nm.kind}「{nm.name}」</span>}
                                                {r.evo && MON[r.evo] && <span style={{ color: GOLD, fontWeight: 900 }}> ・ {MON[r.evo].n}に 進化した</span>}
                                                {evAt > 0 && l1 < evAt && <span> ・ Lv {evAt} で進化</span>}
                                                {evAt > 0 && l1 >= evAt && i === 0 && <span style={{ color: GOLD, fontWeight: 900 }}> ・ 進化する</span>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div data-res-next style={{ margin: '10px 0 12px', padding: '9px 12px', borderRadius: 12, border: `1px solid ${GOLD}`, background: 'rgba(246,200,95,.1)', fontSize: 14, fontWeight: 900, lineHeight: 1.5 }}>{res.next}</div>
                        {res.near && <div data-res-near style={{ margin: '0 0 8px', padding: '8px 12px', borderRadius: 12, background: 'rgba(127,29,29,.45)', border: '1px solid #F87171', fontSize: 14, fontWeight: 900, textAlign: 'center' }}>あと一撃だった ・ 相手の体力 残り{res.near}%</div>}
                        <div style={{ position: 'sticky', bottom: 0, margin: '0 -6px', padding: '10px 6px 4px', background: 'linear-gradient(180deg, rgba(20,16,10,0), #14100A 16px)' }}>
                        {res.retry && <button data-res-retry className="q-cta" onClick={res.retry} style={{ marginBottom: 8, background: res.near ? 'linear-gradient(180deg, #F87171, #B91C1C)' : undefined, color: res.near ? '#FFF8E2' : undefined }}>{res.near ? 'すぐにもう一度' : 'もう一度 挑む'}</button>}
                        <button data-res-go className="q-cta" onClick={res.go} style={res.retry ? { background: 'rgba(11,9,7,.6)', color: '#FFF8E2', border: '1px solid rgba(255,246,200,.35)', boxShadow: 'none' } : undefined}>{res.retry ? '野原へ戻る' : 'つづける'}</button></div>
                    </div>
                </div>
            )}
            {daily && save && <Daily onClose={() => setDaily(false)} onReward={dailyReward} sfx={sx} />}
            {book !== null && save && wl && <WordBook words={wl} band={book} say={say} sfx={sx} buddy={save.party?.[0] ? { img: monImg(save.party[0]), name: MON[save.party[0]]?.n || '' } : undefined} onDone={bookDone} onClose={() => setBook(null)} />}
            {needCheck && <Check words={wl!} wrongOf={x => wrongJa(wl!, x)} again={!!save?.lvl} say={say} sfx={sx}
                onDone={(lvl, right, wrong) => { qc(`q_check_${lvl}`); markWords(right, wrong); checkSet(lvl); }}
                onSkip={() => { qc('q_check_skip'); checkSet(save?.lvl || (live && !live.m.thin ? Math.min(900, Math.max(500, Math.floor(live.m.total / 100) * 100)) : save?.wb || 500)); }} />}
            {sk?.hunt && save && MON[sk.k] && <Hunt skip={skipNow} mon={{ trait: charmOf(sk.k)?.trait, name: MON[sk.k].n, img: monImg(sk.k), el: MON[sk.k].el, color: MON[sk.k].c, lv: lvOf(startXp(sk.k)), shiny: sk.shy, had: (save.party || []).includes(sk.k) }} team={sk.hunt.team} plus={sk.hunt.plus} seek={seek || undefined} hot={sk.hunt.hot} hp0={sk.hunt.hp} draw={sk.hunt.draw} bg={arenaBg(sk.land)} onDone={(w, q, r, x, e) => skDone(w, r, x, q, e)} say={say} sfx={sx} />}
            {skipOn && !skipNow && !talk && (bt || sk || (view === 'exam' && exam)) && <button data-skip-en onClick={() => { if (bt || sk) setSkipNow(true); else if (exam?.mode === 'badge') badgeWin(exam.land); else if (exam) finishTrial({ ...exam, ok: exam.qs.length }); }} style={{ position: 'fixed', zIndex: 860, right: 8, top: '43%', minHeight: 44, padding: '0 16px', borderRadius: 99, border: `1.5px solid ${GOLD}`, background: 'rgba(11,9,7,.88)', color: '#FFF8E2', fontSize: 14, fontWeight: 900, fontFamily: 'inherit', cursor: 'pointer' }}>とばす</button>}
            {sk && !sk.hunt && save && MON[sk.k] && <Skirmish skip={skipNow} mon={{ trait: charmOf(sk.k)?.trait, quirk: charmOf(sk.k)?.quirk, name: MON[sk.k].n, img: monImg(sk.k), el: MON[sk.k].el, color: MON[sk.k].c, lv: lvOf(startXp(sk.k)), shiny: sk.shy, had: (save.party || []).includes(sk.k) }} lead={{ name: MON[save.party?.[0] || '']?.n || '相棒', img: monImg(save.party?.[0] || 'm001'), el: MON[save.party?.[0] || '']?.el, color: MON[save.party?.[0] || '']?.c }} qs={sk.qs} need={sk.need} bg={arenaBg(sk.land)} strip={[sk.k, ...poolOf(sk.land).filter(k => k !== sk.k).slice(0, 6)].map(k => ({ id: k, img: monImg(k) }))} onDone={skDone} say={say} sfx={sx} nameless={!!sk.nl} />}
            {view === 'field' && save && <LandFx key={`ffx${fieldCur}-${area}`} land={fieldCur} place={area} front />}
            {/* ── 野原: 土地を歩いて野生と出会う。押すとカードバトル ── */}
            {view === 'field' && save && (() => {
                const party = save.party || [];
                const open = opened, cur = fieldCur;
                const badges = save.badges || [];
                const gymOk = trail(cur) >= UNLOCK, gymDone = badges.includes(cur);
                // ジムに勝ったがバッジ試験にまだ受かっていない(試験を閉じた・落ちた・途中で閉じた)。ジム戦なしで試験から受け直す(quest-05.3)
                const examNow = beaten(`gym${cur}`) && !gymDone;
                const land = LANDS[BANDS.indexOf(cur)] || LANDS[0];
                const goLand = (b: number) => { const n = { ...save, land: b, tut: undefined }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 同上 */ } setSave(n); setSeed(x => x + 1); setSheet(null); setArea(null); try { localStorage.removeItem(AREA_KEY); } catch { /* 同上 */ } show(`${LANDS[BANDS.indexOf(b)].name}へ`); };
                // 出る野生: まだ封じていない子を先に。草むらを探すと入れ替わる
                const pool = poolOf(cur);
                const r = rngOf(seed * 131 + cur);
                const fresh = pool.filter(k => !party.includes(k)), seen = pool.filter(k => party.includes(k));
                const pickN = (a: string[], n: number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.slice(0, n); };
                const wilds = [...pickN(fresh, 3), ...pickN(seen, 3)].slice(0, 3);
                const leg = legendOf(cur);
                const legOn = cur !== 900 && leg && !party.includes(leg) && caughtIn(cur) >= 5;   // 王城の伝説は団長の戦いで出る
                const mythOn = MYTH && !party.includes(MYTH) && party.length >= 30 && r() < .06;
                const spots = [{ x: 25, y: 4, s: .8 }, { x: 74, y: 22, s: .93 }, { x: 44, y: 48, s: 1.12 }];   // 奥は小さく、手前は大きく
                // 草むらの鳴き声: 姿の見えない子が1体。まだ封じていない子を先に
                const hid = pickN(fresh.filter(k => !wilds.includes(k)), 1)[0] || pickN(pool.filter(k => !wilds.includes(k)), 1)[0];
                const cryAt = r() < .5 ? { x: 22, y: 0 } : { x: 72, y: 0 };
                // 色違い: 草むらを探すたびに、5%で1体が色ちがい(?shiny で必ず)
                const shinyK = r() < .05 || forceShiny.current ? wilds[Math.floor(r() * wilds.length)] : null;
                const edgeTag = (k: string) => { const e = lead ? edgeOf(lead, k) : 0; return e ? <span data-edge={e} style={{ marginLeft: 5, padding: '0 6px', borderRadius: 99, fontSize: 10.5, fontWeight: 900, background: e > 0 ? '#22C55E' : '#EF4444', color: '#0B0907' }}>{e > 0 ? '有利' : '不利'}</span> : null; };
                const edgeTxt = (k: string) => { const e = lead ? edgeOf(lead, k) : 0; return `相手は${MON[k]?.el || ''}${e > 0 ? ' ・ 有利' : e < 0 ? ' ・ 不利' : ''}`; };
                // 住人の手紙: 戦うたびに1通。全問当てると、お礼にこの土地の子を1体
                const mailOn = !save.mailAt || (save.caughtAt || 0) > save.mailAt;
                const gift = fresh.find(k => k !== hid && !wilds.includes(k)) || fresh[0];
                const awakeOn = !seenIt(`awake${cur}`) && party.length >= 3;
                const lead = party[0], xp = lead ? xpIn(save, lead) : 0, lv = lvOf(xp);
                const need = (lv * lv) * 12, have = ((lv - 1) * (lv - 1)) * 12;
                const nextB = BANDS[BANDS.indexOf(cur) + 1];
                const nowStep = [
                    ...(save.tut && cur === 500 ? [{ t: TUT[save.tut]?.t || '', s: '', done: false }] : []),
                    // 下の行き先ボタンと同じ順で言う(上は「ジムに勝つ」、下は「白紙団」と食い違っていた 2026-12-22)
                    ...(cur === 900 && gymDone && !beaten('boss900') ? [{ t: `団長${who('boss')}に会いに行く`, s: '', done: false }] : []),
                    ...(examNow ? [{ t: 'バッジ試験を受ける', s: '', done: false }] : []),
                    ...(!gymDone && cur <= 800 && ST.scenes[`dan_${cur}`] && !beaten(`dan${cur}`) && (cur === 500 ? trail(500) >= 2 : beaten(`rival${cur}`)) ? [{ t: '白紙団を止める', s: '', done: false }] : []),
                    ...(!gymDone && gymOk && cur >= 600 && !beaten(`rival${cur}`) ? [{ t: `${who('kai')}と勝負する`, s: '', done: false }] : []),
                    { t: `草むら・水辺・岩場で あと${Math.max(0, UNLOCK - trail(cur))}種 仲間にする`, s: '', done: gymOk },
                    { t: `ジムの${who(`g${cur}`)}に勝つ`, s: '', done: gymDone },
                    cur === 900 ? { t: `団長${who('boss')}を倒す`, s: '', done: beaten('boss900') } : { t: `道しるべから ${LANDS[BANDS.indexOf(cur) + 1].name}へ`, s: '', done: !!nextB && caughtIn(nextB) > 0 },
                    ...(cur === 900 && beaten('boss900') && !party.includes(NAKANUGA) ? [{ t: '声をのみこんだ狼に会う', s: '', done: false }] : []),
                    ...(cur === 900 && party.includes(NAKANUGA) && !party.includes(RAIGOKU) ? [{ t: '城の下の、音のしない雷を追う', s: '', done: false }] : []),
                    ...(cur === 900 && koeNext(party)?.act === 'oto' ? [{ t: '空の白い線を、追いかける', s: '', done: false }] : []),
                    ...(cur === 900 && koeNext(party)?.act === 'chiku' ? [{ t: '捨てられた声の部屋へ行く', s: '', done: false }] : []),
                    ...(cur === 900 && koeNext(party)?.act === 'garan' ? [{ t: '夜中に、戸をたたく音', s: '', done: false }] : []),
                    ...(cur === 900 && koeNext(party)?.act === 'hino' ? [{ t: '沈まない夕日を見に行く', s: '', done: false }] : []),
                    ...(cur === 900 && koeNext(party)?.act === 'kori' ? [{ t: '嵐へ向かう船を止める', s: '', done: false }] : []),
                    ...(cur === 900 && !koeNext(party) && taleLeft() ? [{ t: '狐のもとへ行く', s: '', done: false }] : []),
                ].find(x => !x.done);
                // 寄り道(手紙・鳴き声・白紙団)は地図の上の印で出す。札を目覚めさせるは相棒の頭の印(2026-12-11 下の札の列をやめた)
                // 集めるのは単語: 当てたことのある語(刻印)の数。全990語・土地ごと198語
                const wordsGot = (() => {
                    const o = { all: 0, here: 0, total: wl?.length || 0, hereTotal: wl ? wl.filter(w => w.b === wb(cur)).length : 0 };
                    try { const p = JSON.parse(localStorage.getItem(PROG) || 'null'); const pw = p?.words || {}; const okd = (id: string) => (save.ok || []).includes(id) || (pw[id]?.ok || []).length > 0; if (wl) for (const w of wl) if (okd(w.i)) { o.all++; if (w.b === wb(cur)) o.here++; } } catch { /* 読めなければ 0 */ }
                    return o;
                })();
                return (
                    <div className="q-field" style={{ position: 'relative', minHeight: '100dvh', overflow: 'hidden', background: '#0B0907' }}>
                        {/* 野原は地図が主役(2026-12-11 本人「ごちゃごちゃ。マップが一番大きくないとだめ。その見やすさがすべて」「なんで背景があるの？」→ 案A): 後ろの絵と地図の枠をやめ、地図を画面いっぱいに敷く。上に1行と「いま」、下に5つだけを重ねる。寄り道は地図の上の印(家・鳴き声・人)と相棒の頭の印、森と塔はメニュー */}
                        {(() => {
                            // 草むらを歩くと飛び出す(本人 2026-12-07「最初からいるんじゃなくて、マップを歩いていると飛び出してくる」)
                            const pickWild = () => {
                                if (MYTH && !party.includes(MYTH) && party.length >= 30 && Math.random() < .03) return { k: MYTH, shy: false };
                                const unseenL = pool.filter(k => !party.some(p => MON[p]?.m.line === MON[k]?.m.line));
                                if (unseenL.length && takeCharm('rare')) return { k: unseenL[Math.floor(Math.random() * unseenL.length)], shy: takeCharm('shiny') || Math.random() < .05 };
                                const src = fresh.length && Math.random() < .7 ? fresh : pool;
                                return { k: src[Math.floor(Math.random() * src.length)], shy: takeCharm('shiny') || Math.random() < .05 || forceShiny.current };
                            };
                            const prevB = BANDS[BANDS.indexOf(cur) - 1];
                            const exitTo = nextB || prevB;
                            const townOpen = badges.includes(500) || save.start > 500;
                            const townNew = townOpen && (() => { try { return !localStorage.getItem('duel:quest:town:v1'); } catch { return false; } })();
                            const dests: Partial<Record<Dest['at'], Dest>> = {
                                gym: { at: 'gym', label: `ジム ${who(`g${cur}`)}`, sub: gymDone ? '勝った' : examNow ? 'バッジ試験' : gymOk ? '挑める' : `あと${UNLOCK - trail(cur)}種`, lit: (gymOk || examNow) && !gymDone, locked: !gymOk && !examNow, on: () => gymDone ? show('このジムには、もう勝った') : examNow ? startExam(cur) : gymOk && cur === 600 && !beaten('dan600') ? show(beaten('rival600') ? 'ゴウザクは、手紙を持って出かけている。先に、白紙団を止めよう' : 'ゴウザクは、手紙を持って出かけている。先に、桟橋の近くのトワキと話そう') : gymOk ? scene(`gym_${cur}_pre`, `fight:gym:${cur}`, false) : show(`この土地で あと ${UNLOCK - trail(cur)}種 仲間にしよう`) },
                                house: mailOn ? { at: 'house', label: '住人の家', sub: '手紙', lit: true, on: () => startLetter(cur, gift) } : { at: 'house', label: '住人の家', locked: true, on: () => show('まだ手紙はない。戦えばまた届く') },
                                ...(exitTo ? { exit: { at: 'exit' as const, label: `${LANDS[BANDS.indexOf(exitTo)].name}へ`, locked: !open(exitTo), on: () => !open(exitTo) ? show('ジムに勝つと、道が開く') : ST.scenes[`depart_${cur}`] && !seenIt(`depart_${cur}`) ? scene(`depart_${cur}`, `enter:${exitTo}`) : goLand(exitTo) } } : {}),
                                // 町(本編)への入口はいったん閉じる(2026-12-09 本人「こっちに画面は出さない。混ざってる」)
                                // town: townOpen ? { at: 'town', label: 'ことのは町', sub: townNew ? 'はじめて' : undefined, lit: townNew, on: go } : { at: 'town', label: 'ことのは町', sub: '森のジムの先', locked: true, on: () => show('森のジムに勝つと、町の門が開く') },
                                ...(hid ? { cry: { at: 'cry' as const, label: '鳴き声', img: monImg(hid), on: () => startCry(hid, cur) } } : {}),
                                ...(legOn && leg ? { legend: { at: 'legend' as const, label: `伝説 ${MON[leg].n}`, img: monImg(leg), on: () => { if (ST.scenes[`legend_${cur}`] && !seenIt(`legend_${cur}`)) scene(`legend_${cur}`, `wild:${leg}`); else fight(leg); } } } : {}),
                            };
                            const danOn = cur <= 800 && !!ST.scenes[`dan_${cur}`] && !beaten(`dan${cur}`) && (cur === 500 ? trail(500) >= 2 : beaten(`rival${cur}`));
                            const npcs: Npc[] = [
                                { id: 'elder', at: 'elder', look: 'elder', label: who(`v${cur}`), alert: !seenIt(`v${cur}`), on: () => scene(`v${cur}`) },
                                ...(cur >= 600 && !beaten(`rival${cur}`) && caughtIn(cur) >= 1 ? [{ id: 'rival', at: 'rival' as const, look: 'kai' as const, label: who('kai'), alert: true, on: () => scene(`rival_${cur}`, `fight:rival:${cur}`, false) }] : []),
                                ...(danOn ? [{ id: 'dan', at: 'dan' as const, look: 'dan' as const, label: '白紙団', alert: true, red: true, on: () => scene(`dan_${cur}`, `fight:dan:${cur}`, false) }] : []),
                                ...(cur === 900 && badges.includes(900) && !beaten('boss900') ? [{ id: 'boss', at: 'boss' as const, look: 'boss' as const, label: who('boss'), alert: true, red: true, on: () => scene('boss_900', 'fight:boss:900', false) }] : []),
                                ...(cur === 900 && beaten('boss900') && !party.includes(NAKANUGA) ? [{ id: 'kol', at: 'boss' as const, look: 'kol' as const, label: 'コルリ', alert: true, on: () => koeNight() }] : []),
                                ...(cur === 900 && party.includes(NAKANUGA) && !party.includes(RAIGOKU) ? [{ id: 'isa', at: 'boss' as const, look: 'isa' as const, label: 'イサリ', alert: true, on: () => koeNight('rai') }] : []),
                                ...(cur === 900 && koeNext(party)?.act === 'oto' ? [{ id: 'isa', at: 'boss' as const, look: 'isa' as const, label: 'イサリ', alert: true, on: () => koeNight('oto') }] : []),
                                ...(cur === 900 && koeNext(party)?.act === 'chiku' ? [{ id: 'kol', at: 'boss' as const, look: 'kol' as const, label: 'コルリ', alert: true, on: () => koeNight('chiku') }] : []),
                                ...(cur === 900 && koeNext(party)?.act === 'garan' ? [{ id: 'isa', at: 'boss' as const, look: 'isa' as const, label: 'イサリ', alert: true, on: () => koeNight('garan') }] : []),
                                ...(cur === 900 && koeNext(party)?.act === 'hino' ? [{ id: 'kol', at: 'boss' as const, look: 'kol' as const, label: 'コルリ', alert: true, on: () => koeNight('hino') }] : []),
                                ...(cur === 900 && koeNext(party)?.act === 'kori' ? [{ id: 'kol', at: 'boss' as const, look: 'kol' as const, label: 'コルリ', alert: true, on: () => koeNight('kori') }] : []),
                                ...(cur === 900 && !koeNext(party) && taleLeft() ? [{ id: 'kol', at: 'boss' as const, look: 'kol' as const, label: 'コルリ', alert: true, on: () => setKoe({ act: 'tale' }) }] : []),
                            ];
                            const has0 = (id: string) => npcs.some(n => n.id === id);
                            // 話を飛ばさせない: 白紙団(森は2体めから)・トワキ・シオンがいる間は、ジムや出口より先に そこへ案内する(2026-12-22)
                            const tgt: { at: Dest['at'] | 'grass' | Npc['at']; label: string } = save.tut && cur === 500 ? (save.tut >= 3 ? { at: 'exit', label: '港町へ' } : { at: 'grass', label: '草むらへ' }) : has0('boss') ? { at: 'boss', label: `団長 ${who('boss')}` } : has0('kol') ? { at: 'boss', label: 'コルリ' } : has0('isa') ? { at: 'boss', label: 'イサリ' } : !gymDone && !examNow && has0('dan') ? { at: 'dan', label: '白紙団' } : !gymDone && !examNow && gymOk && has0('rival') ? { at: 'rival', label: who('kai') } : !gymOk && !examNow ? { at: 'grass', label: '野生のいる所へ' } : !gymDone ? { at: 'gym', label: examNow ? 'バッジ試験を受ける' : `ジム ${who(`g${cur}`)}` } : townNew && dests.town ? { at: 'town', label: 'ことのは町へ' } : exitTo && open(exitTo) && exitTo > cur ? { at: 'exit', label: `${LANDS[BANDS.indexOf(exitTo)].name}へ` } : mailOn ? { at: 'house', label: '住人の家' } : { at: 'grass', label: '野生のいる所へ' };
                            // 土地の中の場所。奥にいるときは、ジム・家・人は出さない(最初の場所にいる)
                            const mapId = area && Math.floor(area / 100) * 100 === cur && PAINTED.has(area) ? area : cur, deep = mapId !== cur, places = areasOf(cur);
                            const typeOf = (k: string) => MON[k]?.m.type || '';
                            const poolA = (() => { if (places.length < 2) return pool; const a = mapId === 504 ? pool.filter(k => MON[k]?.m.rarity !== 'common') : deep ? pool.filter(k => (AREA_TYPES[mapId] || []).includes(typeOf(k))) : pool.filter(k => MON[k]?.m.rarity === 'common'); return a.length >= 2 ? a : pool; })();
                            // ぬし: 色違いを仲間にするまで、その場所に立っている
                            const lk = lordOf(mapId), lordFree = (a: number) => (save.shiny || []).some(x => MON[x]?.m.line === MON[lordOf(a)]?.m.line);
                            // 今日のおたずね者: ぬしがいなくなった場所のどこかに、日替わりで1体。その日に倒すまで立っている
                            const bAreas = [501, 502, 503, 505, 506].filter(a => !!bountySpot(a)).filter(a => been.includes(a) && lordFree(a)), bPool = pool.filter(k => MON[k] && MON[k].m.rarity !== 'common' && MON[k].m.rarity !== 'partner');
                            const bounty = cur === 500 && bAreas.length && bPool.length ? { area: bAreas[today() % bAreas.length], k: bPool[(today() * 7) % bPool.length], done: kit.bountyDay === today() } : null;
                            const fogLord = !deep && huntPlays() >= 2 ? fogToday(weak) : null;   // 土地の入口に 1日1体。勝つと その日は消える
                            const lordNow = lk && MON[lk] && !lordFree(mapId) ? { k: lk, img: monImg(lk), name: MON[lk].n } : bounty && !bounty.done && bounty.area === mapId ? { k: bounty.k, img: monImg(bounty.k), name: MON[bounty.k].n, tag: 'おたずね者', plain: true, at: bountySpot(mapId) || undefined } : fogLord && bountySpot(mapId) ? { k: fogLord.k, img: monImg(fogLord.k), name: MON[fogLord.k].n, tag: '霧の主', plain: true, mist: true, at: bountySpot(mapId) || undefined } : null;
                            const onLink = (l: Link) => {
                                const first = l.to !== cur && !been.includes(l.to);
                                void warp(document.querySelector<HTMLElement>('.q-map'), artOf(l.to), () => {
                                    if (first) { const nb = [...been, l.to]; setBeen(nb); try { localStorage.setItem(BEEN_KEY, JSON.stringify(nb)); } catch { /* 同上 */ } qc(`q_area_${l.to}`); sx('win'); earnStones(10); }
                                    setAreaCard({ id: l.to, first, k: Date.now() });
                                }, () => moveTo(l, first));
                            };
                            const moveTo = (l: Link, first: boolean) => {
                                try { const all = JSON.parse(localStorage.getItem(PPOS_KEY) || '{}'); all[l.to] = l.at; localStorage.setItem(PPOS_KEY, JSON.stringify(all)); if (l.to === cur) localStorage.removeItem(AREA_KEY); else localStorage.setItem(AREA_KEY, String(l.to)); } catch { /* 書けなくても移れる */ }
                                setArea(l.to === cur ? null : l.to);
                                if (bounty && !bounty.done) { let said = 0; try { said = Number(localStorage.getItem('duel:quest:bountysaid:v1')) || 0; } catch { /* 無い */ } if (said !== today()) { try { localStorage.setItem('duel:quest:bountysaid:v1', String(today())); } catch { /* 同上 */ } window.setTimeout(() => { sx('strike'); show(`今日の おたずね者: ${areaName(bounty.area)} に ${MON[bounty.k].n} が出た。倒すと ことだま +${BOUNTY.stones}`); }, 5600); } }
                                // 出来事: はじめてではない場所に入ったとき、3回に1回
                                setEvt(null);
                                if (l.to !== cur && has(kit, 'sachet') > 0) {
                                    upBag(give(kit, { sachet: -1 }));
                                    window.setTimeout(() => { setEvt({ k: 'shiny', area: l.to }); sx('heal'); show('かおり袋の においが 広がった。色の違う子の気配がする'); }, 2900);
                                } else if (!first && l.to !== cur && l.to !== 504 && Math.random() < .34) {
                                    const ks = (['shiny', kit.rod ? 'school' : '', (l.to === 502 && picked.length) || (l.to !== 502 && kit.pick && kit.nodes.some(n => n.startsWith(String(l.to)))) ? 'regrow' : ''] as const).filter(Boolean) as ('school' | 'shiny' | 'regrow')[];
                                    const k = ks[Math.floor(Math.random() * ks.length)];
                                    window.setTimeout(() => {
                                        setEvt({ k, area: l.to }); sx('heal'); qc(`q_evt_${k}`);
                                        if (k === 'regrow' && l.to === 502) { setPicked([]); try { localStorage.removeItem(PICK_KEY); } catch { /* 同上 */ } show('雨あがりだ。ひかりきのこが、もういちど生えている'); }
                                        else if (k === 'regrow') { const nb = { ...loadBag(), nodes: loadBag().nodes.filter(n => !n.startsWith(String(l.to))) }; setKit(nb); saveBag(nb); show('地面が ゆれた。掘った岩が、また光りだした'); }
                                        else show(k === 'school' ? '水面が ざわついている。魚の群れが来た。いまなら 珍しいのが かかる' : '草が ひとりでに ゆれた。色の違う子の気配がする');
                                    }, 2900);
                                }
                            };
                            // 森の仕掛け(forest.ts)。水晶の文は毎朝変わる
                            const rt = runeToday(), runeIds = MAP_FINDS(503).filter(x => x.kind === 'rune').map(x => x.id), doorOpen = kit.door === today();
                            const checks = { fish501: FISH.some(x => x.spot === 501 && kit.fish[x.id]), f3: !!kit.fish.f3, door: kit.doors > 0, proof: has(kit, 'proof') > 0, caught3: (kit.caught || 0) >= 3, doorToday: kit.door === today(), kd_train: !!kit.spells?.includes('train'), kd_bench: !!kit.spells?.includes('bench'), kd_school: !!kit.spells?.includes('school'), kd_ball: !!kit.spells?.includes('ball'), kd_vault: !!kit.spells?.includes('vault'), kd_bakery: !!kit.spells?.includes('bakery') };
                            const upBag = (b: Bag) => { setKit(b); saveBag(b); };
                            const onFind = (f: Find) => {
                                const all = MAP_FINDS(mapId);
                                if (f.kind === 'spell') {
                                    // ことだま: まだなら となえる。直した物は 1日1回 石をくれる
                                    const sid = f.id.slice(3), sp = spellOf(sid); if (!sp) return;
                                    if (!spellFixed(kit, sid) && starsIn(loadStars(), sp.w) === 0) { qc(`q_spell_need_${sid}`); seekSet(sp.w); sx('die'); show(`${sp.before}。動かす言葉を まだ持っていない。その言葉は 野生が抱えている。草むらで 次に出会う野生から 取り戻そう`); }
                                    else if (!spellFixed(kit, sid)) { qc(`q_spell_open_${sid}`); setPlay({ k: 'spell', id: sid }); }
                                    else if (spellGiftReady(kit, sid)) { upBag({ ...kit, spellGift: { ...(kit.spellGift || {}), [sid]: today() } }); earnStones(SPELL_DAILY); sx('heal'); qc('q_spell_gift'); show(`${sp.gift} ・ ことだま +${SPELL_DAILY}`); }
                                    else show(`${sp.after}。きょうの ことだまは もう受け取った`);
                                }
                                else if (f.kind === 'npc') { qc(`q_talk_${f.id}`); setPlay({ k: 'talk', id: f.id }); }
                                else if (f.kind === 'fish') { if (!kit.rod) show('水の中で、魚の影が動いた。釣りざおがあれば……。渓流の釣り人に 聞いてみよう'); else { qc('q_fish'); setPlay({ k: 'fish', spot: mapId, d: huntDraw(cur) }); } }
                                else if (f.kind === 'ore') { if (!kit.pick) show('岩が 紫に光っている。つるはしがあれば 掘れそうだ。洞窟の学者が 持っている'); else { qc('q_mine'); setPlay({ k: 'mine', id: f.id }); } }
                                else if (f.kind === 'pick') {
                                    // 毎日生える拾い物。1つで経験 +3 と素材、その日の分を全部拾うと石 +15
                                    const ids = [...picked, f.id], set = all.filter(x => x.kind === 'pick'), done = set.every(x => ids.includes(x.id));
                                    setPicked(ids); try { localStorage.setItem(PICK_KEY, JSON.stringify({ day: today(), ids })); } catch { /* 同上 */ }
                                    const { n } = grow(save, 3); persist(n);
                                    { const mat = mapId === 506 ? 'hana' : 'kinoko', flag = `${mat}5`; upBag({ ...give(kit, { [mat]: 1 }), got: done && !kit.got.includes(flag) ? [...kit.got, flag] : kit.got }); deed('pick'); }
                                    if (done) { earnStones(15); sx('win'); qc(`q_pick_${mapId}`); show(`${f.t}を ぜんぶ見つけた ・ ことだま +15。あした また${mapId === 506 ? '咲く' : '生える'}`); } else show(`${f.t} ${ids.filter(i => set.some(x => x.id === i)).length}/${set.length}`);
                                } else if (f.kind === 'rune') {
                                    // 言葉の水晶: 今日の文の かけらが浮かぶ。英語の順に触れる。まちがえたら全部消える
                                    const at = runeIds.indexOf(f.id), w = rt.en[rt.at[at]];
                                    if (doorOpen) { show(`「${w}」の水晶。今日は もう灯っている`); return; }
                                    if (runes.includes(f.id)) return;
                                    if (rt.at[at] !== runes.length) { setRunes([]); sx('die'); show(runes.length ? '順がちがう。水晶の光が ぜんぶ消えた' : `「${w}」からは 始まらない`); return; }
                                    const lit = [...runes, f.id]; setRunes(lit); sx('strike');
                                    show(lit.length === runeIds.length ? `${rt.en.join(' ')} ── 奥で、扉の動く音がした` : `${rt.en.slice(0, lit.length).join(' ')} …`);
                                } else if (f.kind === 'door') {
                                    if (doorOpen) show('扉は開いている。あしたの朝、また閉じて、ちがう文になる');
                                    else if (runes.length < runeIds.length) show(`古い石の扉。「${rt.ja}」と浮かんでいる。洞窟の4つの水晶を、英語の順に灯せ`);
                                    else { const st = kit.doors ? DOOR_STONES.daily : DOOR_STONES.first; upBag({ ...kit, door: today(), doors: kit.doors + 1 }); earnStones(st); sx('win'); qc(`q_door_${mapId}`); deed('open'); window.setTimeout(() => confetti('light', 40), 80); show(`4つの水晶が灯った。扉が開いて、石がこぼれてきた ・ ことだま +${st}`); }
                                } else if (f.id === '502shrine' && has(kit, 'key') > 0 && !kit.got.includes('shrine')) {
                                    upBag({ ...kit, got: [...kit.got, 'shrine'] }); earnStones(80); sx('win'); window.setTimeout(() => confetti('light', 30), 80); show('さびた鍵が 祠の錠に合った。中の石板に「うろの王は 3人の友を待つ」 ・ ことだま +80');
                                } else if (f.id === '504nest' && !kit.got.includes('nest')) {
                                    upBag({ ...kit, got: [...kit.got, 'nest'] }); earnStones(100); sx('win'); window.setTimeout(() => confetti('light', 50), 80); show('金色の樹液に触れた。森じゅうの言葉が、いちどに聞こえた気がした ・ ことだま +100');
                                } else if (f.id === '501south' && !has(kit, 'rope')) {
                                    show('立て札「この先 落ち橋の谷」。橋が落ちて、崖になっている。はしごがあれば 降りられそうだ。洞窟のロクが 作れるらしい');
                                } else if (f.id === '505tower' && !kit.got.includes('tower')) {
                                    upBag({ ...kit, got: [...kit.got, 'tower'] }); earnStones(30); sx('win'); show(`${f.t} ・ ことだま +30`);
                                } else if (f.id === '506stone') {
                                    // 月見の石碑: 1日1回の おくりもの
                                    if (kit.wish === today()) { show('石碑は 静かに光っている。願いは 1日に1つ'); return; }
                                    const w = WISHES[Math.floor(Math.random() * WISHES.length)];
                                    upBag({ ...(w.gift ? give(kit, w.gift) : kit), wish: today() }); if (w.stones) earnStones(w.stones); sx('win'); qc('q_wish'); window.setTimeout(() => confetti('light', 30), 80);
                                    show(`石碑に手を当てた。月の光が 手のひらに集まる ・ ${w.t} をもらった`);
                                } else show(f.t);
                            };
                            if (typeof window !== 'undefined' && window.location.hostname === 'localhost') (window as unknown as { __find?: (id: string) => void }).__find = id => { const f = MAP_FINDS(mapId).find(x => x.id === id); if (f) onFind(f); }; (window as unknown as { __bounty?: unknown }).__bounty = bounty; (window as unknown as { __evt?: (k: 'school' | 'shiny' | 'regrow') => void }).__evt = k => setEvt({ k, area: mapId }); (window as unknown as { __runeOrder?: string[] }).__runeOrder = runeIds.map((id, i) => ({ id, n: rt.at[i] })).sort((a, b) => a.n - b.n).map(x => x.id);   // 検査用(scripts/duel-map-walk.mjs)
                            const MapC = (PAINTED.has(cur) ? PaintMap : WalkMap) as unknown as typeof PaintMap;   // 描いた絵がある土地(森・港町)は一枚絵の上を歩く。ほかの土地は絵ができるまで WalkMap
                            return <div className="q-map" style={{ position: 'fixed', inset: 0, zIndex: 1 }}><MapC coinWords={coinWords} calm={calmNow(save)} guide={calmNow(save) ? (save.tut && cur === 500 ? GUIDE[save.tut] : nowStep ? { n: 'つぎに やること', t: nowStep.t } : undefined) : undefined} minato={cur === 600 && !deep ? gymDone ? 2 : beaten('dan600') || examNow ? 1 : 0 : undefined} fill={{ top: padT, bottom: padB }} onBuddy={awakeOn && lead ? () => { qc('q_side_awake'); startAwake(cur); } : undefined} buddyLabel={lead ? `${MON[lead]?.n || '相棒'}の札が光っている` : undefined} title="" key={`walk${mapId}`} onLink={onLink} onFind={onFind} seen={[...been, ...(allFolkDone(kit) ? [504] : []), ...(has(kit, 'rope') ? [505] : [])]} gone={[...picked, ...kit.nodes]} lit={doorOpen ? runeIds : runes} words={Object.fromEntries(runeIds.map((id, i) => [id, rt.en[rt.at[i]]]))} marks={{ ...Object.fromEntries(Object.keys(FOLK).map(id => [id, folkMark(kit, id, checks)])), ...Object.fromEntries(SPELLS.filter(x => spellGiftReady(kit, x.id)).map(x => [`kd_${x.id}`, '+'])) }} fixed={kit.spells || []} lord={lordNow} onLord={k => { if (fogLord && lordNow?.mist) { qc('q_fog_map'); sx('strike'); setFog(fogLord.t); } else if (lordNow?.tag) { bountyRef.current = k; qc('q_bounty'); meet(k, false, cur, true); } else { qc(`q_lord_${mapId}`); meet(k, true, cur); } }} bugs={cur === 500 ? (deep ? 2 : 1) : 0} onBug={() => { earnStones(3); upBag(give(kit, { mushi: 1 })); qc('q_bug'); deed('bug'); show('ひかり虫を つかまえた ・ ことだま +3'); }} paused={fog !== null || !!areaCard?.first || !!play || !!sk || !!bt || !!res || !!enc || !!box || !!talk || !!exam || !!sheet || how || daily || book !== null || !!wlvUp || !!badgeGot} target={deep && tgt.at !== 'grass' ? undefined : tgt.at} targetLabel={tgt.label} land={mapId} walker={lead ? monImg(lead) : monImg(pool[0])} dests={deep ? {} : dests} npcs={deep ? [] : npcs} onStep={() => qc('q_walk')} onPick={xp => { const { n, g } = grow(save, xp); if (g.evo) { const ld = save.party?.[0]; if (ld) { const v = xpIn(save, ld) + xp; persist({ ...save, xp: v, mxp: { ...(save.mxp || {}), [ld]: v } }); } return; } persist(n); if (g.lv > g.lv0) show(`${MON[n.party?.[0] || '']?.n || '相棒'} Lv ${g.lv} に上がった`); }} sfx={sx} boxes={[0, 1, 2].map(i => (save.box || []).includes(`${mapId}:${i}`))} onBox={i => openBox(mapId, i)}
                                hint={save.tut && cur === 500 ? TUT[save.tut]?.h : party.length <= 2 || (!gymOk && !examNow && !gymDone) ? '草むら・水辺・岩場を歩くと、そこに住む野生が飛び出す。行き先を押して進もう' : undefined}
                                wilds={poolA.map(k => ({ k, img: monImg(k), dark: !party.includes(k) }))}
                                onEncounter={k => { const w0 = wantMon && pool.includes(wantMon) && !party.includes(wantMon) && Math.random() < .6 ? { k: wantMon, shy: forceShiny.current } : k && !charmsOn() ? { k, shy: Math.random() < .05 || forceShiny.current } : pickWild(); const lure = pool.filter(x => !party.some(p => MON[p]?.m.line === MON[x]?.m.line) && altarStars(x) > 0); const w = lure.length && Math.random() < ALTAR_LURE ? { k: lure[Math.floor(Math.random() * lure.length)], shy: w0.shy } : w0; const wk = !w.k || w.k === MYTH || poolA.includes(w.k) ? w.k : k && poolA.includes(k) ? k : poolA[Math.floor(Math.random() * poolA.length)]; if (wk) { const ev = evt?.k === 'shiny' && evt.area === mapId; if (ev) setEvt(null); meet(wk, w.shy || ev || (mapId === 504 && Math.random() < .25), cur); } }} />
                                {play?.k === 'fish' && <FishGame onWord={(id, ok) => { markWords(ok ? [id] : [], ok ? [] : [id]); markStar(id, ok); }} spot={play.spot} bag={kit} onBag={setKit} bg={`/duel/map/${play.spot}.webp`} boost={evt?.k === 'school' && evt.area === mapId} at={(() => { const f = MAP_FINDS(play.spot).find(x => x.kind === 'fish'); return f ? [Math.max(0, Math.min(100, (f.x + (f.dx || 1) * 1.6 + .5 - 2.3) / (24 - 4.6) * 100)), Math.max(0, Math.min(100, (f.y + .5 - 3.4) / (36 - 6.8) * 100))] as [number, number] : [50, 50] as [number, number]; })()} sfx={sx} earn={earnStones} draw={r => { if (!play.d) return null; const q = play.d((r >= 2 ? 2 : r) as Tier); return { id: q.id, word: q.word, ja: q.ja, choices: q.choices }; }} onWild={() => { setPlay(null); const ws = poolA.filter(k => ['water', 'ice'].includes(typeOf(k))), k = (ws.length ? ws : poolA)[Math.floor(Math.random() * (ws.length ? ws : poolA).length)]; if (k) meet(k, false, cur); }} onClose={() => setPlay(null)} />}
                                {play?.k === 'mine' && <MineGame lantern={has(kit, 'lantern') > 0} sfx={sx} onDone={(gain, dive) => { const id = play.id; upBag({ ...give(kit, { crystal: gain }), nodes: [...kit.nodes, id], got: gain && !kit.got.includes('mined') ? [...kit.got, 'mined'] : kit.got }); if (gain) deed('mine'); setPlay(null); if (dive) { qc('q_dive'); window.location.href = '/word-monsters/dig'; } }} />}
                                {play?.k === 'spell' && (() => {
                                    const sp = spellOf(play.id), ws = wl || [], wd = (id: string) => { const x = ws.find(y => y.i === id); return x ? { id, word: x.w, ja: x.j } : null; };
                                    const right = sp && wd(sp.w), wrongs = sp ? sp.wrong.map(wd).filter((x): x is { id: string; word: string; ja: string } => !!x) : [];
                                    if (!sp || !right || wrongs.length < 2) return null;
                                    const bk = mid(lead || LEADS[save.el]);
                                    return <SpellGame spell={sp} right={right} wrongs={wrongs} buddy={{ id: bk, img: monImg(bk), name: MON[bk]?.n || '相棒', color: MON[bk]?.c || '#F6C85F' }} sfx={sx} say={say}
                                        onDone={misses => { upBag({ ...kit, spells: [...(kit.spells || []), sp.id], spellGift: { ...(kit.spellGift || {}), [sp.id]: today() } }); earnStones(SPELL_FIRST); markWords([sp.w], []); markStar(sp.w, true); qc(`q_spell_${sp.id}`); if (misses) qc('q_spell_missed'); }}
                                        onClose={() => { setPlay(null); }} />;
                                })()}
                                {play?.k === 'talk' && FOLK[play.id] && <FolkTalk folk={FOLK[play.id]} bag={kit} checks={checks} onBag={setKit} earn={earnStones} sfx={sx} onClose={() => setPlay(null)} />}
                                {sheet === 'checker' && (() => { const cells = forestCells(); const order = ['a501', 'fish1', 'a503', 'mine', 'a502', 'kinoko', 'door1', 'box3', 'lord1', 'nagi', 'roku', 'tochi']; const nx = [...order.map(id => cells.find(x => x.id === id)!), ...cells].find(x => x && !x.ok); return <Checker lamps={DEEDS.map(d => ({ t: d.t, how: d.how, on: round.lit.includes(d.id) }))} cells={cells} next={nx} bounty={bounty ? { where: areaName(bounty.area), name: MON[bounty.k].n, img: monImg(bounty.k), done: bounty.done } : null} bag={kit} lines={ckLines(cells)} onClose={() => setSheet(null)} />; })()}
                                {rdToast && cur === 500 && (
                                    <button key={rdToast.k} data-rd-toast={rdToast.n} onClick={() => { setRdToast(null); setSheet('checker'); }} style={{ position: 'fixed', left: '50%', bottom: 'calc(196px + env(safe-area-inset-bottom))', transform: 'translateX(-50%)', zIndex: 140, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', borderRadius: 99, border: `1.5px solid ${rdToast.out ? '#F87171' : '#FDE047'}`, background: rdToast.out ? 'linear-gradient(180deg, rgba(127,29,29,.96), rgba(40,8,8,.97))' : 'linear-gradient(180deg, rgba(120,90,20,.96), rgba(30,22,6,.97))', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', boxShadow: '0 6px 18px rgba(0,0,0,.5)', animation: 'q-ck 3.4s ease-out both', whiteSpace: 'nowrap' }}>
                                        <span style={{ display: 'flex', gap: 3 }}>{DEEDS.map((d, i) => <span key={d.id} style={{ width: 8, height: 8, borderRadius: '50%', background: i < rdToast.n ? '#FDE047' : 'rgba(255,255,255,.2)', boxShadow: i < rdToast.n ? '0 0 6px #FDE047' : 'none' }} />)}</span>
                                        <span style={{ fontSize: 12.5, fontWeight: 900 }}>{rdToast.t}</span>
                                        {rdToast.st > 0 && <span style={{ fontSize: 12.5, fontWeight: 900, color: GOLD }}>ことだま +{rdToast.st}</span>}
                                    </button>
                                )}
                                {ckToast && !play && (
                                    <button key={ckToast.k} data-ck-toast onClick={() => { setCkToast(null); setSheet('checker'); }} style={{ position: 'fixed', left: '50%', bottom: 'calc(150px + env(safe-area-inset-bottom))', transform: 'translateX(-50%)', zIndex: 62, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px 7px 8px', borderRadius: 99, border: '1.5px solid #86EFAC', background: 'linear-gradient(180deg, rgba(20,83,45,.96), rgba(6,24,12,.97))', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', boxShadow: '0 6px 18px rgba(0,0,0,.5)', animation: 'q-ck 3.6s ease-out both', whiteSpace: 'nowrap' }}>
                                        <span style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg, #FFE9A0, #C8962E)', flex: 'none' }} />
                                        <span style={{ fontSize: 12.5, fontWeight: 900 }}>{ckToast.t}{ckToast.more > 0 ? ` ほか${ckToast.more}` : ''}</span>
                                        <span style={{ fontSize: 12.5, fontWeight: 900, color: GOLD }}>ことだま +{ckToast.st}</span>
                                    </button>
                                )}
                                {/* 場所の名前: 移るたびに大きく出す。はじめての場所は、見つけた数も */}
                                {goBoard && (() => {
                                    const WHAT: Record<number, string> = { 500: '野生のいる草むら・ジム・こわれた荷車', 501: '釣り(ナギが ざおをくれる)・光る岩・水車', 502: 'きのこ摘み・大樹の池・祠', 503: '採掘・水晶の扉・地底の池', 504: '森の3人に認められると開く', 505: '落ち橋の番人(はしごが要る)', 506: 'つきみ草・月の池・花壇', 507: '駅と汽車・学校・銀行・役場・市場・パン屋・球場' };
                                    const HOW: Record<number, string> = { 502: '渓流の奥から', 503: '渓流の 東の穴から', 504: '大樹の根もとから', 505: '渓流の南。なわばしごで降りる', 506: '大樹の奥から' };
                                    return createPortal(<div data-go-board onClick={() => setGoBoard(false)} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'rgba(8,6,2,.7)', animation: 'q-fade .2s both', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
                                        <div onClick={e => e.stopPropagation()} style={{ width: 'min(430px, 100%)', maxHeight: '86vh', overflowY: 'auto', borderRadius: 16, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg, #1c140a, #0b0907)', padding: '14px 14px 12px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 3, color: '#FFF8E2' }}>行き先</div><button data-go-close onClick={() => setGoBoard(false)} style={BACK}>とじる</button></div>
                                            {places.map(id => { const here = id === mapId, can = id === cur || id === 501 || id === 507 || been.includes(id); return (
                                                <div key={id} data-go-row={id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 2px', borderTop: '1px solid rgba(246,200,95,.18)' }}>
                                                    <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 900, fontSize: 14.5, color: here ? GOLD : '#FFF8E2' }}>{areaName(id) || land.name}{here ? ' ・ いまここ' : ''}</div><div style={{ fontSize: 11.5, fontWeight: 700, color: '#CDBE95', marginTop: 2, lineHeight: 1.5 }}>{(WHAT[id] || '').split('・').map((t, i, l) => <span key={i} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{t}{i < l.length - 1 ? '・' : ''}</span>)}{!can && HOW[id] && <span style={{ display: 'block', color: '#A3946C' }}>{HOW[id]}</span>}</div></div>
                                                    {!here && can && <button data-go={id} onClick={() => { setGoBoard(false); onLink({ x: 0, y: 0, to: id, at: entryOf(id), label: '' }); }} style={{ flex: 'none', minWidth: 84, minHeight: 46, borderRadius: 14, border: '1.5px solid #FFF6C8', background: 'linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E)', color: '#2A1F08', fontFamily: 'inherit', fontWeight: 900, fontSize: 15, letterSpacing: 1, cursor: 'pointer' }}>行く</button>}
                                                    {!here && !can && <span style={{ flex: 'none', fontSize: 11, fontWeight: 800, color: '#8d7f5d' }}>歩いて見つける</span>}
                                                </div>); })}
                                        </div>
                                    </div>, document.body);
                                })()}
                                {areaCard && (
                                    <div key={areaCard.k} data-area-card={areaCard.id} style={{ position: 'fixed', left: 0, right: 0, top: '26%', zIndex: 60, pointerEvents: 'none', textAlign: 'center', animation: 'q-area 2.6s ease-out both' }}>
                                        <div style={{ display: 'inline-block', minWidth: 240, padding: '14px 34px 16px', background: 'linear-gradient(90deg, transparent, rgba(11,9,7,.88) 18%, rgba(11,9,7,.88) 82%, transparent)', borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}` }}>
                                            <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 3, color: GOLD }}>{areaCard.first ? 'はじめての場所' : land.name}</div>
                                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 27, letterSpacing: 4, color: '#FFF8E2', marginTop: 3, textShadow: '0 2px 10px #000' }}>{areaName(areaCard.id)}</div>
                                            {areaCard.first && <div style={{ fontSize: 12, fontWeight: 800, color: '#E8D9A8', marginTop: 5 }}>{land.name} {been.filter(b => places.includes(b)).length + 1}/{places.length} ・ ことだま +10</div>}
                                        </div>
                                    </div>
                                )}
                            </div>;
                        })()}
                        <div ref={fieldTop} data-field-top style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20, padding: 'calc(8px + env(safe-area-inset-top)) 8px 0', pointerEvents: 'none', animation: 'q-fade .4s both' }}>
                            <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {(() => {
                            // もうすぐ: いちばん近い ごほうび(石 → 祭壇、ノルマ、土地の子の段、きょう育つ言葉)
                                    const st = readGacha().stones, nt = newToday(), tot = pool.length + (leg ? 1 : 0), got = caughtIn(cur), gr = growable();
                                    const stepAt = [Math.ceil(tot / 3), Math.ceil(tot * 2 / 3), tot], stepSt = [30, 60, 150];
                                    const si = stepAt.findIndex((_, i) => !seenIt(`col${cur}_${i}`));
                                    const near: Near[] = [];
                                    const toAltar = () => { qc('q_near_altar'); window.location.href = '/word-duel/gacha'; };
                                    if (!seenIt('slot_first')) near.push({ k: 'slot', t: '回し台を 回す', sub: '台の下に 白い紙が1枚 はさまっている', pct: 1, hot: true, on: () => { qc('q_near_slot'); openSlot(); } });
                                    if (st >= 10) near.push({ k: 'altar', t: st >= 100 ? '祠で 白い紙を10枚 開ける' : `祠で 白い紙を${Math.floor(st / 10)}枚 開ける`, sub: `ことだま ${st} ・ 言葉を抱えた子が出る`, pct: 1, hot: true, on: toAltar });
                                    if (si >= 0 && got >= stepAt[si]) near.push({ k: 'col', t: `${BADGE[cur]}の子 ${stepAt[si]}体 そろった`, sub: `ことだま +${stepSt[si]} を受け取る`, pct: 1, hot: true, on: () => { qc('q_near_col'); setTodayOpen(false); setSheet('dex'); } });
                                    if (nt < norm) near.push({ k: 'norm', t: `きょうのノルマ あと${norm - nt}語`, sub: '越えると 白い紙2枚', pct: nt / norm, on: () => { qc('q_near_norm'); openSlot(); } });
                                    if (st < 10) near.push({ k: 'stone', t: `ことだま あと${10 - st}で 白い紙1枚`, sub: '言葉を1つ当てると ことだま1つ', pct: st / 10, on: () => { qc('q_near_stone'); openSlot(); } });
                                    if (si >= 0 && got < stepAt[si]) near.push({ k: 'col', t: `${BADGE[cur]}の子 あと${stepAt[si] - got}体`, sub: `そろうと ことだま +${stepSt[si]}`, pct: got / stepAt[si], on: () => { qc('q_near_col'); setTodayOpen(false); setSheet('dex'); } });
                                    if (gr > 0) near.push({ k: 'grow', t: `きょう育つ言葉 ${gr}`, sub: '当てると 星が1つ増える', pct: .5, on: () => { qc('q_near_grow'); openSlot(); } });
                                    const words = Math.max(wordsGot.all, starCount().any);
                                    return <>
                                        <TopBar total={live ? (live.m.thin ? save.start : live.m.total) : save.start} thin={!live || live.m.thin} delta={live?.delta || 0} left={live ? Math.max(1, 15 - live.m.words - live.m.exam) : 15} place={area && Math.floor(area / 100) * 100 === cur && areaName(area) ? areaName(area) : land.name} lamps={round.lit.length} wait={chestsWaiting() > 0 || near.some(x => x.hot)}
                                            onScore={() => { qc('q_score_open'); sx('click'); setScoreOpen(true); }} onGo={areasOf(cur).length > 1 && !play ? () => { sx('click'); setGoBoard(true); } : undefined} onToday={() => { qc('q_today_open'); sx('click'); setTodayOpen(true); }} />
                                        <LvPop all={words} lvOf={wordLv} title={wlvTitle} onOpen={openWords} day={{ got: newToday(), norm }} />
                                        {nowStep && !todayOpen && <button data-next-line onClick={() => { const g = document.querySelector<HTMLElement>('[data-goto]'); if (g) { sx('click'); g.click(); } else show(nowStep.t); }} style={{ alignSelf: 'flex-start', maxWidth: '100%', minHeight: 44, padding: '0 34px 0 12px', border: 'none', borderRadius: 12, background: 'linear-gradient(90deg, rgba(11,9,7,.78), rgba(11,9,7,.6) 70%, rgba(11,9,7,0))', color: '#FFF8E2', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 900, textAlign: 'left', textShadow: '0 1px 2px #000', cursor: 'pointer', pointerEvents: 'auto' }}><span style={{ color: GOLD, marginRight: 8 }}>つぎは</span>{nowStep.t}</button>}
                                        {todayOpen && createPortal(
                                            <div data-today-sheet onClick={() => setTodayOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'rgba(8,6,2,.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', pointerEvents: 'auto', animation: 'q-fade .2s both' }}>
                                                <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '86vh', overflowY: 'auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 12, padding: '12px 14px 22px', borderRadius: '20px 20px 0 0', background: 'linear-gradient(180deg, #1C160B, #0B0907)', borderTop: `2px solid ${GOLD}`, animation: 'q-in .25s both' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><b style={{ fontFamily: serif, fontSize: 19, letterSpacing: 2, color: '#FFF8E2' }}>きょう</b><button data-today-close onClick={() => setTodayOpen(false)} style={BACK}>とじる</button></div>
                            <div data-hud-old key={`hud${cur}`} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 6px 5px 8px', borderRadius: 14, background: 'linear-gradient(180deg, rgba(11,9,7,.74), rgba(11,9,7,.5))', border: '1px solid rgba(246,200,95,.35)', backdropFilter: 'blur(3px)', boxShadow: '0 4px 14px rgba(0,0,0,.3)', pointerEvents: 'auto' }}>
                                <img src={`/duel/quest/badge-${cur}.webp`} alt="" width={30} height={30} style={{ width: 30, height: 30, objectFit: 'contain', flex: 'none', filter: badges.includes(cur) ? `drop-shadow(0 0 5px ${GOLD})` : 'grayscale(.85) brightness(.8)' }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 15, letterSpacing: 1.5, lineHeight: 1.1, color: '#FFF8E2', whiteSpace: 'nowrap' }}>{land.name}{area && Math.floor(area / 100) * 100 === cur && areaName(area) ? <span style={{ fontSize: 11.5, letterSpacing: .5, color: GOLD, marginLeft: 7 }}>{areaName(area)}</span> : null}</div>
                                    <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>{BANDS.map(b => <img key={b} data-badge={b} src={`/duel/quest/badge-${b}.webp`} alt="" width={13} height={13} title={BADGE_NAME[b]} style={{ width: 13, height: 13, objectFit: 'contain', opacity: badges.includes(b) ? 1 : .35, filter: badges.includes(b) ? `drop-shadow(0 0 3px ${GOLD})` : 'grayscale(1)' }} />)}</div>
                                </div>
                                {(() => { const sc = starCount(); return (
                                    <button data-checker-open data-words-count={sc.full} data-words-held={sc.any} title={`取り戻した言葉 ${sc.any} ・ 自分の言葉(星3つ) ${sc.full}`} onClick={() => { if (cur === 500) { qc('q_checker_open'); setTodayOpen(false); setSheet('checker'); } else show(`自分の言葉 ${sc.full} / 990 ・ 取り戻した言葉 ${sc.any}。日をまたいで 3回当てると 自分の言葉になる`); }} style={{ flex: 'none', minHeight: 40, padding: '3px 8px', borderRadius: 10, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg, rgba(60,42,10,.94), rgba(11,9,7,.95))', color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center', lineHeight: 1.1 }}>
                                        {/* 最初の勝負の「取り戻した言葉 3 / 990」と同じ数を出す(自分の言葉=星3つ の数で出すと、森に入ったとたん 0 に戻って見えた) */}
                                        <span style={{ display: 'block', fontSize: 10, fontWeight: 900, color: GOLD }}>取り戻した言葉</span><span key={Math.max(sc.any, wordsGot.all)} style={{ display: 'inline-block', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 20, lineHeight: 1.1, textShadow: `0 0 10px ${GOLD}`, animation: 'q-in .4s both' }}>{Math.max(sc.any, wordsGot.all)}<span style={{ fontSize: 11, color: '#CDBE95', textShadow: 'none' }}> / 990</span></span>
                                        <span data-round={round.lit.length} style={{ display: 'flex', gap: 2, justifyContent: 'center', marginTop: 2 }}>{DEEDS.map(d => <span key={d.id} style={{ width: 4, height: 4, borderRadius: '50%', background: round.lit.includes(d.id) ? '#FDE047' : 'rgba(255,255,255,.22)', boxShadow: round.lit.includes(d.id) ? '0 0 4px #FDE047' : 'none' }} />)}</span>
                                    </button>
                                ); })()}
                            </div>
                                <LvMeter all={words} lvOf={wordLv} title={wlvTitle} onOpen={() => { setTodayOpen(false); openWords(); }} day={{ got: newToday(), norm }} />
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                                    <div data-now style={{ flex: 1, minWidth: 0, display: 'flex' }}><button onClick={() => { setTodayOpen(false); const g = document.querySelector<HTMLElement>('[data-goto]'); if (g) { sx('click'); g.click(); } else show(nowStep ? nowStep.t : 'この土地はひととおり終わった'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, maxWidth: '100%', minHeight: 46, padding: '5px 14px 5px 6px', borderRadius: 14, background: 'rgba(11,9,7,.86)', border: `1.5px solid ${GOLD}`, boxShadow: `0 3px 12px rgba(0,0,0,.45), 0 0 12px rgba(246,200,95,.35)`, backdropFilter: 'blur(3px)', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', pointerEvents: 'auto' }}><span style={{ flex: 'none', padding: '4px 10px', borderRadius: 99, background: 'linear-gradient(180deg, #FFE9A0, #F6C85F)', color: '#2A1F08', fontSize: 12, fontWeight: 900, animation: 'q-hint 1.4s ease-in-out infinite' }}>つぎは</span><span style={{ minWidth: 0, fontSize: 14, fontWeight: 900, lineHeight: 1.3, color: '#FFF8E2' }}>{nowStep ? nowStep.t : 'この土地はひととおり終わった'}</span></button></div>
                                    <div style={{ flex: 'none', pointerEvents: 'auto' }}><DailyChip onOpen={() => { qc('q_daily'); setTodayOpen(false); setDaily(true); }} /></div>
                                </div>
                                                    <NextRewards items={near} wrap />
                                                </div>
                                            </div>, document.body
                                        )}
                                    </>;
                                })()}
                            </div>
                        </div>
                        <div ref={fieldBot} data-field-bot style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 20, padding: '0 8px calc(8px + env(safe-area-inset-bottom))', pointerEvents: 'none' }}>
                            <div style={{ maxWidth: 720, margin: '0 auto' }}>
                            {/* この土地の出来事: ジム・ライバルの再戦・白紙団・団長・大試験 */}
                            {(() => {
                                const ev: { t: string; d: string; on: () => void; face?: string; mon?: string; red?: boolean; id: string }[] = [];
                                if (false as boolean) ev.push({ id: 'rival', t: `${who('kai')}と再戦`, d: `${edgeTxt(rivalMon(save.el, cur))} ・ 体力 ${foeStrength('rival', cur).hp}`, face: FACE.kai, on: () => goNext(`fight:rival:${cur}`) });
                                if (false as boolean) ev.push({ id: 'dan', red: true, t: '倉庫の裏で、物音がする', d: `白紙団 ・ ${edgeTxt(DAN_MON)} ・ 体力 ${foeStrength('dan', cur).hp}`, face: FACE.dan, on: () => scene('dan_600', 'fight:dan:600', false) });
                                if (cur === 900 && badges.includes(900) && !beaten('boss900')) ev.push({ id: 'boss', red: true, t: `城の外へ ・ ${who('boss')}`, d: `白紙団の団長 ・ ${edgeTxt(BOSS_MON)} ・ 体力 ${foeStrength('boss', cur).hp}`, face: FACE.boss, on: () => scene('boss_900', 'fight:boss:900', false) });
                                if (beaten('boss900')) ev.push({ id: 'end', t: '王城の大試験', d: '本番と同じ200問', face: FACE.g900, on: () => setView('end') });
                                return ev.map(e => (
                                    <button key={e.id} data-event={e.id} onClick={e.on} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', marginBottom: 6, pointerEvents: 'auto', padding: '6px 14px 6px 6px', borderRadius: 14, border: `2px solid ${e.red ? '#EF4444' : GOLD}`, background: e.red ? 'linear-gradient(90deg, rgba(127,29,29,.9), rgba(11,9,7,.9))' : 'linear-gradient(90deg, rgba(120,90,20,.85), rgba(11,9,7,.9))', color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', animation: 'q-in .4s both' }}>
                                        <span style={{ width: 46, height: 46, flex: 'none', borderRadius: 10, overflow: 'hidden', background: 'rgba(255,255,255,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {e.face ? <img src={e.face} alt="" style={{ width: 46, height: 64, objectFit: 'cover', objectPosition: 'top', alignSelf: 'flex-start' }} />
                                                : e.mon ? <img src={monImg(e.mon)} alt="" style={{ width: 44, height: 44, objectFit: 'contain', filter: `drop-shadow(0 0 8px ${GOLD})` }} />
                                                : <svg width={34} height={24} viewBox="0 0 34 24" aria-hidden><rect x=".5" y=".5" width="33" height="23" rx="2" fill="#F7EED6" stroke="#8A6A1C" /><path d="M1 2 L17 14 L33 2" fill="none" stroke="#8A6A1C" strokeWidth="1.3" /><circle cx="17" cy="14" r="3.6" fill="#B91C1C" stroke="#7F1D1D" /></svg>}
                                        </span>
                                        <span><b style={{ display: 'block', fontSize: 15 }}>{e.t}</b><span style={{ fontSize: 11.5, color: '#E8D9A8' }}>{e.d}</span></span>
                                    </button>
                                ));
                            })()}
                            {/* 下: 引き出し5つ。押す所は44以上 */}
                            <div data-dock style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5, pointerEvents: 'auto' }}>
                                {(() => {
                                    // 下の5つ(2026-12-10 本人「UIUX悪い」): どれも絵つき。祭壇は石が10たまったら光る
                                    const stones = readGacha().stones;
                                    const items: { k: string; t: string; img?: string; sub?: string; lit?: boolean; on: () => void }[] = [
                                        { k: 'team', t: '手持ち', img: lead ? monImg(lead) : undefined, lit: save.tut === 2, on: () => setSheet('team') },
                                        { k: 'altar', t: '紙の祠', img: '/gacha/altar.webp', sub: stones >= 100 ? '10枚 開ける' : stones >= 10 ? `紙を ${Math.floor(stones / 10)}枚 開ける` : `ことだま ${stones}/10`, lit: stones >= 10, on: () => { qc('q_to_gacha'); window.location.href = '/word-duel/gacha'; } },
                                        { k: 'slot', t: '単語帳', img: '/slot/sym/7g.webp', on: openSlot },   // 単語帳 = 言の葉スロット(中身は同じ。2026-12-11 地図の下の単語帳の札をここへまとめた)
                                        { k: 'dex', t: `${BADGE[cur]}の子`, img: pool[0] ? monImg(pool.find(x => !party.includes(x)) || pool[0]) : undefined, sub: `${caughtIn(cur)}/${pool.length + (leg ? 1 : 0)}`, on: () => setSheet('dex') },
                                        { k: 'menu', t: 'メニュー', on: () => setSheet('menu') },
                                    ];
                                    return items.filter(it => dockShow(save, it.k)).map(it => (
                                        <button key={it.k} data-dock-btn={it.k} onClick={it.on} style={{ position: 'relative', minHeight: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, padding: '4px 2px', borderRadius: 14, border: `1.5px solid ${it.lit ? GOLD : 'rgba(255,246,200,.3)'}`, background: it.lit ? 'linear-gradient(180deg, rgba(120,90,20,.9), rgba(11,9,7,.86))' : 'rgba(11,9,7,.74)', backdropFilter: 'blur(3px)', boxShadow: it.lit ? '0 0 16px rgba(246,200,95,.55)' : '0 4px 10px rgba(0,0,0,.4)', color: '#FFF8E2', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', animation: it.lit ? 'q-glow 1.8s ease-in-out infinite' : undefined }}>
                                            {it.img ? <img src={it.img} alt="" width={30} height={30} style={{ width: 30, height: 30, objectFit: 'contain', filter: it.k === 'dex' && pool.some(x => !party.includes(x)) ? 'brightness(0) drop-shadow(0 0 1px rgba(255,246,200,.8))' : 'drop-shadow(0 2px 3px rgba(0,0,0,.6))' }} />
                                                : <span aria-hidden style={{ display: 'grid', gap: 4, width: 22, padding: '6px 0' }}>{[0, 1, 2].map(i => <span key={i} style={{ height: 2.5, borderRadius: 2, background: '#FFF8E2' }} />)}</span>}
                                            <span style={{ whiteSpace: 'nowrap', lineHeight: 1.1 }}>{it.t}</span>
                                            {it.sub && <span style={{ fontSize: 9.5, color: it.lit ? '#FFF6C8' : '#C9BB94', lineHeight: 1 }}>{it.sub}</span>}
                                        </button>
                                    ));
                                })()}
                            </div>
                            </div>
                        </div>
                        {fled && MON[fled] && <p style={{ textAlign: 'center', fontSize: 13.5, margin: '0 0 10px', padding: '8px 12px', borderRadius: 10, background: 'rgba(11,9,7,.85)', border: '1px solid rgba(239,68,68,.6)' }}>{MON[fled].n}に逃げられた。{gain ? `相棒に 経験 +${gain.xp}。` : ''}もう一度。</p>}
                        {sheet === 'team' && (
                            <div data-sheet="team" onClick={() => setSheet(null)} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'rgba(8,6,2,.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', animation: 'q-fade .2s both' }}>
                                <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '86vh', overflowY: 'auto', boxSizing: 'border-box', padding: '12px 14px 22px', borderRadius: '20px 20px 0 0', background: 'linear-gradient(180deg, #1C160B, #0B0907)', borderTop: `2px solid ${GOLD}`, animation: 'q-in .25s both' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                                        <b style={{ fontFamily: serif, fontSize: 18, letterSpacing: 2 }}>手持ち</b>
                                        <button data-sheet-close onClick={() => setSheet(null)} style={BACK}>とじる</button>
                                    </div>
                        {/* 相棒と隊 */}
                        <div style={{ marginBottom: 10 }}>
                            {lead && MON[lead] && (
                                <div data-lead-card style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, border: `1.5px solid ${GOLD}`, background: 'rgba(120,90,20,.18)' }}>
                                    <img src={monImg(lead)} alt="" width={88} height={88} style={{ width: 88, height: 88, objectFit: 'contain', flex: 'none', filter: shinyF(lead) }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><b style={{ fontFamily: serif, fontSize: 21 }}>{MON[lead].n} <span style={{ fontSize: 12, color: MON[lead].c }}>{MON[lead].el}</span></b><span style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 15, color: GOLD }}>Lv {lv} <span style={{ fontSize: 11, color: '#FCA5A5' }}>体力 {20 + lv * 5}</span></span></div>
                                        <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden', marginTop: 4 }}><div style={{ width: `${Math.min(100, ((xp - have) / Math.max(1, need - have)) * 100)}%`, height: '100%', background: `linear-gradient(90deg, ${MON[lead].c}, #FFF6C8)` }} /></div>
                                        {charmOf(lead) && <div data-lead-charm style={{ fontSize: 12, lineHeight: 1.5, color: '#E8D9A8', marginTop: 4 }}><b style={{ color: MON[lead].c, marginRight: 5 }}>{charmOf(lead)!.trait}</b>{charmOf(lead)!.quirk}</div>}
                                        <div style={{ fontSize: 10.5, color: '#C9BB94', marginTop: 3 }}>{nextStage(lead) && EVO[MON[lead].m.stage] ? lv >= EVO[MON[lead].m.stage] ? <b style={{ color: '#FFF6C8' }}>つぎに勝つと 進化する</b> : `Lv ${EVO[MON[lead].m.stage]} で進化` : '最後の姿'} ・ {save.day !== today() ? <b style={{ color: GOLD, display: 'inline-block' }}>今日の初勝利は 経験3倍</b> : '強い相手ほど 経験が多い'}</div>
                                        {/* いま使える技と、次に覚える技。技は属性で決まる */}
                                        <div data-moves style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center', marginTop: 5 }}>
                                            {movesOf(tOf(lead), lv, wordOf(save.carve, lead), lead).map(mv => <span key={mv.id} title={mv.note} style={{ fontSize: 10.5, fontWeight: 800, padding: '1px 7px', borderRadius: 99, border: `1px solid ${mv.type === 'none' ? 'rgba(255,246,200,.35)' : MON[lead].c}`, color: '#FFF8E2', background: 'rgba(255,255,255,.06)' }}>{mv.name}{mv.pow > 0 ? <span style={{ color: GOLD, marginLeft: 4 }}>{mv.pow}</span> : null}</span>)}
                                            {(() => { const nm = nextMove(tOf(lead), lv); return nm ? <span style={{ fontSize: 10.5, color: '#C9BB94' }}>Lv {nm.lv} で{nm.kind}「{nm.name}」</span> : null; })()}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {/* 隊: 戦いに出る3体。名前が切れない大きさ(2026-12-11) */}
                            <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: resPick ? GOLD : '#C9BB94', margin: '14px 0 6px' }}>{resPick ? `${MON[resPick]?.n}と入れ替える子を押す` : '隊(ジムとライバル戦はこの3体。押すと先頭)'}</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
                                {[0, 1, 2].map(i => {
                                    const k = party[i];
                                    if (!k) return <div key={i} style={{ minHeight: 112, borderRadius: 14, border: '1px dashed rgba(255,246,200,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#8F8468' }}>空き</div>;
                                    return (
                                        <button key={k} data-team={k} onClick={() => resPick ? swapIn(resPick, k) : i > 0 && setLead(k)} style={{ minWidth: 0, padding: '8px 4px', textAlign: 'center', borderRadius: 14, background: i === 0 ? 'rgba(120,90,20,.25)' : 'transparent', border: `${resPick || i === 0 ? 2 : 1}px solid ${resPick ? '#FFF6C8' : i === 0 ? GOLD : 'rgba(255,246,200,.3)'}`, boxShadow: resPick ? `0 0 12px ${GOLD}` : undefined, color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit' }}>
                                            <img src={`/monster/s/${k}.webp`} alt="" width={60} height={60} style={{ width: 60, height: 60, objectFit: 'contain', display: 'block', margin: '0 auto', filter: shinyF(k) }} />
                                            <span style={{ display: 'block', fontSize: MON[k]?.n && MON[k].n.length > 5 ? 12 : 13.5, fontWeight: 900, marginTop: 2, whiteSpace: 'nowrap' }}>{MON[k]?.n}</span>
                                            <span style={{ display: 'block', fontSize: 11, color: '#C9BB94' }}><span style={{ color: MON[k]?.c }}>{MON[k]?.el}</span> Lv {lvOf(xpIn(save, k))}{i === 0 ? ' ・ 先頭' : ''}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            {/* 控え */}
                            {party.length > 3 && (
                                <div style={{ display: 'flex', gap: 6, marginTop: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#C9BB94', flex: 'none', width: '100%' }}>控え(押して隊の子と入れ替え)</span>
                                    {party.slice(3).map(k => (
                                        <button key={k} data-member={k} onClick={() => setResPick(resPick === k ? null : k)} title={`${MON[k]?.n}を手持ちに入れる`} style={{ position: 'relative', width: 58, height: 58, padding: 0, borderRadius: 14, background: resPick === k ? 'rgba(246,200,95,.3)' : 'rgba(255,255,255,.08)', border: `${resPick === k ? 2 : 1}px solid ${resPick === k ? '#FFF6C8' : MON[k]?.c || GOLD}`, cursor: 'pointer' }}>
                                            <img src={`/monster/s/${k}.webp`} alt={MON[k]?.n} width={48} height={48} style={{ width: 48, height: 48, objectFit: 'contain', filter: shinyF(k) }} />
                                            <span style={{ position: 'absolute', right: 3, bottom: 2, padding: '0 4px', borderRadius: 6, background: 'rgba(11,9,7,.85)', fontSize: 11, fontWeight: 900, color: GOLD, fontFamily: 'Arial, sans-serif' }}>{lvOf(xpIn(save, k))}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                                </div>
                            </div>
                        )}
                        {sheet === 'dex' && (
                            <div data-sheet="dex" onClick={() => setSheet(null)} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'rgba(8,6,2,.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', animation: 'q-fade .2s both' }}>
                                <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '86vh', overflowY: 'auto', boxSizing: 'border-box', padding: '12px 14px 22px', borderRadius: '20px 20px 0 0', background: 'linear-gradient(180deg, #1C160B, #0B0907)', borderTop: `2px solid ${GOLD}`, animation: 'q-in .25s both' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                                        <b style={{ fontFamily: serif, fontSize: 19, letterSpacing: 2 }}>{land.name}の子 <span style={{ fontFamily: 'Arial Black, Arial, sans-serif', color: GOLD, fontSize: 18 }}>{caughtIn(cur)}</span><span style={{ fontSize: 13, color: '#C9BB94' }}> / {pool.length + (leg ? 1 : 0)}</span></b>
                                        <button data-sheet-close onClick={() => setSheet(null)} style={BACK}>とじる</button>
                                    </div>
                        {/* この土地の子: 仲間にした子は絵、まだの子は影絵(2026-12-11 真っ黒の四角では何がいるかわからない) */}
                        <div data-landdex>
                            {(() => {
                                const tot = pool.length + (leg ? 1 : 0), got = caughtIn(cur);
                                const steps = [{ at: Math.ceil(tot / 3), st: 30 }, { at: Math.ceil(tot * 2 / 3), st: 60 }, { at: tot, st: 150 }];
                                const claim = (i: number) => { const id = `col${cur}_${i}`; if (seenIt(id) || got < steps[i].at) return; markSeen(id); earnStones(steps[i].st); qc(`q_col_${cur}_${i}`); sx('win'); confetti('light', 60); show(`${steps[i].at}体 そろった ・ ことだま +${steps[i].st}`); };
                                return (
                                    <div data-col-steps style={{ marginBottom: 12 }}>
                                        <div style={{ position: 'relative', height: 10, borderRadius: 99, background: 'rgba(255,255,255,.12)' }}>
                                            <div style={{ width: `${(got / Math.max(1, tot)) * 100}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, #B8941E, ${GOLD})`, transition: 'width .6s' }} />
                                            {steps.map((x, i) => <span key={i} style={{ position: 'absolute', left: `${(x.at / tot) * 100}%`, top: -3, width: 3, height: 16, marginLeft: -2, borderRadius: 2, background: got >= x.at ? '#FFFFFF' : 'rgba(255,246,200,.5)' }} />)}
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 8 }}>
                                            {steps.map((x, i) => { const done = seenIt(`col${cur}_${i}`), ok = got >= x.at; return (
                                                <button key={i} data-col-step={i} disabled={!ok || done} onClick={() => claim(i)} style={{ minHeight: 46, padding: '4px 6px', borderRadius: 12, border: `1.5px solid ${ok && !done ? GOLD : 'rgba(255,246,200,.2)'}`, background: ok && !done ? 'linear-gradient(180deg, #FFE9A0, #F6C85F)' : 'rgba(255,255,255,.04)', color: ok && !done ? '#2A1F08' : done ? '#86EFAC' : '#C9BB94', fontFamily: 'inherit', fontWeight: 900, fontSize: 12, lineHeight: 1.3, cursor: ok && !done ? 'pointer' : 'default', animation: ok && !done ? 'q-hint 1.4s ease-in-out infinite' : undefined }}>
                                                    {x.at}体で ことだま +{x.st}<br /><span style={{ fontSize: 10.5, fontWeight: 800 }}>{done ? '受け取った' : ok ? '受け取る' : `あと ${x.at - got}体`}</span>
                                                </button>
                                            ); })}
                                        </div>
                                    </div>
                                );
                            })()}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 6 }}>
                                {[...pool, ...(leg ? [leg] : [])].map((k, i) => {
                                    const have = party.includes(k);
                                    return (
                                        <div key={k} role="button" data-dexcell={have ? 1 : 0} data-dexid={k} title={have ? MON[k].n : '？？？'} onClick={() => { sx('click'); setColPick(k); }} style={{ position: 'relative', aspectRatio: '1', borderRadius: 10, overflow: 'hidden', cursor: 'pointer', background: have ? 'rgba(120,90,20,.3)' : 'rgba(255,255,255,.04)', border: `${colPick === k || wantMon === k ? 2 : 1}px solid ${colPick === k ? '#FFFFFF' : wantMon === k ? '#4ADE80' : have ? GOLD : k === leg ? 'rgba(246,200,95,.55)' : 'rgba(255,246,200,.18)'}` }}>
                                            {wantMon === k && !have && <span style={{ position: 'absolute', right: 2, bottom: 1, zIndex: 1, fontSize: 8.5, fontWeight: 900, color: '#4ADE80' }}>さがす</span>}
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={`/monster/s/${k}.webp`} alt="" loading="lazy" style={{ position: 'absolute', inset: '8%', width: '84%', height: '84%', objectFit: 'contain', filter: have ? 'drop-shadow(0 2px 3px rgba(0,0,0,.6))' : 'brightness(0) drop-shadow(0 0 2px rgba(255,246,200,.55))' }} />
                                            <span style={{ position: 'absolute', left: 3, top: 1, fontSize: 8.5, fontFamily: 'Arial, sans-serif', color: have ? GOLD : '#6B6250' }}>{String(i + 1).padStart(2, '0')}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            {colPick && MON[colPick] && (() => { const k = colPick, have = party.includes(k), ch = charmOf(k), rare = MON[k].m.rarity; return (
                                <div data-dex-detail={k} key={k} style={{ display: 'grid', gridTemplateColumns: '96px minmax(0,1fr)', gap: 12, alignItems: 'center', marginTop: 12, padding: 12, borderRadius: 14, border: `1px solid ${have ? GOLD : 'rgba(255,246,200,.3)'}`, background: 'rgba(255,255,255,.05)', animation: 'q-in .25s both' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={monImg(k)} alt="" style={{ width: 96, height: 96, objectFit: 'contain', filter: have ? 'drop-shadow(0 6px 10px rgba(0,0,0,.6))' : 'brightness(0) drop-shadow(0 0 3px rgba(255,246,200,.6))', animation: have ? 'q-hint 1.2s ease-in-out infinite' : undefined }} />
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, color: '#FFF8E2' }}>{have ? MON[k].n : '？？？'} <span style={{ fontSize: 11.5, fontFamily: 'inherit', color: MON[k].c }}>{MON[k].el}</span><span style={{ fontSize: 11, color: '#C9BB94', marginLeft: 6 }}>{rare === 'legend' ? 'この土地の主' : rare === 'rare' ? 'とても めずらしい' : rare === 'uncommon' ? 'めずらしい' : 'よく会える'}</span></div>
                                        {have ? <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 4 }}>{ch ? <>性格: <b style={{ color: '#FFF6C8' }}>{ch.trait}</b>。{ch.quirk}<br />{ch.dex}</> : 'いっしょに旅をしている。'}</div>
                                            : <><div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 4 }}>{k === leg ? 'この土地の言葉を集めると、姿を見せる。' : `この土地の 草むら・水辺・岩場に いる。${ch ? `うわさ: ${ch.trait}。` : ''}`}</div>
                                                {k !== leg && <button data-dex-want onClick={() => { const on = wantMon !== k; seekMon(on ? k : null); qc('q_dex_want'); if (on) { setSheet(null); setColPick(null); show('この子が 出やすくなった。草むらを歩こう'); } }} style={{ marginTop: 8, minHeight: 42, padding: '0 16px', borderRadius: 12, border: 'none', background: wantMon === k ? 'rgba(74,222,128,.2)' : 'linear-gradient(180deg, #FFE9A0, #F6C85F)', color: wantMon === k ? '#86EFAC' : '#2A1F08', fontFamily: 'inherit', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>{wantMon === k ? 'さがすのを やめる' : 'この子を さがしに行く'}</button>}</>}
                                    </div>
                                </div>
                            ); })()}
                            <div style={{ margin: '12px 0 0', fontSize: 12, color: '#C9BB94', textAlign: 'center' }}>{caughtIn(cur) >= pool.length + (leg ? 1 : 0) ? 'この土地の子は、全部そろった' : '影の子を押すと、さがしに行ける'}{(save.box || []).filter(k => k.startsWith(`${cur}:`)).length ? ` ・ ボックス ${(save.box || []).filter(k => k.startsWith(`${cur}:`)).length} / 3` : ''}</div>
                        </div>
                                    <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
                                        <button onClick={() => setView('dex')} style={{ flex: 1, minHeight: 46, borderRadius: 12, border: '1px solid rgba(255,246,200,.3)', background: 'rgba(255,255,255,.04)', color: '#FFF8E2', fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>図鑑 {party.length} / 151</button>
                                        <button data-to-gacha onClick={() => { window.location.href = '/word-duel/gacha'; }} style={{ flex: 1, minHeight: 46, borderRadius: 12, border: `1px solid ${GOLD}`, background: 'rgba(255,255,255,.04)', color: GOLD, fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>祠 ことだま {readGacha().stones}</button>
                                    </div>

                                </div>
                            </div>
                        )}
                        {sheet === 'menu' && (
                            <div data-sheet="menu" onClick={() => setSheet(null)} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'rgba(8,6,2,.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', animation: 'q-fade .2s both' }}>
                                <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '86vh', overflowY: 'auto', boxSizing: 'border-box', padding: '12px 14px 22px', borderRadius: '20px 20px 0 0', background: 'linear-gradient(180deg, #1C160B, #0B0907)', borderTop: `2px solid ${GOLD}`, animation: 'q-in .25s both' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                                        <b style={{ fontFamily: serif, fontSize: 19, letterSpacing: 3 }}>{land.name}</b>
                                        <button data-sheet-close onClick={() => setSheet(null)} style={BACK}>とじる</button>
                                    </div>
                                    <button data-save-btn={savedNow ? 1 : 0} onClick={saveNow} style={{ position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, width: '100%', minHeight: 62, marginBottom: 12, padding: '8px 16px', borderRadius: 16, border: `2px solid ${savedNow ? '#8FE3A8' : GOLD}`, background: savedNow ? 'linear-gradient(180deg, #1E4A2E, #0E2416)' : 'linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E)', color: savedNow ? '#EFFFF2' : '#2A1F08', fontFamily: 'inherit', cursor: 'pointer', boxShadow: savedNow ? '0 0 26px rgba(143,227,168,.45)' : '0 4px 0 #7A5A14', transition: 'background .2s, box-shadow .2s' }}>
                                        <span style={{ fontFamily: serif, fontSize: 20, fontWeight: 900, letterSpacing: 4 }}>{savedNow ? 'セーブした' : 'セーブする'}</span>
                                        <span style={{ fontSize: 11, fontWeight: 800, lineHeight: 1.5, textAlign: 'right', opacity: .85 }}>{savedAt ? <>前回 {new Date(savedAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}<br /></> : null}次に開くと 続きから</span>
                                    </button>
                                    <div style={{ margin: '-6px 2px 12px', fontSize: 11, lineHeight: 1.6, color: 'rgba(255,248,226,.7)' }}>勝負のたびに 自動でも残している。記録は この端末の このブラウザの中。</div>
                        {(() => {
                            // この土地でやること 3行。いまの行だけ金色(2026-12-11 本人「最初から最後までUIUXしっかりわかりやすく」)
                            const ci = BANDS.indexOf(cur);
                            const steps = [
                                { t: `野生を ${UNLOCK}種 仲間にする`, s: `${Math.min(UNLOCK, trail(cur))} / ${UNLOCK}`, done: gymOk },
                                { t: `ジムの${who(`g${cur}`)}に勝つ`, s: '', done: gymDone },
                                cur === 900 ? { t: `団長${who('boss')}を倒す`, s: '', done: beaten('boss900') } : { t: `道しるべから ${LANDS[ci + 1].name}へ`, s: '', done: !!nextB && caughtIn(nextB) > 0 },
                            ];
                            const now = steps.findIndex(x => !x.done);
                            return (
                                <div data-chapter>
                                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '0 0 6px' }}>
                                        <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 3, color: '#C9BB94' }}>この土地でやること</span>
                                        <span data-countdown style={{ fontSize: 11, color: '#FCA5A5', fontWeight: 800 }}>第{ci + 1}章 ・ {beaten('boss900') ? '言葉は、島に戻った' : `取り戻した言葉 ${starCount().any} / 990`}</span>
                                    </div>
                                    <div style={{ display: 'grid', gap: 6 }}>
                                        {steps.map((x, k) => {
                                            const on = k === now;
                                            return (
                                                <div key={k} data-step={on ? 'now' : x.done ? 'done' : 'todo'} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 12px', borderRadius: 14, border: on ? `2px solid ${GOLD}` : '1px solid rgba(255,246,200,.2)', background: on ? 'rgba(120,90,20,.35)' : 'transparent', color: on ? '#FFF8E2' : '#C9BB94', opacity: x.done ? .55 : 1 }}>
                                                    <span style={{ width: 24, height: 24, borderRadius: '50%', flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 900, background: x.done ? '#22C55E' : on ? GOLD : 'transparent', border: on || x.done ? 'none' : '1.5px solid rgba(255,246,200,.35)', color: on || x.done ? '#0B0907' : '#C9BB94' }}>{x.done ? <svg width={12} height={12} viewBox="0 0 12 12"><path d="M2 6.5 L5 9.5 L10 3" fill="none" stroke="#0B0907" strokeWidth="2.2" /></svg> : k + 1}</span>
                                                    <span style={{ flex: 1, fontSize: on ? 14.5 : 14, fontWeight: on ? 900 : 800, textDecoration: x.done ? 'line-through' : undefined }}>{x.t}</span>
                                                    {x.s && !x.done && <span style={{ fontSize: 13, fontWeight: 900, color: GOLD }}>{x.s}</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}
                        {/* 物語だけ見る / 英語をとばす(2026-12-23) */}
                        <a href="/word-duel/story" data-menu-story style={{ position: 'relative', display: 'block', height: 132, marginTop: 14, borderRadius: 16, overflow: 'hidden', border: `2px solid ${GOLD}`, background: 'url(/quest/bg900.webp) 50% 34% / cover', textDecoration: 'none', color: '#FFF8E2' }}>
                            <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(11,9,7,.88), transparent 78%)' }} />
                            <span style={{ position: 'absolute', left: 14, bottom: 12 }}><b style={{ display: 'block', fontFamily: serif, fontSize: 25, letterSpacing: 2 }}>物語</b><span style={{ fontSize: 12, fontWeight: 800 }}>どんな話か・出てくる人。話だけを通して見られる <b style={{ color: GOLD }}>見る</b></span></span>
                        </a>
                        <button data-menu-check onClick={() => { setSheet(null); setCheckAgain(true); }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', marginTop: 8, padding: '11px 14px', minHeight: 48, borderRadius: 14, border: '1px solid rgba(246,200,95,.55)', background: 'rgba(20,16,8,.75)', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
                            <b style={{ fontFamily: serif, fontSize: 17, letterSpacing: 1 }}>力だめし</b>
                            <span style={{ fontSize: 11.5, color: '#E8D9A8', flex: 1 }}>王城までの言葉の難しさを 決め直す</span>
                            <b style={{ fontSize: 13, color: GOLD }}>{save?.lvl || 500}点</b>
                        </button>
                        <button data-menu-skip={skipOn ? 1 : 0} onClick={() => { const v = !skipOn; setSkipOn(v); try { localStorage.setItem('duel:quest:skip:v1', v ? '1' : '0'); } catch { /* その場だけ */ } }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', marginTop: 8, padding: '11px 14px', minHeight: 48, borderRadius: 14, border: '1px solid rgba(246,200,95,.55)', background: 'rgba(20,16,8,.75)', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
                            <b style={{ fontFamily: serif, fontSize: 17, letterSpacing: 1 }}>英語をとばす</b>
                            <span style={{ fontSize: 11.5, color: '#E8D9A8', flex: 1 }}>戦いと試験に「とばす」を出す</span>
                            <b style={{ fontSize: 13, color: skipOn ? '#86EFAC' : GOLD }}>{skipOn ? '入っている' : '入れる'}</b>
                        </button>
                        {/* 叫んで掘れ: 地の底に沈んだ言葉を 声で掘り出す(2026-12-17)。記録・星・石は旅と同じ物 */}
                        <a href="/word-monsters/dig" data-menu-dig style={{ position: 'relative', display: 'block', height: 132, marginTop: 14, borderRadius: 16, overflow: 'hidden', border: `2px solid ${GOLD}`, background: 'url(/duel/dig/wide.webp) 50% 42% / cover', textDecoration: 'none', color: '#FFF8E2' }}>
                            <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(11,9,7,.88), transparent 78%)' }} />
                            <span style={{ position: 'absolute', left: 14, bottom: 12 }}><b style={{ display: 'block', fontSize: 27, fontStyle: 'italic', fontWeight: 900, letterSpacing: -1 }}>叫んで<span style={{ color: GOLD }}>掘れ</span></b><span style={{ fontSize: 12, fontWeight: 800 }}>英語を叫ぶと、地面が抜ける <b style={{ color: GOLD }}>潜る</b></span></span>
                        </a>
                        {/* 言葉喰い: 模試の Part 5 を1問ずつ戦う(2026-12-18)。1問ごとに TOEIC 予想が動く */}
                        <a href="/word-monsters/eater" data-menu-eater style={{ position: 'relative', display: 'block', height: 132, marginTop: 10, borderRadius: 16, overflow: 'hidden', border: `2px solid ${GOLD}`, background: 'url(/duel/eater/wide.webp) 60% 40% / cover', textDecoration: 'none', color: '#FFF8E2' }}>
                            <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(11,9,7,.88), transparent 78%)' }} />
                            <span style={{ position: 'absolute', left: 14, bottom: 12 }}><b style={{ display: 'block', fontSize: 27, fontStyle: 'italic', fontWeight: 900, letterSpacing: -1 }}>言葉<span style={{ color: '#A78BFA' }}>喰い</span></b><span style={{ fontSize: 12, fontWeight: 800 }}>喰われた一語を取り戻す。模試の問題で戦う <b style={{ color: GOLD }}>挑む</b></span></span>
                        </a>
                        <a href="/word-monsters/stuck" data-menu-stuck style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, padding: '11px 14px', borderRadius: 14, border: '1px solid rgba(246,200,95,.55)', background: 'rgba(20,16,8,.75)', textDecoration: 'none', color: '#FFF8E2' }}>
                            <b style={{ fontFamily: serif, fontSize: 17, letterSpacing: 1 }}>つまずき帳</b>
                            <span style={{ fontSize: 11.5, color: '#E8D9A8', flex: 1 }}>単語帳で引っかかった語を入れる</span>
                            <b style={{ fontSize: 12, color: GOLD }}>開く</b>
                        </a>
                        {/* 森と塔: 絵の札を2枚 */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
                            {([['/word-duel/forest', 'data-menu-forest', '/quest/haru.webp', '50% 12%', 'はじまりの森', '毎回ちがう道', '入る'], ['/word-duel/run', 'data-menu-tower', '/duel/tower/title.webp', '50% 30%', '言葉の塔', '札で役を作る', '登る']] as const).map(([href, dk, img, pos, t, d, go]) => (
                                <a key={href} href={href} {...{ [dk]: true }} style={{ position: 'relative', display: 'block', height: 150, borderRadius: 16, overflow: 'hidden', border: `2px solid ${GOLD}`, background: `url(${img}) ${pos} / cover`, textDecoration: 'none', color: '#FFF8E2' }}>
                                    <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 35%, rgba(11,9,7,.92))' }} />
                                    <span style={{ position: 'absolute', left: 10, right: 8, bottom: 9 }}><b style={{ display: 'block', fontFamily: serif, fontSize: 16, letterSpacing: 1 }}>{t}</b><span style={{ fontSize: 11, color: '#E8D9A8' }}>{d} <b style={{ color: GOLD }}>{go}</b></span></span>
                                </a>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
                            {([['図鑑', () => setView('dex')], ['ことば帳', openWords], ['土地をえらぶ', () => setLandsOpen(o => !o)]] as [string, () => void][]).map(([t, f]) => (
                                <button key={t} data-menu-small={t} onClick={f} style={{ flex: 1, minHeight: 44, borderRadius: 12, border: `1px solid ${t === '土地をえらぶ' && landsOpen ? GOLD : 'rgba(255,246,200,.3)'}`, background: 'rgba(255,255,255,.04)', color: '#FFF8E2', fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{t}</button>
                            ))}
                        </div>
                        {landsOpen && (
                            <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 8 }}>
                                {BANDS.map(b => {
                                    const ok2 = open(b), on = b === cur;
                                    return <button key={b} data-land={b} disabled={!ok2} onClick={() => { if (ok2 && !on) { goLand(b); setSheet(null); setLandsOpen(false); } }} style={{ flex: 1, minHeight: 44, fontSize: 11.5, fontWeight: 800, padding: '2px 0', borderRadius: 12, border: `1px solid ${on ? GOLD : 'rgba(255,246,200,.3)'}`, background: on ? 'rgba(246,200,95,.3)' : ok2 ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.25)', color: ok2 ? '#FFF6C8' : 'rgba(255,246,200,.35)', cursor: ok2 ? 'pointer' : 'default', fontFamily: 'inherit', lineHeight: 1.2 }}><span style={{ display: 'block', whiteSpace: 'nowrap', fontSize: 10.5, letterSpacing: -.3 }}>{LANDS[BANDS.indexOf(b)].name}</span><span style={{ fontSize: 10, color: '#C9BB94' }}>{ok2 ? b : 'まだ'}</span></button>;
                                })}
                            </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 18px', marginTop: 16 }}>
                            {([['あそびかた', () => { qc('q_how'); setHow(true); }], ['Xに書く', shareX]] as [string, () => void][]).map(([t, f]) => <button key={t} onClick={f} style={{ minHeight: 36, background: 'none', border: 'none', color: '#8F8366', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>{t}</button>)}
                            <FeedbackButton area="quest" label="感想を送る" style={{ display: 'inline-block', width: 'auto', minHeight: 36, padding: 0, border: 'none', background: 'none', color: '#8F8366', fontSize: 12, fontWeight: 400 }} />
                            <button data-old-wild onClick={() => { const o = oldWild(); try { if (o) localStorage.removeItem(OLD_WILD); else localStorage.setItem(OLD_WILD, '1'); } catch { /* 書けなくても続く */ } setSheet(null); show(o ? '野生の勝負: 3体で選んで攻める' : '野生の勝負: 前の3択'); }} style={{ minHeight: 36, background: 'none', border: 'none', color: '#8F8366', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>{oldWild() ? '野生の勝負を 新しい方に' : '野生の勝負を 前の3択に'}</button>
                            <button data-again onClick={again} style={{ minHeight: 36, background: 'none', border: 'none', color: againArm ? '#FCA5A5' : '#8F8366', fontSize: 12, fontWeight: againArm ? 800 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{againArm ? '記録が全部消える。もう一度押すと消す' : 'やり直し'}</button>
                        </div>
                        {party.length >= 3 && <Ask at="1体仲間にしたあと" />}

                                </div>
                            </div>
                        )}
                        {how && (
                            <div data-how onClick={() => setHow(false)} style={{ position: 'fixed', inset: 0, zIndex: 90, background: '#0B0907', overflowY: 'auto', padding: '24px 18px' }}>
                                <div onClick={e => e.stopPropagation()} style={{ maxWidth: 440, margin: '0 auto', animation: 'q-in .3s both' }}>
                                    <div className="q-lbl" style={{ textAlign: 'center' }}>HOW TO PLAY</div>
                                    <h2 style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, letterSpacing: 2, textAlign: 'center', margin: '6px 0 14px' }}>あそびかた</h2>
                                    <p data-plot style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 12, border: `1px solid ${GOLD}`, fontSize: 13, lineHeight: 1.7, color: '#FFF8E2' }}>{PLOT[cur]}</p>
                                    {HOW.map((h, i) => (
                                        <div key={h.t} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 12px', marginBottom: 8, borderRadius: 12, background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,246,200,.18)' }}>
                                            <span style={{ flex: 'none', width: 24, height: 24, borderRadius: '50%', background: GOLD, color: '#0B0907', fontWeight: 900, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                                            <span><b style={{ display: 'block', fontSize: 14.5 }}>{h.t}</b><span style={{ fontSize: 12.5, lineHeight: 1.7, color: '#E8D9A8' }}>{h.d}</span></span>
                                        </div>
                                    ))}
                                    <button className="q-cta" onClick={() => setHow(false)} style={{ marginTop: 8 }}>野原へ戻る</button>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })()}

            {/* ── 試練: バッジの試験 / 草むらの鳴き声 / 住人の手紙 / 相棒の覚醒。問題が札になって飛んでくる ── */}
            {view === 'exam' && exam?.mode === 'awake' && exam.passage && save && (() => {
                const id = save.party?.[0] || 'm001', u = unitOf(id, lvOf(xpIn(save, id)));
                return <Awake key={exam.qs[0].k} id={id} img={monImg(id)} name={MON[id]?.n || PARTNERS[save.el].name} el={fxEl(tOf(id))} color={u.color || GOLD} passage={exam.passage} jp={exam.jp} kind={exam.kind} qs={exam.qs.map(q => ({ no: q.no || 0, c: q.c, a: q.a, n: q.n, t: q.t }))}
                    onPick={(_, r) => qc(r ? 'q_awake_ok' : 'q_awake_ng')} onDone={r => finishTrial({ ...exam, ok: r.ok, torn: r.torn, xp: r.xp })} onQuit={() => { setExam(null); setView('field'); }} />;
            })()}
            {view === 'exam' && exam && exam.mode !== 'awake' && save && (() => {
                const L = exam.land, tm = (k: string): TrialMon => ({ id: k, name: MON[k]?.n || '', img: monImg(k), el: fxEl(tOf(k)), color: MON[k]?.c || GOLD }), badge = exam.mode === 'badge', w = badge ? `g${L}` : `v${Math.floor(L / 100) * 100}`, fk = badge ? GYM_ACE[L] : exam.mon;
                return <Trial key={`${exam.at}${exam.qs[0].k}`} mode={exam.mode as 'badge' | 'cry' | 'letter'} bg={badge ? LAND_BG[L] || LAND_BG[500] : arenaBg(L)} foe={fk && MON[fk] ? tm(fk) : null} team={(save.party || []).slice(0, 3).filter(k => MON[k]).map(tm)} who={who(w)} face={exam.mode === 'cry' ? undefined : FACE[w]} place={BADGE[L] || ''}
                    qs={exam.qs} docs={exam.docs} kind={exam.kind} tr={exam.tr} per={exam.mode === 'cry' ? 15 : 12} onPick={examNote} onEnd={ok => { if (badge) badgeWin(L); else finishTrial({ ...exam, ok }); }}
                    onAgain={() => startExam(L)} onQuit={() => { setExam(null); setView(badge && gain?.evo ? 'evolve' : 'field'); }} />;
            })()}

            {/* ── 旅の終わり: 王城の大試験へ ── */}
            {view === 'end' && save && (
                <div data-end style={{ position: 'fixed', inset: 0, zIndex: 60, overflow: 'auto', background: '#0B0907' }}>
                    <img src="/duel/story/m6.webp" alt="" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '64% 50%', animation: 'q-pan 24s ease-out both' }} />
                    <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, rgba(11,9,7,.1) 30%, rgba(11,9,7,.82) 68%, #0B0907)' }} />
                    <div style={{ position: 'relative', minHeight: '100%', boxSizing: 'border-box', maxWidth: 460, margin: '0 auto', padding: '24px 20px calc(env(safe-area-inset-bottom) + 28px)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', textAlign: 'center', animation: 'q-in 1s .6s both' }}>
                        <h2 style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 4, margin: '0 0 6px', textShadow: '0 2px 14px #000' }}>言葉は、戻った。</h2>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8, margin: '6px 0 2px', textShadow: '0 2px 10px #000' }}><span style={{ fontSize: 13, fontWeight: 800, color: '#E8D9A8' }}>自分の言葉にしたのは</span><b data-end-words style={{ fontSize: 44, lineHeight: 1.1, color: GOLD }}>{starCount().any}</b><span style={{ fontSize: 15, fontWeight: 900, color: '#E8D9A8' }}>/ 990</span></div>
                        <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0 16px' }}>{(save.party || []).slice(0, 3).map(k => <img key={k} src={monImg(k)} alt={MON[k]?.n || ''} width={84} height={84} style={{ width: 84, height: 84, objectFit: 'contain', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.7))' }} />)}</div>
                        <button data-end-on className="q-cta" onClick={() => setView('field')} style={{ marginBottom: 12 }}>この子たちと 旅を続ける</button>
                        <a data-end-exam href="/english/scorepass/10" target="_blank" rel="noreferrer" style={{ display: 'inline-block', padding: '13px 0', color: '#E8D9A8', fontSize: 13.5, fontWeight: 800, textDecoration: 'underline', textUnderlineOffset: 4 }}>塔のてっぺんで腕だめし(本番と同じ200問・2時間)</a>
                    </div>
                </div>
            )}

            {/* ── 進化 ── */}
            {view === 'evolve' && gain?.evo && MON[gain.evo.from] && MON[gain.evo.to] && <div data-evo><EvoScene key={gain.evo.to} {...evoOf(gain.evo.from, gain.evo.to)} lv={gain.lv} onDone={() => { setGain(g => g ? { ...g, evo: null } : g); setView('field'); }} /></div>}

            {/* ── 図鑑 ── */}
            {view === 'tour' && <Tour mute={mute} track={qc} onDone={endTour} onStep={setTourStep} />}
            {view === 'slot' && save && (() => {
                const land = fieldCur;
                // 超デラックスの台(2026-12-10 本人「スロットは新しいのにすべき」)。当たるたびに、この土地の子が1体仲間になる(まだの子から)
                const lp = poolOf(land);
                return (
                    <div data-slot-view style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#000', display: 'flex', justifyContent: 'center' }}>
                        <div style={{ width: '100%', maxWidth: 460, height: '100%', position: 'relative', overflow: 'hidden' }}>
                            {/* 台は 出す言葉の順が決まってから1回だけ組み立てる(2026-12-18 本人の画面: 台の画面とリールが真っ黒。順が届いた時に 組み立て中の台を作り直していた) */}
                            {!slotIds && <div data-slot-wait style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#E8D9A8', fontSize: 13, fontWeight: 800 }}><div style={{ textAlign: 'center' }}><div style={{ width: 34, height: 34, margin: '0 auto 12px', borderRadius: '50%', border: `3px solid ${GOLD}`, borderTopColor: 'transparent', animation: 'q-spin .8s linear infinite' }} />台を組み立て中<button onClick={() => leaveSlot()} style={{ display: 'block', margin: '18px auto 0', minHeight: 44, padding: '0 18px', borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', background: 'none', color: '#FFF6C8', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer' }}>← 野原へ</button></div></div>}
                            {slotIds && <DeluxeSlot key="book" app="quest-field" band={bookBand} pool={lp} mute={mute} onLoud={slotMode} ids={slotIds} onCard={slotCard} onPay={slotPay}
                                onHit={() => { const s0 = save; const fresh = lp.filter(k => !(s0.party || []).includes(k)); const id = (fresh.length ? fresh : lp)[Math.floor(Math.random() * (fresh.length ? fresh : lp).length)]; if (!id) return; slotJack(id); window.setTimeout(() => show(fresh.includes(id) ? `${MON[id]?.n}が仲間になった` : `${MON[id]?.n}にまた会えた ・ 相棒に経験`), 400); }}
                                bar={<TourBar title="単語帳" sub={(() => { const bk = readBook(), n = wl ? wl.filter(w => w.b === bookBand).length : 198, d = (bk.done[bookBand] || []).length, due = dueIds(bk).length; return `覚えた ${d} / ${n}語${due ? ` ・ 復習 ${due}語` : ''}`; })()} next="← 野原へ" onNext={() => leaveSlot()} skip="一覧・テスト" onSkip={() => leaveSlot(() => openBook(bookBand))} />} />}
                            {jack && <div data-own-sfx data-slot-jack style={{ position: 'absolute', inset: 0, zIndex: 900 }}>
                                <Flick mode="bonus" land={jack.land} foe={jack.foe} team={jack.team} kind="wild" bonus={0} sure={false} fresh strip={[jack.foe, ...jack.team].map(u => ({ id: u.id, img: u.img }))} bg={jack.land === 500 ? '/quest/bg700.webp' : LAND_BG[jack.land]} prize={`ことだま +${JACK_STONES.jack}`} words={jack.words} onWord={flickHit} sfx={sx} onDone={jackDone} />
                            </div>}
                        </div>
                    </div>
                );
            })()}
            {view === 'words' && save && (() => {
                let prog: { words?: Record<string, { ok?: string[]; miss?: number; seen?: number }>; deck?: string[] } = {};
                try { prog = JSON.parse(localStorage.getItem(PROG) || '{}') || {}; } catch { /* 読めなければ空 */ }
                const pw = prog.words || {};
                const known = (id: string) => save.ok.includes(id) || (pw[id]?.ok || []).length > 0;
                const deck = (prog.deck && prog.deck.length ? prog.deck : bag(save)).filter(id => !known(id));
                const trying = (id: string) => deck.includes(id) || save.miss.includes(id) || (pw[id]?.miss || 0) > 0;
                const st = (id: string) => known(id) ? 2 : trying(id) ? 1 : 0;
                const mark = ['まだ', '練習中', '覚えた'], col2 = ['rgba(255,246,200,.3)', GOLD, '#22C55E'];
                const all = wl || [];
                const byI = (id: string) => all.find(x => x.i === id);
                const total = all.filter(x => known(x.i)).length;
                const say = (id: string) => { try { if (audio.current) audio.current.pause(); const a = new Audio(`/duel/voice/${id}.mp3`); audio.current = a; a.play().catch(() => { /* 鳴らせなくても文字はある */ }); } catch { /* 同上 */ } };
                const Row = ({ x }: { x: NonNullable<typeof wl>[number] }) => {
                    const k = st(x.i), on = wOpen === x.i;
                    return (
                        <div data-word={x.i} style={{ borderBottom: '1px solid rgba(255,246,200,.1)' }}>
                            <button onClick={() => { setWOpen(on ? null : x.i); if (!on) say(x.i); }} style={{ display: 'flex', alignItems: 'baseline', gap: 10, width: '100%', padding: '9px 4px', background: 'none', border: 'none', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
                                <span style={{ flex: 'none', width: 8, height: 8, borderRadius: '50%', background: col2[k], alignSelf: 'center' }} />
                                <b style={{ fontFamily: 'Georgia, serif', fontSize: 16, minWidth: 112 }}>{x.w}</b>
                                <span style={{ flex: 1, fontSize: 13, color: k === 2 ? '#86EFAC' : '#E8D9A8' }}>{x.p && <span style={{ fontSize: 10, color: '#C9BB94', marginRight: 4 }}>{x.p}</span>}{x.j}</span>
                                <span style={{ flex: 'none', fontSize: 10, fontWeight: 800, color: col2[k] }}>{mark[k]}</span>
                            </button>
                            {on && <div style={{ padding: '0 6px 12px 22px', animation: 'q-in .25s both' }}>
                                <div style={{ fontFamily: 'Georgia, serif', fontSize: 14, lineHeight: 1.6, color: '#FFF6C8' }}>{x.l}</div>
                                <div style={{ fontSize: 12, lineHeight: 1.6, color: '#C9BB94', marginTop: 2 }}>{x.lj}</div>
                                <button className="q-ghost" onClick={() => say(x.i)} style={{ width: 'auto', marginTop: 8, padding: '4px 12px', fontSize: 11.5 }}>もう一度 聞く</button>
                            </div>}
                        </div>
                    );
                };
                const tab = all.filter(x => x.b === wTab);
                const tabKnown = tab.filter(x => known(x.i)).length;
                const order = [...tab].sort((a, b) => st(b.i) === 1 ? 1 : st(a.i) === 1 ? -1 : 0);
                return (
                    <div style={col}>
                        <div style={bg('/study-monster/map.webp', .82)} />
                        <div data-words-top style={{ position: 'sticky', top: 0, zIndex: 5, margin: '-18px -18px 12px', padding: 'max(10px, env(safe-area-inset-top)) 14px 10px', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(11,9,7,.94)', borderBottom: '1px solid rgba(246,200,95,.35)', backdropFilter: 'blur(4px)' }}>
                            <button data-words-back onClick={() => { setView('field'); window.scrollTo(0, 0); }} style={BACK}>← 野原へ</button>
                            <b style={{ flex: 1, fontFamily: serif, fontSize: 19, letterSpacing: 2 }}>ことば帳</b>
                            <span style={{ fontSize: 11.5, color: '#E8D9A8', textAlign: 'right', lineHeight: 1.3 }}>金の絵札<br /><b style={{ color: GOLD, fontSize: 14 }}>{total}</b> / {all.length || 990}</span>
                        </div>
                        {!wl && <p style={{ textAlign: 'center', fontSize: 13 }}>読み込み中…</p>}
                        {wl && <>
                            <div className="q-lbl" style={{ marginBottom: 4 }}>NOW ・ いま覚える {deck.length}語</div>
                            <p style={{ fontSize: 12, lineHeight: 1.7, color: '#C9BB94', margin: '0 0 6px' }}>対戦で使う手札(デッキ)。札を出すと英語で話す。「覚えた」語はデッキを抜け、空いた所に次の語が入る。</p>
                            <div style={{ padding: '2px 10px', borderRadius: 12, background: 'rgba(11,9,7,.86)', border: `1px solid ${GOLD}`, marginBottom: 18 }}>
                                {deck.map(id => byI(id)).filter(Boolean).map(x => <Row key={x!.i} x={x!} />)}
                                {!deck.length && <p style={{ fontSize: 13, padding: '10px 4px' }}>デッキの語は全部覚えた。対戦すると次の語が入る。</p>}
                            </div>
                            <div className="q-lbl" style={{ marginBottom: 6 }}>ALL 990 ・ 土地(点数帯)ごと</div>
                            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                                {BANDS.map(b => <button key={b} data-wtab={b} onClick={() => { setWTab(b); setWOpen(null); }} style={{ flex: 1, padding: '6px 0', borderRadius: 10, border: `1px solid ${b === wTab ? GOLD : 'rgba(255,246,200,.25)'}`, background: b === wTab ? 'rgba(246,200,95,.25)' : 'rgba(0,0,0,.5)', color: '#FFF6C8', fontFamily: 'inherit', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>{b}<span style={{ display: 'block', fontSize: 9.5, color: '#C9BB94', fontWeight: 600 }}>{LANDS[BANDS.indexOf(b)].name}</span></button>)}
                            </div>
                            <div style={{ fontSize: 12, color: '#E8D9A8', marginBottom: 6 }}>{wTab}点帯 ・ 覚えた {tabKnown} / {tab.length}語</div>
                            <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden', marginBottom: 8 }}><div style={{ width: `${tab.length ? (tabKnown / tab.length) * 100 : 0}%`, height: '100%', background: 'linear-gradient(90deg, #22C55E, #FFF6C8)' }} /></div>
                            {/* 絵札の綴り(2026-12-09 本人「カードの絵柄が全部あるんだよね？990枚」): 覚えた札は金の縁で色つき、見た札は色つき、まだの札は伏せる。押すと大きく */}
                            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                                {[['絵札', false], ['一覧', true]].map(([t, v]) => <button key={String(t)} data-wmode={String(t)} onClick={() => setWList(v as boolean)} style={{ flex: 1, padding: '5px 0', borderRadius: 99, border: `1px solid ${wList === v ? GOLD : 'rgba(255,246,200,.25)'}`, background: wList === v ? 'rgba(120,90,20,.7)' : 'rgba(11,9,7,.7)', color: '#FFF8E2', fontFamily: 'inherit', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{t as string}</button>)}
                            </div>
                            {wList ? <div style={{ padding: '2px 10px', borderRadius: 12, background: 'rgba(11,9,7,.86)', border: '1px solid rgba(255,246,200,.2)', marginBottom: 16 }}>
                                {order.map(x => <Row key={x.i} x={x} />)}
                            </div> : (() => {
                                const bk = readBook();
                                const seenIt = (id: string) => st(id) > 0 || bk.m[id] !== undefined;
                                return <div data-binder style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7, marginBottom: 16 }}>
                                    {tab.map((x, k) => {
                                        const got = st(x.i) === 2, seen = seenIt(x.i);
                                        return <button key={x.i} data-bcard={got ? 'got' : seen ? 'seen' : 'none'} onClick={() => { setWOpen(x.i); say(x.i); }} style={{ position: 'relative', padding: 0, borderRadius: 9, overflow: 'hidden', aspectRatio: '2 / 3', cursor: 'pointer', border: got ? `2px solid ${GOLD}` : seen ? '1px solid rgba(255,246,200,.35)' : '1px solid rgba(255,246,200,.12)', background: '#120E08', boxShadow: got ? `0 0 10px rgba(246,200,95,.45)` : 'none' }}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={`/duel/art-s/card-${x.i}.webp`} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: got ? 'none' : seen ? 'saturate(.55) brightness(.8)' : 'grayscale(1) brightness(.18) blur(1px)' }} />
                                            <span style={{ position: 'absolute', top: 3, left: 5, fontFamily: 'Georgia, serif', fontSize: 9, fontWeight: 900, color: got ? '#FFF6C8' : '#9C9072', textShadow: '0 1px 2px #000' }}>{String(k + 1).padStart(3, '0')}</span>
                                            {!seen && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia, serif', fontSize: 26, fontWeight: 900, color: 'rgba(255,246,200,.25)' }}>?</span>}
                                            <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '12px 3px 3px', background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.92))', fontFamily: 'Georgia, serif', fontSize: x.w.length > 12 ? 9.5 : 11.5, fontWeight: 900, color: got ? '#FFF8E2' : seen ? '#D9CCA6' : '#6F6650', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{seen ? x.w : '? ? ?'}</span>
                                        </button>;
                                    })}
                                </div>;
                            })()}
                        </>}
                        <button className="q-cta" onClick={() => { setView('field'); window.scrollTo(0, 0); }}>野原へ戻る</button>
                        {!wList && wOpen && byI(wOpen) && (() => { const x = byI(wOpen)!, got = st(x.i) === 2; return (
                            <div data-bcard-big onClick={() => setWOpen(null)} style={{ position: 'fixed', inset: 0, zIndex: 880, background: 'rgba(6,5,4,.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, animation: 'q-fade .2s both' }}>
                                <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 380, borderRadius: 18, padding: 6, background: got ? 'linear-gradient(145deg, #F8E3A1, #B8941E 45%, #7A5C12 70%, #E9C873)' : 'linear-gradient(145deg, #6F6650, #2A2013)', boxShadow: '0 18px 40px rgba(0,0,0,.7)', animation: 'q-in .3s both' }}>
                                    <div style={{ borderRadius: 13, overflow: 'hidden', background: '#F6EBCF' }}>
                                        <div style={{ position: 'relative', height: 'min(42vh, 320px)' }}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={`/duel/art/card-${x.i}.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block' }} />
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(10,7,3,.92) 100%)' }} />
                                            <button onClick={() => say(x.i)} style={{ position: 'absolute', left: 0, right: 0, bottom: 8, border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: x.w.length > 12 ? 30 : 38, color: '#FFFDF2', textShadow: '0 2px 12px #000' }}>{x.w}</button>
                                            <span style={{ position: 'absolute', top: 7, right: 9, padding: '2px 9px', borderRadius: 99, background: got ? GOLD : 'rgba(0,0,0,.6)', color: got ? '#2A1F08' : '#E8D9A8', fontSize: 10.5, fontWeight: 900 }}>{mark[st(x.i)]}</span>
                                        </div>
                                        <div style={{ padding: '11px 14px 14px', color: '#2A1F08', background: 'linear-gradient(180deg, #F8EFD6, #EEDFB6)' }}>
                                            <div style={{ textAlign: 'center', fontFamily: serif, fontSize: 20, fontWeight: 900, color: '#9A1B1B' }}>{x.p && <span style={{ fontSize: 11, color: '#7A6A45', marginRight: 6 }}>{x.p}</span>}{x.j}</div>
                                            {x.l && <div style={{ marginTop: 9, paddingTop: 8, borderTop: '1px dashed rgba(122,92,18,.45)', fontFamily: 'Georgia, serif', fontSize: 14, lineHeight: 1.5 }}>{x.l}</div>}
                                            {x.lj && <div style={{ marginTop: 3, fontSize: 12, lineHeight: 1.55, color: '#6B5B38' }}>{x.lj}</div>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ); })()}
                    </div>
                );
            })()}

            {view === 'dex' && save && (() => {
                const party = save.party || [];
                const gg = gachaGot();   // 祭壇(ガチャ)で出会った子。仲間ではないが図鑑には載る
                const met = (id: string) => !party.includes(id) && (gg[id] || 0) > 0;
                const koeOwn = KOE_DEX.filter(m => party.includes(m.id));   // 声の国の子は、会うまで図鑑に欄も出さない
                const dexN = D.mons.filter(m => party.includes(m.id) || met(m.id)).length + koeOwn.length;
                return (
                    <div style={col}>
                        <div style={bg('/study-monster/map.webp', .8)} />
                        {/* 上に もどる と数を貼りつけ、土地ごとに分ける(2026-12-11 151マスの一番下まで行かないと戻れなかった) */}
                        <div data-dex-top style={{ position: 'sticky', top: 0, zIndex: 5, margin: '-18px -18px 10px', padding: 'max(10px, env(safe-area-inset-top)) 14px 10px', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(11,9,7,.94)', borderBottom: '1px solid rgba(246,200,95,.35)', backdropFilter: 'blur(4px)' }}>
                            <button data-dex-back onClick={() => setView('field')} style={BACK}>← 野原へ</button>
                            <b style={{ flex: 1, fontFamily: serif, fontSize: 19, letterSpacing: 2 }}>図鑑 <span style={{ fontFamily: 'Arial Black, Arial, sans-serif', color: GOLD }}>{dexN}</span><span style={{ fontSize: 13, color: '#C9BB94' }}> / {D.mons.length + koeOwn.length}</span></b>
                            <button data-to-gacha onClick={() => { window.location.href = '/word-duel/gacha'; }} style={{ minHeight: 48, padding: '0 14px', borderRadius: 14, border: `1px solid ${GOLD}`, background: 'none', color: GOLD, fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>祠 ことだま {readGacha().stones}</button>
                        </div>
                        {dexN > party.length && <div style={{ fontSize: 11.5, color: '#C9BB94', textAlign: 'center', marginBottom: 8 }}>仲間 {party.length} ・ 祠で見つけた {dexN - party.length}</div>}
                        {[...(koeOwn.length ? [{ k: String(KOE_LAND), t: '声の国', ms: koeOwn as DM[] }] : []), ...LANDS.map(l => ({ k: String(l.b), t: l.name, ms: D.mons.filter(m => m.land === l.b) })), { k: 'etc', t: 'そのほか', ms: D.mons.filter(m => !LANDS.some(l => l.b === m.land)) }].filter(g => g.ms.length).map(g => {
                            const n = g.ms.filter(m => party.includes(m.id) || met(m.id)).length;
                            return (
                                <div key={g.k} data-dex-land={g.k} style={{ marginBottom: 16 }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '0 2px 6px' }}>
                                        <b style={{ fontFamily: serif, fontSize: 16, letterSpacing: 2 }}>{g.t}</b>
                                        <span style={{ fontSize: 12.5, fontWeight: 900, color: n === g.ms.length ? '#86EFAC' : GOLD }}>{n} / {g.ms.length}</span>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                                        {g.ms.map(m => {
                                            const mt = met(m.id), got = party.includes(m.id) || mt;
                                            const big = m.rarity === 'legend' || m.rarity === 'myth';
                                            return (
                                                <div key={m.id} data-dex={m.id} role="button" onClick={() => setDexPick(m.id)} style={{ cursor: 'pointer', borderRadius: 12, padding: '4px 2px 5px', textAlign: 'center', background: got ? 'rgba(120,90,20,.28)' : 'rgba(255,255,255,.04)', border: `1px solid ${got ? GOLD : big ? 'rgba(246,200,95,.5)' : 'rgba(255,246,200,.18)'}` }}>
                                                    <div style={{ fontSize: 9, color: got ? GOLD : '#6B6250', textAlign: 'left', paddingLeft: 4, display: 'flex', justifyContent: 'space-between', paddingRight: 4, fontFamily: 'Arial, sans-serif' }}><span>{String(m.no).padStart(3, '0')}</span>{got && <span style={{ color: shinyF(m.id) || mt ? GOLD : '#C9BB94' }}>{mt ? '祠' : shinyF(m.id) ? '色違い' : `Lv${lvOf(xpIn(save, m.id))}`}</span>}</div>
                                                    <img src={`/monster/s/${m.id}.webp`} alt="" loading="lazy" width={64} height={64} style={{ width: 64, height: 64, objectFit: 'contain', filter: got ? shinyF(m.id) : 'brightness(0) drop-shadow(0 0 2px rgba(255,246,200,.55))' }} />
                                                    <div style={{ fontSize: 10.5, fontWeight: 800, color: got ? '#FFF8E2' : 'rgba(255,246,200,.35)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{got ? m.name : '???'}</div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                        {dexPick && (() => { const m = MON[dexPick]?.m; if (!m) return null; const mt = met(m.id), got = party.includes(m.id) || mt, ch = charmOf(m.id), w = got ? wordOf(save.carve, m.id) : undefined, L = LANDS.find(x => x.b === m.land); return (
                            <div data-dex-card onClick={() => setDexPick(null)} style={{ position: 'fixed', inset: 0, zIndex: 95, background: 'rgba(6,5,2,.82)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, animation: 'q-fade .2s both' }}>
                                <div onClick={e => e.stopPropagation()} style={{ width: 'min(380px, 100%)', borderRadius: 18, padding: '16px 18px 18px', textAlign: 'center', background: `radial-gradient(circle at 50% 22%, ${D.types[m.type].color}44, #120E07 70%)`, border: `2px solid ${got ? D.types[m.type].color : 'rgba(255,246,200,.25)'}`, boxShadow: '0 18px 50px rgba(0,0,0,.7)', animation: 'q-in .25s both' }}>
                                    <div style={{ fontSize: 11, color: '#C9BB94', display: 'flex', justifyContent: 'space-between' }}><span>No.{String(m.no).padStart(3, '0')}</span><span style={{ color: D.types[m.type].color, fontWeight: 900 }}>{D.types[m.type].ja}</span></div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={monImg(m.id)} alt="" style={{ width: 'min(200px, 50vw)', height: 'min(200px, 50vw)', objectFit: 'contain', filter: got ? shinyF(m.id) : 'brightness(0) opacity(.5)' }} />
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>{got ? m.name : '？？？'}</div>
                                    {ch && <div style={{ marginTop: 4, fontSize: 13, fontWeight: 900, color: got ? D.types[m.type].color : '#8F8468' }}>{got ? ch.trait : '性格は まだ分からない'}</div>}
                                    {got && ch && <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.7, color: '#FFF6C8' }}>{ch.dex}</p>}
                                    {got && ch && <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8' }}>{ch.quirk}</p>}
                                    {!got && <p style={{ margin: '8px 0 0', fontSize: 12.5, color: '#C9BB94' }}>{L ? `${L.name}のどこかにいる` : 'どこかにいる'}</p>}
                                    {mt && <p style={{ margin: '8px 0 0', fontSize: 12.5, color: GOLD, fontWeight: 800 }}>祠で見つけた。{['legend', 'myth', 'partner'].includes(m.rarity) ? `${L ? `${L.name}の野原で` : '野原で'}仲間にできる` : `${L ? `${L.name}の野原で` : '野原で'}この一族が出やすい。仲間にすると Lv +${altarStars(m.id)}`}</p>}
                                    <button onClick={() => setDexPick(null)} style={{ marginTop: 14, minHeight: 44, minWidth: 120, border: '1px solid rgba(255,246,200,.35)', borderRadius: 12, background: 'rgba(255,255,255,.05)', color: '#E8D9A8', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>とじる</button>
                                </div>
                            </div>); })()}
                    </div>
                );
            })()}

            {view === 'catch' && caught && MON[caught.key] && (() => {
                // 仲間にする(2026-12-09 本人「捕まえる演出がくそしょぼい」「封じるとか意味わからない」)
                // 白紙団は言葉を抜く。主人公は白い札にその子の言葉を刻んで、名前を呼び戻す。刻まれた言葉は自分の札になる
                const M = MON[caught.key], cw = cWord.current, col2 = M.c || GOLD;
                return (
                /* 低い画面(X の中など)では 「仲間になった」の下の 進むボタンが 画面の外に出ていた。全部が1画面に入るように縮める */
                <Fit h={620}>
                <div data-fit-grow style={{ position: 'absolute', inset: 0, overflowY: 'auto', overflowX: 'hidden' }}>
                <div data-catch style={{ ...col, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100%', textAlign: 'center', overflow: 'hidden' }}>
                    {/* 戦った場所のまま 灯りだけが落ちる(前は 地図の絵へ飛んで 場面が切れていた) */}
                    <div style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', backgroundImage: `url(${arenaBg(fieldCur)})`, backgroundSize: 'cover', backgroundPosition: '50% 38%', filter: caught.key === NAKANUGA || caught.key === RAIGOKU ? 'brightness(.42) saturate(.7) hue-rotate(18deg)' : undefined }} />
                    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 32%, ${col2}2E, rgba(8,7,4,.5) 40%, rgba(5,4,2,.93) 84%)`, animation: 'q-fade 1s ease-out both' }} />
                    <LandFx land={fieldCur} place={area} />
                    {cst !== 'done' && (
                        <div style={{ position: 'absolute', top: '9%', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
                            {/* その子の言葉: 抜かれかけて、宙に浮いている */}
                            {cw && <div data-cword style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(34px, 8vw)', letterSpacing: 2, color: '#FFF6C8', textShadow: `0 0 18px ${col2}, 0 0 36px ${GOLD}, 0 2px 0 #000`, animation: cst === 'seal' ? 'q-cword-in .9s ease-in forwards' : 'q-cword 2.6s ease-in-out infinite' }}>{cw.w}</div>}
                            <div style={{ position: 'relative', marginTop: 8, animation: cst === 'aim' || cst === 'fly' ? 'q-sway 2.4s ease-in-out infinite' : undefined }}>
                                <div aria-hidden style={{ position: 'absolute', inset: '-18%', borderRadius: '50%', background: `radial-gradient(circle, ${col2}88, ${col2}22 45%, transparent 70%)`, animation: 'q-halo 1.8s ease-in-out infinite' }} />
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img ref={cMon} src={monImg(caught.key)} alt="" width={220} height={220} style={{ position: 'relative', width: 'min(220px, 30vh)', height: 'min(220px, 30vh)', objectFit: 'contain', filter: `${shinyF(caught.key) ? SHINY + ' ' : ''}${cst === 'aim' || cst === 'fly' ? 'saturate(.55) brightness(.9) ' : ''}drop-shadow(0 10px 18px rgba(0,0,0,.75))`, animation: cst === 'seal' ? 'q-sealin .9s .5s forwards' : 'q-float 2s ease-in-out infinite' }} />
                            </div>
                            <div style={{ marginTop: 6, fontSize: 13, fontWeight: 800, color: '#E8D9A8', textShadow: '0 1px 4px #000' }}>仲間になる</div>
                        </div>
                    )}
                    {/* 白い札: 投げて当たると、言葉が刻まれていく */}
                    {cst !== 'done' && (
                        <div style={{ position: 'absolute', bottom: '13%', left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
                            <div ref={cCard} data-blank className={`q-blank${cst === 'seal' ? ' sealed' : ''}`}>
                                {cst === 'seal' && cw ? <span data-engrave style={{ fontSize: cw.w.length > 9 ? 11 : 14, letterSpacing: 1, color: '#6B4E0E', animation: 'q-engrave 1.2s .3s steps(12) both', whiteSpace: 'nowrap', overflow: 'hidden', display: 'block', maxWidth: '100%' }}>{cw.w}</span> : null}
                            </div>
                        </div>
                    )}
                    {/* 隊の子を引っぱって弾く → 絵が3つ回る。終わったら下の「言葉を札に刻んでいる」へ */}
                    {/* 捕まえるときの はじく場面は外した(12/10 本人「モンスト演出は正直いらない」「外して」)。勝てば そのまま仲間になる */}
                    {cst === 'done' && (
                        <div style={{ animation: 'q-in .5s both', position: 'relative' }}>
                            <div style={{ width: 'min(210px, 52vw)', aspectRatio: '1100 / 1536', background: `url(/duel/quest/blank.webp) center / 100% 100% no-repeat, radial-gradient(circle at 50% 40%, ${col2}55, transparent 60%)`, filter: `drop-shadow(0 0 26px ${col2}) drop-shadow(0 0 40px ${GOLD}88)`, position: 'relative', animation: 'q-flipin 1s cubic-bezier(.2,1.2,.4,1) both', padding: '15% 13% 12%', boxSizing: 'border-box', color: '#3A2A08', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 10.5, fontWeight: 900, color: '#8A6A1C' }}><span>{M.el}</span><span>Lv {save ? lvOf(xpIn(save, caught.key)) : 1}</span></div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={monImg(caught.key)} alt="" style={{ width: '88%', aspectRatio: '1', objectFit: 'contain', filter: `${shinyF(caught.key) || ''} drop-shadow(0 4px 6px rgba(0,0,0,.35))` }} />
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: 2, color: '#3A2A08' }}>{M.n}</div>
                                {cw && <div data-card-word style={{ marginTop: 4, paddingTop: 5, borderTop: '1px solid rgba(138,106,28,.45)', width: '100%' }}>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: cw.w.length > 12 ? 15 : 19, color: '#6B4A08' }}>{cw.w}</div>
                                    <div style={{ fontSize: 11.5, color: '#5A4520', marginTop: 1 }}>{cw.j}</div>
                                </div>}
                            </div>
                            <div className="q-lbl" style={{ marginTop: 16 }}>{shinyF(caught.key) ? 'SHINY ・ ' : ''}NEW PARTNER</div>
                            <p style={{ fontFamily: serif, fontWeight: 900, fontSize: `min(26px, ${(84 / (M.n.length + 8.5)).toFixed(1)}vw)`, letterSpacing: 2, whiteSpace: 'nowrap', margin: '6px 0 4px' }}>{M.n}が 仲間になった</p>
                            {altarStars(caught.key) > 0 && <p data-altar-bonus style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 900, color: GOLD, textShadow: '0 0 10px rgba(246,200,95,.6)' }}>{'★'.repeat(altarStars(caught.key))} 祠の前で Lv +{altarStars(caught.key)}</p>}
                            {charmOf(caught.key) && <p data-catch-dex style={{ maxWidth: 340, margin: '0 auto 8px', fontSize: 13.5, lineHeight: 1.65, color: '#FFF6C8' }}><b style={{ color: M.c, marginRight: 6 }}>{charmOf(caught.key)!.trait}</b>{charmOf(caught.key)!.dex}</p>}
                            <p style={{ fontSize: 13.5, color: '#E8D9A8', margin: '0 0 18px' }}>{cbonus > 0 ? `当たり 経験 +${cbonus}${gain ? ' ・ ' : ''}` : ''}{gain ? `相棒 経験 +${gain.xp}${gain.daily ? '(今日の最初 3倍)' : ''}${gain.lv > gain.lv0 ? ` ・ Lv ${gain.lv} に上がった` : ''}` : ''}</p>
                            <button className="q-cta" onClick={() => { const nx = gain?.evo ? 'view:evolve' : 'view:field'; const ks = KOE_STORY.find(s => s.id === caught.key); if (ks) { setKoe({ act: ks.act === 'open' ? 'after' : `${ks.act}After`, then: nx }); return; } const rr = M?.m.rarity; if (rr === 'legend' && !seenIt('legend_caught')) scene('legend_caught', nx); else if (rr === 'myth') scene('myth', nx); else goNext(nx); }}>{gain?.evo ? '……相棒のようすが' : caught.key === NAKANUGA ? 'そのころ、海の向こうで' : caught.key === RAIGOKU ? '夜が、明ける前に' : caught.key === OTONUKI ? 'そのころ、女王は' : caught.key === CHIKUONJI ? 'イサリが、口をひらいた' : caught.key === GARANDON ? 'ヒタキが、口をひらいた' : caught.key === HINOKAGE ? 'ラジオが、ひとりでに ついた' : caught.key === KOORINOSUKE ? '女王が、顔を上げた' : '野原へ戻る'}</button>
                            {!KOE_STORY.some(s => s.id === caught.key) && <button className="q-ghost" data-share onClick={() => { qc('q_share'); const text = `${M.n}が仲間になった。TOEICの単語で戦うRPG`; const url = 'https://www.toniolab.com/word-duel/quest'; const nav = navigator as Navigator & { share?: (d: { text: string; url: string }) => Promise<void> }; if (nav.share) nav.share({ text, url }).catch(() => { /* 閉じただけ */ }); else window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener'); }} style={{ marginTop: 10 }}>この札を見せる(X など)</button>}
                        </div>
                    )}
                </div>
                </div>
                </Fit>
                );
            })()}

            {wlvUp && save && <div data-wlv-up><WordLvScene from={wlvUp.from} to={wlvUp.to} all={wlvUp.all} title={wlvTitle(wlvUp.to)} sample={[...new Set([...Object.keys(loadStars()).filter(i => !(save.ok || []).includes(i)), ...(save.ok || [])])].map(id => wl?.find(x => x.i === id)?.w || '').filter(Boolean)} onDone={() => { persist({ ...save, wlv: wlvUp.to }); setWlvUp(null); }} /></div>}

            {badgeGot && (() => { const L = badgeGot.land, li = BANDS.indexOf(L), nx = LANDS[li + 1], have = save?.badges || []; return (
                <div data-badge-get><BadgeScene key={L} badge={{ name: BADGE_NAME[L], img: `/duel/quest/badge-${L}.webp` }} all={LANDS.map(x => ({ img: `/duel/quest/badge-${x.b}.webp`, got: have.includes(x.b) }))} landName={LANDS[li]?.name || ''}
                    nextLand={nx ? { name: nx.name, bg: LAND_BG[nx.b], shadow: legendOf(nx.b) ? monImg(legendOf(nx.b)!) : undefined } : null} onDone={badgeClose} /></div>); })()}

            {/* ── 出発点の土地 ── */}
            {box && (
                <div data-boxopen onClick={() => { const e = box.evo; setBox(null); if (e) setView('evolve'); }} style={{ position: 'fixed', inset: 0, zIndex: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(5,4,3,.72)' }}>
                    <div style={{ width: '100%', maxWidth: 340, padding: '20px 18px 18px', borderRadius: 18, background: 'linear-gradient(180deg, #2A1F0E, #14100A)', border: `2px solid ${GOLD}`, boxShadow: '0 20px 60px rgba(0,0,0,.7)', textAlign: 'center', animation: 'q-in .35s both' }}>
                        <img src="/quest/box-open.webp" alt="" style={{ display: 'block', width: 132, height: 'auto', margin: '-62px auto 0', filter: 'drop-shadow(0 0 26px rgba(246,200,95,.75)) drop-shadow(0 10px 14px rgba(0,0,0,.6))', animation: 'q-encmon .6s cubic-bezier(.2,1.4,.4,1) both' }} />
                        <div className="q-lbl">WORD BOX {box.n} / 3</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 2, margin: '4px 0 12px' }}>ことばの箱を開けた</div>
                        {box.w ? <>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 34, color: GOLD, lineHeight: 1.15 }}>{box.w}</div>
                            <div style={{ fontSize: 17, fontWeight: 900, marginTop: 4 }}>{box.j}</div>
                            {box.l && <p style={{ fontSize: 13.5, lineHeight: 1.6, color: '#FFF8E2', margin: '12px 0 2px', fontFamily: 'Georgia, serif' }}>{box.l}</p>}
                            {box.lj && <p style={{ fontSize: 12, lineHeight: 1.6, color: '#C9BB94', margin: 0 }}>{box.lj}</p>}
                        </> : <p style={{ fontSize: 13.5, color: '#E8D9A8' }}>古い札が1枚、入っていた。</p>}
                        <div style={{ margin: '14px 0 12px', fontSize: 13, fontWeight: 900, color: '#86EFAC' }}>相棒の経験 +{box.xp}</div>
                        <button className="q-cta">しまう</button>
                    </div>
                </div>
            )}
            {view === 'result' && save && (() => {
                // 判定のあとに1回だけ。中身は 点数・土地・相棒・野原へ の3つ(2026-12-11 本人「個々の画面が全然だめ」)
                const wi = BANDS.indexOf(save.start);
                const si = save.full ? 0 : wi;
                const land = LANDS[si] || LANDS[0];
                const lk = (save.party || [])[0] || LEADS[save.el];
                return (
                    <div data-start style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0B0907' }}>
                        <div style={{ position: 'absolute', inset: 0, background: `url(${LAND_BG[land.b] || '/study-monster/map.webp'}) center 70% / cover` }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,9,7,.4), rgba(11,9,7,.15) 40%, rgba(11,9,7,.85))' }} />
                        <div style={{ position: 'relative', height: '100%', maxWidth: 460, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'max(56px, env(safe-area-inset-top)) 24px max(40px, env(safe-area-inset-bottom))', boxSizing: 'border-box', textAlign: 'center' }}>
                            <div style={{ animation: 'q-in .5s both' }}>
                                <div className="q-lbl">YOUR START</div>
                                <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 76, lineHeight: 1, color: GOLD, textShadow: '0 4px 18px rgba(0,0,0,.6)' }}>{save.start}</div>
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 6, textShadow: '0 2px 10px #000' }}>{land.name}</div>
                                {save.full && wi > 0 && <div style={{ fontSize: 12.5, color: '#E8D9A8', marginTop: 6, textShadow: '0 1px 4px #000' }}>物語は第1章から。単語だけ {save.start}点帯</div>}
                            </div>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', animation: 'q-in .5s .2s both' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={monImg(lk)} alt="" style={{ width: 190, height: 190, objectFit: 'contain', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.6))' }} />
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 3, marginTop: 4, textShadow: '0 2px 8px #000' }}>{MON[lk]?.n} と行く</div>
                            </div>
                            <button className="q-cta" data-go-field onClick={() => setView('field')} style={{ width: '100%', animation: 'q-in .5s .4s both' }}>野原へ出る</button>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
