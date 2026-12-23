'use client';
/* eslint-disable @next/next/no-img-element -- 図鑑151体と画面写真。絵はもう webp に縮めてある */

/**
 * WORD MONSTERS 公式サイトの画面。データは page.tsx が旅と同じ台帳から渡す。
 * WORD DUEL の公式(/word-duel/official)が「夜の印刷の街」なので、こちらは「昼の島」。明るい空と紙、金と翡翠。
 * 動かすのは transform と opacity だけ(スマホが熱くなった件の決まり)。
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { MONSTER_GAME as G } from '@/lib/monster-game';

export type Mon = { no: number; id: string; name: string; type: string; land: number; rarity: string; read: string; line: number; stage: number; art: string };
export type Gym = { band: number; land: string; bg: string; img: string; name: string; role: string; line: string };
type Types = Record<string, { ja: string; color: string }>;

const NAV: [string, string][] = [['story', '物語'], ['partner', '相棒'], ['island', '島'], ['play', '遊びかた'], ['dex', '図鑑'], ['spec', '奥付']];
const RARITY: Record<string, string> = { partner: '相棒', common: 'ふつう', uncommon: 'ちょっと珍しい', rare: '珍しい', legend: '伝説', myth: '幻' };
const STARTERS = [
    { type: 'fire', ids: ['m001', 'm002', 'm003'], word: '炎の子', note: '竜脈の型。力をためて焼きつくす。' },
    { type: 'water', ids: ['m004', 'm005', 'm006'], word: '水の子', note: '軍勢の型。札を並べて押し切る。' },
    { type: 'grass', ids: ['m007', 'm008', 'm009'], word: '草の子', note: '城壁の型。守り抜いて勝つ。' },
];
const STEPS: [string, string, string, string][] = [
    ['01', '相棒をえらぶ', '十五になった日、島の札守ホサクから一体だけ受けとる。炎・水・草。取り戻した言葉が、この子の技になる。', '/word-monsters/shots/choose.webp'],
    ['02', '最初の1戦で、出発点が決まる', '野生との1戦が、そのままレベル判定。分からなかった言葉の帯から、旅がはじまる。500点の森か、900点の王城か。', '/word-monsters/shots/judge.webp'],
    ['03', '名前を当てて、つかまえる', '草むらで飛び出す野生は、英語の意味を当てると弱る。白い札を投げて、名前で封じる。知っている言葉の数だけ、仲間が増える。', '/word-monsters/shots/wild.webp'],
    ['04', 'ジムで勝って、バッジを5つ', '5つの土地に、5人のジムリーダー。勝つと次の土地への道が開く。バッジが5つそろえば、王城の大試験。', '/word-monsters/shots/map.webp'],
];
const SPEC: [string, string][] = [
    ['題', `${G.name}　言の葉島と151の名前`],
    ['種類', 'TOEIC L&R の単語RPG'],
    ['言葉', 'TOEIC 頻出990語。500点の帯から900点の帯まで、5つの土地に分けて'],
    ['モンスター', '151体。相棒9・ふつう44・ちょっと珍しい79・珍しい14・伝説4・幻1'],
    ['お代', '無料。広告なし。登録なし'],
    ['遊べる所', 'スマホとPCのブラウザ。インストールなし'],
    ['記録', '端末の中にだけ残る。名前もメールも聞かない'],
    ['姉妹作', 'WORD DUEL(英単語カード対戦)。覚えた言葉の記録は共通'],
    ['制作', 'TONIO LAB'],
];

const CSS = `
.wm { --sky: #E7F3F6; --paper: #FBF6EA; --paper2: #F3EAD3; --ink: #17262A; --body: #3D4B4E; --sub: #6B7678; --gold: #C9971C; --gold-hi: #F6C85F; --jade: #0F8A6A; --line: rgba(23,38,42,.12);
  --serif: "Shippori Mincho", "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", Georgia, serif; --sans: "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif;
  position: fixed; inset: 0; z-index: 99990; overflow-y: auto; overflow-x: hidden; background: var(--paper); color: var(--ink); font-family: var(--sans); line-height: 1.9; -webkit-font-smoothing: antialiased; }
.wm * { box-sizing: border-box; }
.wm img { display: block; max-width: 100%; }
.wm a { color: inherit; }
.wm button { font-family: inherit; }
.wm h1, .wm h2, .wm h3, .wm p { margin: 0; }
.wm h2, .wm h3 { font-family: var(--serif); font-weight: 800; line-height: 1.45; text-wrap: balance; word-break: auto-phrase; }
.wm p { text-wrap: pretty; word-break: auto-phrase; }
.wm :focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
.wm-wrap { max-width: 1120px; margin: 0 auto; padding: 0 22px; }
.wm-sec { position: relative; padding: 6.4em 0 6.8em; }
.wm-in { opacity: 0; transform: translateY(28px); transition: opacity .9s ease, transform .9s cubic-bezier(.2,.8,.2,1); }
.wm-in.on { opacity: 1; transform: none; }

.wm-nav { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; gap: 18px; padding: 10px 18px; background: rgba(251,246,234,.9); border-bottom: 1px solid var(--line); backdrop-filter: blur(10px); }
.wm-logo { font-family: Georgia, "Times New Roman", serif; font-weight: 900; font-size: 1.08em; letter-spacing: .14em; color: var(--ink); background: none; border: 0; cursor: pointer; padding: 0; white-space: nowrap; }
.wm-logo b { color: var(--jade); }
.wm-nav-list { flex: 1; display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; }
.wm-nav-list::-webkit-scrollbar { display: none; }
.wm-nav-list button { flex-shrink: 0; background: none; border: 0; color: var(--sub); font-size: .86em; letter-spacing: .14em; padding: 8px 11px; cursor: pointer; position: relative; white-space: nowrap; }
.wm-nav-list button.on, .wm-nav-list button:hover { color: var(--ink); }
.wm-nav-list button::after { content: ''; position: absolute; left: 11px; right: 11px; bottom: 3px; height: 2px; background: var(--jade); transform: scaleX(0); transform-origin: 0 50%; transition: transform .3s ease; }
.wm-nav-list button.on::after { transform: scaleX(1); }

.wm-cta { display: inline-block; text-decoration: none; cursor: pointer; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #C9971C); color: #2A1F08 !important; font-weight: 900; letter-spacing: .14em; border-radius: 14px; padding: .78em 2em; box-shadow: 0 10px 26px rgba(201,151,28,.35), inset 0 1px 0 rgba(255,255,255,.6); transition: transform .15s ease; white-space: nowrap; }
.wm-cta:hover { transform: translateY(-2px); }
.wm-cta-sm { font-size: .86em; padding: .55em 1.3em; border-radius: 999px; border-width: 1px; box-shadow: none; }
.wm-cta-lg { font-size: 1.22em; padding: .82em 2.6em; }
.wm-ghost { display: inline-block; text-decoration: none; border: 1px solid var(--line); background: #fff; color: var(--ink); font-weight: 700; font-size: .9em; letter-spacing: .1em; border-radius: 12px; padding: .7em 1.3em; }

/* 表紙 */
.wm-hero { position: relative; min-height: calc(100svh - 52px); overflow: hidden; display: flex; align-items: center; }
.wm-hero-bg { position: absolute; inset: -4% -2% -2%; background: url(/word-monsters/hero.webp) 50% 30% / cover no-repeat; animation: wm-ken 28s ease-in-out infinite alternate; }
.wm-hero-shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(10,28,34,.7) 0%, rgba(10,28,34,.35) 42%, rgba(10,28,34,0) 70%), linear-gradient(180deg, rgba(10,28,34,.35) 0%, rgba(10,28,34,0) 30%, rgba(251,246,234,0) 80%, var(--paper) 100%); }
.wm-hero-in { position: relative; z-index: 3; width: 100%; max-width: 1180px; margin: 0 auto; padding: 4em 26px 7em; color: #fff; }
.wm-kicker { font-size: .78em; letter-spacing: .46em; font-weight: 800; color: #FFF1B8; text-shadow: 0 1px 6px rgba(0,0,0,.7); animation: wm-rise 1s ease .1s both; }
.wm-title { font-family: Georgia, "Times New Roman", serif; font-weight: 900; font-size: clamp(3em, 10.5vw, 8em); line-height: .92; letter-spacing: .01em; margin-top: .14em !important; color: #F6C85F;
  text-shadow: 0 4px 0 #3A2A08, 0 0 2px #3A2A08, 3px 3px 0 #3A2A08, -2px -2px 0 #3A2A08, 2px -2px 0 #3A2A08, -2px 2px 0 #3A2A08, 0 14px 40px rgba(0,0,0,.55); animation: wm-rise 1.2s cubic-bezier(.2,.8,.2,1) .2s both; }
.wm-title span { display: block; }
.wm-title span + span { color: #FFFFFF; font-size: .74em; letter-spacing: .06em; }
.wm-sub { font-family: var(--serif); font-weight: 800; font-size: clamp(1.15em, 2.8vw, 1.75em); letter-spacing: .28em; margin-top: .7em !important; text-shadow: 0 2px 10px rgba(0,0,0,.7); animation: wm-rise 1s ease .7s both; }
.wm-lead { margin-top: 1.1em !important; font-size: clamp(1em, 1.7vw, 1.16em); line-height: 2; max-width: 30em; text-shadow: 0 1px 8px rgba(0,0,0,.8); animation: wm-rise 1s ease .9s both; }
.wm-hero-cta { margin-top: 2em; display: flex; flex-wrap: wrap; align-items: center; gap: 16px; animation: wm-rise 1s ease 1.1s both; }
.wm-hero-note { font-size: .82em; letter-spacing: .14em; color: rgba(255,255,255,.85); text-shadow: 0 1px 6px #000; }
.wm-float { position: absolute; z-index: 2; pointer-events: none; filter: drop-shadow(0 24px 30px rgba(10,28,34,.45)); }
.wm-float img { width: 100%; animation: wm-bob 6s ease-in-out infinite; }
.wm-f1 { right: 2%; top: 8%; width: min(34vw, 420px); animation: wm-rise 1.4s ease .5s both; }
.wm-f2 { right: 22%; bottom: 6%; width: min(17vw, 210px); animation: wm-rise 1.4s ease .8s both; }
.wm-f2 img { animation-delay: -2s; }
.wm-f3 { right: 3%; bottom: 4%; width: min(15vw, 190px); animation: wm-rise 1.4s ease 1s both; }
.wm-f3 img { animation-delay: -4s; }
.wm-band { position: absolute; z-index: 4; left: -4%; right: -4%; bottom: 38px; transform: rotate(-2.2deg); background: var(--jade); color: #fff; font-weight: 900; letter-spacing: .3em; font-size: .82em; padding: 9px 0; white-space: nowrap; overflow: hidden; box-shadow: 0 6px 18px rgba(15,138,106,.35); }
.wm-band div { display: inline-block; animation: wm-tick 40s linear infinite; }

/* 段の見出し */
.wm-label { display: flex; align-items: center; gap: 14px; font-size: .78em; letter-spacing: .34em; color: var(--jade); font-weight: 800; }
.wm-label::before { content: ''; width: 40px; height: 2px; background: var(--jade); }
.wm-h2 { font-size: clamp(1.7em, 4.4vw, 2.9em); margin-top: .4em !important; }
.wm-p { color: var(--body); font-size: 1.02em; max-width: 640px; margin-top: 1em !important; }
.wm-center { text-align: center; }
.wm-center .wm-label { justify-content: center; }
.wm-center .wm-label::after { content: ''; width: 40px; height: 2px; background: var(--jade); }
.wm-center .wm-p { margin-left: auto; margin-right: auto; }

/* 物語 */
.wm-story { background: linear-gradient(180deg, var(--paper) 0%, var(--sky) 100%); }
.wm-story-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr); gap: 56px; align-items: center; }
.wm-big { font-family: var(--serif); font-weight: 800; font-size: clamp(1.6em, 3.6vw, 2.5em); line-height: 1.7; letter-spacing: .04em; }
.wm-big em { font-style: normal; background: linear-gradient(transparent 62%, rgba(246,200,95,.55) 62%); }
.wm-lines { margin-top: 1.6em; display: grid; gap: .5em; color: var(--body); font-family: var(--serif); font-size: 1.08em; }
.wm-elder { position: relative; display: grid; grid-template-columns: 150px 1fr; gap: 18px; align-items: end; background: #fff; border: 1px solid var(--line); border-radius: 22px; padding: 22px 22px 0; box-shadow: 0 24px 50px rgba(23,38,42,.1); overflow: hidden; }
.wm-elder img { width: 150px; height: 300px; object-fit: cover; object-position: 50% 0; }
.wm-elder q { display: block; quotes: none; font-family: var(--serif); font-weight: 800; font-size: 1.16em; line-height: 1.85; padding-bottom: 22px; }
.wm-elder small { display: block; margin-top: .8em; font-family: var(--sans); font-weight: 700; font-size: .72em; letter-spacing: .2em; color: var(--sub); }
.wm-stamp { position: absolute; top: 14px; right: 14px; width: 82px; height: 82px; border-radius: 50%; border: 2px solid var(--gold); color: var(--gold); display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 900; font-size: .7em; line-height: 1.35; letter-spacing: .08em; transform: rotate(12deg); }

/* 相棒 */
.wm-partners { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; margin-top: 3em; }
.wm-pc { position: relative; border-radius: 24px; overflow: hidden; background: #fff; border: 1px solid var(--line); box-shadow: 0 18px 40px rgba(23,38,42,.08); transition: transform .3s ease; }
.wm-pc:hover { transform: translateY(-6px); }
.wm-pc-top { position: relative; height: 290px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.wm-pc-top::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 60%, var(--c) 0%, transparent 68%); opacity: .28; }
.wm-pc-top img { position: relative; height: 82%; width: auto; object-fit: contain; filter: drop-shadow(0 18px 20px rgba(0,0,0,.25)); transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.wm-pc:hover .wm-pc-top img { transform: scale(1.06) translateY(-4px); }
.wm-pc-type { position: absolute; top: 16px; left: 16px; z-index: 2; font-weight: 900; font-size: .74em; letter-spacing: .2em; color: #fff; background: var(--c); border-radius: 999px; padding: 4px 12px; }
.wm-pc-body { padding: 4px 22px 22px; }
.wm-pc-name { font-family: var(--serif); font-weight: 900; font-size: 1.6em; }
.wm-pc-read { color: var(--sub); font-size: .86em; }
.wm-evo { display: flex; align-items: center; gap: 6px; margin-top: 14px; padding-top: 14px; border-top: 1px dashed var(--line); }
.wm-evo div { flex: 1; text-align: center; font-size: .72em; color: var(--sub); }
.wm-evo img { height: 58px; width: 100%; object-fit: contain; margin: 0 auto 2px; }
.wm-evo i { font-style: normal; color: var(--gold); font-weight: 900; }

/* 島 */
.wm-island { background: var(--sky); }
.wm-gyms { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; margin-top: 3em; }
.wm-gym { position: relative; height: 470px; border-radius: 20px; overflow: hidden; background: #000 var(--bg) center / cover; box-shadow: 0 20px 40px rgba(23,38,42,.18); color: #fff; transition: transform .35s cubic-bezier(.2,.8,.2,1); }
.wm-gym:hover { transform: translateY(-8px); }
.wm-gym::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,28,34,.2) 0%, rgba(10,28,34,0) 30%, rgba(10,28,34,.86) 74%); z-index: 1; }
.wm-gym img { position: absolute; z-index: 1; left: 50%; bottom: 96px; height: 76%; width: auto; max-width: none; transform: translateX(-50%); filter: drop-shadow(0 10px 16px rgba(0,0,0,.5)); transition: transform .5s ease; }
.wm-gym:hover img { transform: translateX(-50%) scale(1.04); }
.wm-gym-band { position: absolute; z-index: 2; top: 14px; left: 14px; font-family: Georgia, serif; font-weight: 900; font-size: 1.9em; line-height: 1; color: #F6C85F; text-shadow: 0 2px 0 #3A2A08, 0 0 14px rgba(0,0,0,.6); }
.wm-gym-band small { display: block; font-family: var(--sans); font-size: .36em; letter-spacing: .2em; color: #fff; margin-top: 4px; }
.wm-gym-txt { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 14px 16px 16px; }
.wm-gym-txt b { display: block; font-family: var(--serif); font-size: 1.2em; }
.wm-gym-txt span { display: block; font-size: .74em; line-height: 1.6; opacity: .86; }
.wm-gym-txt q { display: block; quotes: none; margin-top: 6px; font-size: .78em; line-height: 1.6; color: #FFF1B8; }
.wm-road { display: flex; justify-content: space-between; align-items: center; margin-top: 22px; font-size: .8em; letter-spacing: .14em; color: var(--sub); }
.wm-road::before, .wm-road::after { content: ''; flex: 1; height: 0; border-top: 2px dashed rgba(15,138,106,.45); margin: 0 14px; }
.wm-road::before { order: 1; }
.wm-road span:last-child { order: 2; }

/* 遊びかた */
.wm-steps { display: grid; gap: 40px; margin-top: 3.2em; }
.wm-step { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 46px; align-items: center; }
.wm-step:nth-child(even) .wm-step-pic { order: 2; }
.wm-step-pic { position: relative; display: flex; justify-content: center; align-items: center; padding: 34px 0; border-radius: 26px; background: radial-gradient(circle at 50% 40%, #FFFFFF 0%, var(--sky) 70%); }
.wm-step-pic::before { content: ''; position: absolute; inset: 14% 18%; border-radius: 50%; background: rgba(15,138,106,.14); transform: rotate(-8deg); }
.wm-step-pic img { position: relative; width: min(64%, 290px); aspect-ratio: 390 / 844; object-fit: cover; object-position: 50% 0; border-radius: 30px; border: 7px solid #17262A; box-shadow: 0 30px 50px rgba(23,38,42,.28); transform: rotate(-2deg); }
.wm-step:nth-child(even) .wm-step-pic img { transform: rotate(2deg); }
.wm-step-n { font-family: Georgia, serif; font-weight: 900; font-size: 4.6em; line-height: 1; color: transparent; -webkit-text-stroke: 2px var(--jade); }
.wm-step h3 { font-size: 1.6em; margin-top: .2em; }
.wm-step p { color: var(--body); margin-top: .7em; }

/* 図鑑 */
.wm-dex-sec { background: linear-gradient(180deg, var(--paper) 0%, var(--paper2) 100%); }
.wm-count { font-family: Georgia, serif; font-weight: 900; font-size: clamp(4em, 13vw, 9em); line-height: 1; color: var(--ink); letter-spacing: -.02em; }
.wm-count small { font-size: .22em; letter-spacing: .3em; color: var(--sub); margin-left: .4em; }
.wm-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 1.6em; }
.wm-chips button { border: 1px solid var(--line); background: #fff; color: var(--body); font-size: .82em; font-weight: 700; letter-spacing: .08em; border-radius: 999px; padding: 6px 14px; cursor: pointer; }
.wm-chips button.on { background: var(--ink); color: #fff; border-color: var(--ink); }
.wm-dex { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 8px; margin-top: 2em; }
.wm-cell { position: relative; aspect-ratio: 1; border-radius: 14px; background: #fff; border: 1px solid var(--line); cursor: pointer; padding: 6px; transition: transform .2s ease; }
.wm-cell:hover { transform: translateY(-3px) scale(1.04); z-index: 2; }
.wm-cell img { width: 100%; height: 100%; object-fit: contain; }
.wm-cell.hide img { filter: brightness(0) opacity(.75); }
.wm-cell.hide { background: linear-gradient(160deg, #2A3B40, #17262A); border-color: #17262A; }
.wm-cell span { position: absolute; left: 6px; top: 4px; font-family: Georgia, serif; font-size: .62em; color: var(--sub); }
.wm-cell.hide span { color: #F6C85F; }
.wm-cell.rare { box-shadow: inset 0 0 0 2px rgba(201,151,28,.6); }
.wm-pop { position: fixed; z-index: 99999; left: 50%; bottom: 24px; transform: translateX(-50%); width: min(92vw, 520px); display: grid; grid-template-columns: 120px 1fr; gap: 16px; align-items: center; background: #fff; border-radius: 22px; padding: 16px; box-shadow: 0 30px 60px rgba(23,38,42,.3); border: 1px solid var(--line); animation: wm-rise .35s ease both; }
.wm-pop img { width: 120px; height: 120px; object-fit: contain; }
.wm-pop b { font-family: var(--serif); font-size: 1.4em; display: block; }
.wm-pop small { color: var(--sub); font-size: .8em; letter-spacing: .1em; }
.wm-pop p { font-size: .92em; color: var(--body); margin-top: 4px !important; }
.wm-pop button { position: absolute; top: 8px; right: 12px; background: none; border: 0; font-size: 1.4em; color: var(--sub); cursor: pointer; }

/* 敵 */
.wm-foes { background: linear-gradient(180deg, #1D2F35 0%, #11201F 100%); color: #EDE6D2; }
.wm-foes .wm-label { color: #F6C85F; }
.wm-foes .wm-label::before, .wm-foes .wm-label::after { background: #F6C85F; }
.wm-foes .wm-p { color: #C9C2AE; }
.wm-foe-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 3em; }
.wm-foe { position: relative; height: 420px; border-radius: 22px; overflow: hidden; background: linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.02)); border: 1px solid rgba(246,200,95,.25); }
.wm-foe img { position: absolute; left: 50%; bottom: 0; height: 88%; width: auto; max-width: none; transform: translateX(-50%); }
.wm-foe-txt { position: absolute; left: 0; right: 0; bottom: 0; padding: 60px 18px 18px; background: linear-gradient(180deg, transparent, rgba(10,20,20,.94) 50%); }
.wm-foe-txt small { font-size: .7em; letter-spacing: .24em; color: #F6C85F; font-weight: 800; }
.wm-foe-txt b { display: block; font-family: var(--serif); font-size: 1.3em; }
.wm-foe-txt q { display: block; quotes: none; font-family: var(--serif); font-size: .9em; line-height: 1.7; margin-top: 6px; color: #E8DFC6; }

/* 奥付 */
.wm-spec { max-width: 720px; margin: 2.4em auto 0; border-top: 2px solid var(--ink); }
.wm-spec div { display: grid; grid-template-columns: 8em 1fr; gap: 16px; padding: 13px 4px; border-bottom: 1px solid var(--line); font-size: .94em; }
.wm-spec dt { font-weight: 800; letter-spacing: .2em; color: var(--sub); }
.wm-spec dd { margin: 0; }
.wm-end { position: relative; overflow: hidden; text-align: center; padding: 7em 22px; background: url(/word-monsters/hero.webp) 50% 60% / cover; color: #fff; }
.wm-end::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, var(--paper) 0%, rgba(10,28,34,.35) 40%, rgba(10,28,34,.7) 100%); }
.wm-end > * { position: relative; }
.wm-end h2 { font-size: clamp(1.8em, 5vw, 3.2em); text-shadow: 0 2px 14px rgba(0,0,0,.6); }
.wm-foot { text-align: center; font-size: .76em; color: var(--sub); padding: 26px 22px 40px; background: var(--paper); }
.wm-foot a { color: var(--jade); font-weight: 700; }

@keyframes wm-rise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
@keyframes wm-ken { from { transform: scale(1.02); } to { transform: scale(1.1) translate(-1.5%, -1%); } }
@keyframes wm-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
@keyframes wm-tick { from { transform: translateX(0); } to { transform: translateX(-50%); } }

@media (max-width: 900px) {
  .wm-story-grid, .wm-step { grid-template-columns: 1fr; gap: 28px; }
  .wm-step:nth-child(even) .wm-step-pic { order: 0; }
  .wm-partners, .wm-foe-grid { grid-template-columns: 1fr; }
  .wm-gyms { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 10px; margin-left: -22px; margin-right: -22px; padding-left: 22px; padding-right: 22px; }
  .wm-gym { flex: 0 0 72%; scroll-snap-align: center; height: 440px; }
  .wm-f1 { width: 56vw; top: auto; bottom: 22%; right: -8%; opacity: .9; }
  .wm-f2, .wm-f3 { display: none; }
  .wm-hero-in { padding-top: 2.4em; align-self: flex-start; }
  .wm-hero-shade { background: linear-gradient(180deg, rgba(10,28,34,.72) 0%, rgba(10,28,34,.45) 48%, rgba(10,28,34,.1) 72%, var(--paper) 100%); }
  .wm-dex { grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 6px; }
  .wm-elder { grid-template-columns: 110px 1fr; }
  .wm-elder img { width: 110px; height: 230px; }
}
@media (max-width: 560px) { .wm-nav-list { display: none; } .wm-nav { justify-content: space-between; } }
@media (prefers-reduced-motion: reduce) { .wm *, .wm *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; } .wm-in { opacity: 1; transform: none; } }
`;

export default function Official({ mons, gyms, types }: { mons: Mon[]; gyms: Gym[]; types: Types }) {
    const root = useRef<HTMLDivElement>(null);
    const [on, setOn] = useState('story');
    const [filter, setFilter] = useState('all');
    const [pick, setPick] = useState<Mon | null>(null);
    const [count, setCount] = useState(0);
    const byId = useMemo(() => Object.fromEntries(mons.map(m => [m.id, m])), [mons]);

    // 段が画面に入ったら浮かせる。目次の今いる段も同じ監視で決める
    useEffect(() => {
        const el = root.current; if (!el) return;
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); }), { root: el, threshold: .12 });
        el.querySelectorAll('.wm-in').forEach(n => io.observe(n));
        const secs = NAV.map(([id]) => el.querySelector<HTMLElement>(`#${id}`)).filter(Boolean) as HTMLElement[];
        const onScroll = () => { const y = el.scrollTop + 120; let cur = secs[0]?.id || 'story'; for (const s of secs) if (s.offsetTop <= y) cur = s.id; setOn(cur); };
        el.addEventListener('scroll', onScroll, { passive: true });
        return () => { io.disconnect(); el.removeEventListener('scroll', onScroll); };
    }, []);

    // 図鑑の数字は、段に入ったときに 0 から 151 まで回す
    useEffect(() => {
        const el = root.current?.querySelector('#dex'); if (!el) return;
        let raf = 0;
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return; io.disconnect();
            const t0 = performance.now();
            const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1600); setCount(Math.round(mons.length * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
            raf = requestAnimationFrame(tick);
        }, { root: root.current, threshold: .3 });
        io.observe(el);
        return () => { io.disconnect(); cancelAnimationFrame(raf); };
    }, [mons.length]);

    const go = (id: string) => { const el = root.current, s = el?.querySelector<HTMLElement>(`#${id}`); if (el && s) el.scrollTo({ top: s.offsetTop - 52, behavior: 'smooth' }); };
    const hidden = (m: Mon) => m.rarity === 'myth';
    const shown = mons.filter(m => filter === 'all' ? true : filter === 'rare' ? (m.rarity === 'rare' || hidden(m)) : m.type === filter);
    const chips: [string, string][] = [['all', `全部 ${mons.length}`], ...Object.entries(types).map(([k, v]) => [k, v.ja] as [string, string]), ['rare', '珍しい・伝説']];
    const tick = '言葉を知れば、名を呼べる　・　TOEIC 990語　・　151体　・　5つの土地と5人のジムリーダー　・　無料　・　登録なし　・　';

    return (
        <div className="wm" ref={root}>
            <style>{CSS}</style>

            <nav className="wm-nav">
                <button className="wm-logo" onClick={() => root.current?.scrollTo({ top: 0, behavior: 'smooth' })}>WORD <b>MONSTERS</b></button>
                <div className="wm-nav-list">{NAV.map(([id, l]) => <button key={id} className={on === id ? 'on' : ''} onClick={() => go(id)}>{l}</button>)}</div>
                <a className="wm-cta wm-cta-sm" href={G.play}>旅に出る</a>
            </nav>

            {/* 表紙 */}
            <header className="wm-hero">
                <div className="wm-hero-bg" />
                <div className="wm-hero-shade" />
                <div className="wm-float wm-f1"><img src={byId.m147?.art} alt="" /></div>
                <div className="wm-float wm-f2"><img src={byId.m001?.art} alt="" /></div>
                <div className="wm-float wm-f3"><img src={byId.m004?.art} alt="" /></div>
                <div className="wm-hero-in">
                    <div className="wm-kicker">TONIO LAB　・　TOEIC&reg; L&amp;R 990語の単語RPG</div>
                    <h1 className="wm-title"><span>WORD</span><span>MONSTERS</span></h1>
                    <p className="wm-sub">言の葉島と、151の名前。</p>
                    <p className="wm-lead">世界から、990 の言葉が消えた。<br />言葉を失った物は、止まる。荷車も、港も、時計も。勝負で当てて、取り戻せ。</p>
                    <div className="wm-hero-cta">
                        <a className="wm-cta wm-cta-lg" href={G.play}>無料で旅に出る</a>
                        <a className="wm-ghost" data-dig-link href="/word-monsters/dig">1分で遊ぶ: 叫んで掘れ</a>
                        <span className="wm-hero-note">ベータ版 ・ テスター募集中 ・ 登録なし ・ スマホでもPCでも</span>
                    </div>
                </div>
                <div className="wm-band" aria-hidden><div>{tick.repeat(6)}</div></div>
            </header>

            {/* 物語 */}
            <section className="wm-sec wm-story" id="story">
                <div className="wm-wrap wm-story-grid">
                    <div className="wm-in">
                        <div className="wm-label">STORY ・ 物語</div>
                        <p className="wm-big" style={{ marginTop: '.6em' }}>一か月前の朝、<br />島から <em>990 の言葉が<br />消えた。</em></p>
                        <div className="wm-lines">
                            <p>言葉を失った物は、止まる。「届ける」を失った港では、船が一そうも出られない。</p>
                            <p>消えた言葉は、野生のモンスターが一つずつ抱えている。勝負で当てれば取り戻せて、相棒の技になる。となえれば、止まった物が動きだす。</p>
                            <p>5つの土地をめぐり、言葉を消した「白紙団」を追う。990 ぜんぶ取り戻して、塔のてっぺんで言えた者が「言葉の王」。まだ誰もなっていない。</p>
                        </div>
                        <a href="/word-monsters/chawan" data-chawan-card style={{ position: 'relative', display: 'block', marginTop: '1.8em', borderRadius: 16, overflow: 'hidden', color: '#FFF6EA', textDecoration: 'none' }}>
                            <img src="/duel/story/chawan/og.jpg" alt="第0話「さめた茶碗」を読む" loading="lazy" style={{ display: 'block', width: '100%', height: 'auto' }} />
                        </a>
                    </div>
                    <div className="wm-in wm-elder">
                        <div className="wm-stamp">消えた言葉<br />990</div>
                        <img src="/quest/haru.webp" alt="札守ホサク" />
                        <q>990 ぜんぶ取り戻して、塔のてっぺんで言えたやつは「言葉の王」だ。まだ誰もなっとらん。<small>島の札守　ホサク</small></q>
                    </div>
                </div>
            </section>

            {/* 相棒 */}
            <section className="wm-sec" id="partner">
                <div className="wm-wrap">
                    <div className="wm-center wm-in">
                        <div className="wm-label">PARTNER ・ 相棒</div>
                        <h2 className="wm-h2">最初の一体を、えらぶ。</h2>
                        <p className="wm-p">相棒は勝つたびに育って、Lv5 と Lv9 で すがたを変える。育った子は、その子だけの技を覚える。</p>
                    </div>
                    <div className="wm-partners">
                        {STARTERS.map((s, i) => {
                            const [a, b, c] = s.ids.map(id => byId[id]);
                            const col = types[s.type]?.color || '#999';
                            return (
                                <div key={s.type} className="wm-pc wm-in" style={{ ['--c' as string]: col, transitionDelay: `${i * .12}s` }}>
                                    <div className="wm-pc-top"><span className="wm-pc-type">{s.word}</span><img src={a?.art} alt={a?.name} /></div>
                                    <div className="wm-pc-body">
                                        <div className="wm-pc-name">{a?.name}</div>
                                        <div className="wm-pc-read">{a?.read}。{s.note}</div>
                                        <div className="wm-evo">
                                            {[a, b, c].map((m, k) => (
                                                <div key={m?.id || k}><img src={m?.art} alt="" />{k > 0 && <i>Lv{k === 1 ? 5 : 9} </i>}{m?.name}</div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 島 */}
            <section className="wm-sec wm-island" id="island">
                <div className="wm-wrap">
                    <div className="wm-in">
                        <div className="wm-label">ISLAND ・ 5つの土地</div>
                        <h2 className="wm-h2">500点の森から、<br />900点の王城まで。</h2>
                        <p className="wm-p">土地は TOEIC の点数の帯で分かれている。出てくる言葉も、野生の強さも、ジムリーダーの型も、土地ごとにちがう。最初の1戦の結果で、どこから旅を始めるかが決まる。</p>
                    </div>
                    <div className="wm-gyms">
                        {gyms.map((g, i) => (
                            <div key={g.band} className="wm-gym wm-in" style={{ ['--bg' as string]: `url(${g.bg})`, transitionDelay: `${i * .08}s` }}>
                                <div className="wm-gym-band">{g.band}<small>{g.land}</small></div>
                                <img src={g.img} alt={g.name} />
                                <div className="wm-gym-txt"><b>{g.name}</b><span>{g.role}</span>{g.line && <q>{g.line}</q>}</div>
                            </div>
                        ))}
                    </div>
                    <div className="wm-road"><span>はじまりの森</span><span>王城の大試験</span></div>
                </div>
            </section>

            {/* 叫んで掘れ: 単体で遊べる縦穴 */}
            <a href="/word-monsters/dig" data-dig-banner style={{ position: 'relative', display: 'block', overflow: 'hidden', minHeight: 'min(62vw, 440px)', background: '#140C08 url(/duel/dig/wide.webp) 50% 42% / cover', color: '#FFF8E2', textDecoration: 'none' }}>
                <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,6,3,.86), rgba(10,6,3,.25) 70%)' }} />
                <span style={{ position: 'absolute', left: 'max(22px, calc(50vw - 540px))', top: '50%', transform: 'translateY(-50%)', display: 'grid', gap: 10, justifyItems: 'start', maxWidth: '80vw' }}>
                    <b style={{ fontSize: 'min(13vw, 84px)', fontStyle: 'italic', fontWeight: 900, lineHeight: 1, letterSpacing: -2, textShadow: '0 5px 0 #1A1206' }}>叫んで<span style={{ color: '#F6C85F' }}>掘れ</span></b>
                    <span style={{ fontSize: 'min(4.2vw, 19px)', fontWeight: 800 }}>英語を叫ぶと、地面が抜ける。</span>
                    <span className="wm-cta">飛びこむ</span>
                </span>
            </a>

            {/* 遊びかた */}
            <section className="wm-sec" id="play">
                <div className="wm-wrap">
                    <div className="wm-center wm-in">
                        <div className="wm-label">HOW TO PLAY ・ 遊びかた</div>
                        <h2 className="wm-h2">英語を当てるたびに、旅が進む。</h2>
                        <p className="wm-p">勉強の画面は出てこない。草むらを歩いて、出てきた子の名前を当てる。それだけで、その日の言葉が入っていく。</p>
                    </div>
                    <div className="wm-steps">
                        {STEPS.map(([n, h, p, img]) => (
                            <div key={n} className="wm-step wm-in">
                                <div className="wm-step-pic"><img src={img} alt={h} loading="lazy" /></div>
                                <div><div className="wm-step-n">{n}</div><h3>{h}</h3><p>{p}</p></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 図鑑 */}
            <section className="wm-sec wm-dex-sec" id="dex">
                <div className="wm-wrap wm-center">
                    <div className="wm-in">
                        <div className="wm-label">MONSTERS ・ 図鑑</div>
                        <div className="wm-count" style={{ marginTop: '.2em' }}>{count}<small>体</small></div>
                        <p className="wm-p">10の属性、151体。幻の1体だけは、ここでは影。会えるのは、旅の中だけ。押すと、その子の一行が読める。</p>
                    </div>
                    <div className="wm-chips">{chips.map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
                    <div className="wm-dex">
                        {shown.map(m => (
                            <button key={m.id} className={`wm-cell${hidden(m) ? ' hide' : ''}${m.rarity === 'rare' || m.rarity === 'legend' ? ' rare' : ''}`} onClick={() => setPick(m)} aria-label={hidden(m) ? `No.${m.no} ？？？` : m.name}>
                                <span>{String(m.no).padStart(3, '0')}</span>
                                <img src={m.art} alt="" loading="lazy" />
                            </button>
                        ))}
                    </div>
                </div>
            </section>
            {pick && (
                <div className="wm-pop" role="dialog">
                    <button onClick={() => setPick(null)} aria-label="閉じる">&times;</button>
                    <img src={pick.art} alt="" style={hidden(pick) ? { filter: 'brightness(0) opacity(.8)' } : undefined} />
                    <div>
                        <small>No.{String(pick.no).padStart(3, '0')}　{types[pick.type]?.ja}　・　{RARITY[pick.rarity]}</small>
                        <b>{hidden(pick) ? '？？？' : pick.name}</b>
                        <p>{hidden(pick) ? '旅の中でだけ会える。' : `${pick.read}。`}</p>
                    </div>
                </div>
            )}

            {/* 敵 */}
            <section className="wm-sec wm-foes">
                <div className="wm-wrap">
                    <div className="wm-in">
                        <div className="wm-label">RIVALS ・ 行く手に立つ人</div>
                        <h2 className="wm-h2" style={{ color: '#FFF6DC' }}>名前を奪う者と、<br />名前を守る者。</h2>
                        <p className="wm-p">どっちも、まちがってはいない。だから、勝ったほうが決める。</p>
                    </div>
                    <div className="wm-foe-grid">
                        {[
                            ['/quest/kai.webp', 'RIVAL', 'トワキ', 'おれも今朝もらった！　島を一周して、王城の大試験だ！　先に行くからな！'],
                            ['/quest/dan2.webp', 'BLANK GANG', '白紙団', '見たな！　白紙団の新入りだと思ってなめんなよ！'],
                            ['/quest/boss.webp', 'LEADER', 'シオン', '送る名が無ければ、誰も流されない。'],
                        ].map(([img, k, n, q], i) => (
                            <div key={n} className="wm-foe wm-in" style={{ transitionDelay: `${i * .1}s` }}>
                                <img src={img} alt={n} loading="lazy" />
                                <div className="wm-foe-txt"><small>{k}</small><b>{n}</b><q>{q}</q></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 奥付 */}
            <section className="wm-sec" id="spec">
                <div className="wm-wrap wm-center">
                    <div className="wm-in">
                        <div className="wm-label">SPEC ・ 奥付</div>
                        <h2 className="wm-h2">無料。広告なし。登録なし。</h2>
                    </div>
                    <dl className="wm-spec wm-in" style={{ textAlign: 'left' }}>
                        {SPEC.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                    </dl>
                </div>
            </section>

            {/* ベータ版のお願い。トップ(/english/home)と同じ言葉 */}
            <section className="wm-sec" id="beta" style={{ background: 'linear-gradient(180deg, #0B0812, #120C18)', color: '#F1EADA' }}>
                <div className="wm-wrap wm-center">
                    <div className="wm-in">
                        <div className="wm-label" style={{ color: '#4FBF9A' }}>BETA ・ テスター募集</div>
                        <h2 className="wm-h2" style={{ color: '#FFF6DC' }}>ベータ版です。<br />でも、人生をかけて本気で作っています。</h2>
                        <p style={{ margin: '1.4em auto 0', maxWidth: '30em', lineHeight: 2.1, color: '#CFC8B8' }}>ゴールは、TOEIC を受ける 100万人全員に使ってもらうこと。<br />一人で作っていても、何も起きません。<br />3分遊んで、一言ください。「ここでやめた」が、いちばん助かります。</p>
                        <div style={{ marginTop: '2em', display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
                            <a className="wm-cta wm-cta-lg" href={G.play}>3分だけ遊ぶ</a>
                            <a data-beta-feedback href="/word-duel/feedback?from=official" style={{ padding: '.9em 1.6em', borderRadius: 999, border: '1.5px solid #4FBF9A', color: '#4FBF9A', fontWeight: 800, textDecoration: 'none' }}>感想を送る</a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="wm-end">
                <p className="wm-kicker" style={{ animation: 'none' }}>NAME THEM ALL</p>
                <h2 style={{ marginTop: '.4em' }}>{G.tagline}</h2>
                <div style={{ marginTop: '1.8em' }}><a className="wm-cta wm-cta-lg" href={G.play}>無料で旅に出る</a></div>
            </section>
            <footer className="wm-foot">
                姉妹作　<a href="/word-duel">WORD DUEL</a>(英単語カード対戦)　・　<a href="/english/home">TONIO LAB</a>
                <p style={{ marginTop: 10, fontSize: '.9em' }}>TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.</p>
            </footer>
        </div>
    );
}
