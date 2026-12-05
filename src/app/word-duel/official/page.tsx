'use client';

/**
 * WORD DUEL の公式サイト。/word-duel/official
 * 売り場(/word-duel)は「はじめての人に、なぜ覚えられるかを説明する」ページ。
 * こちらは「いま何が起きているか」を置く場所: お知らせ、住人、1日1枚の札引き、主題歌、寄り道、奥付。
 * - /english の枠の外に置く(枠は読み込みが終わるまで中身を出さない)
 * - お知らせは src/data/english/duel-news.ts に1件足すだけ
 * - 段の呼び名(刷りたて・住人・お代・寄り道・奥付)は、紙を刷って留めた街という設定から取った
 * - 動かすのは transform と opacity だけ(スマホが熱くなった件の決まり)
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { DUEL_NEWS } from '@/data/english/duel-news';
import Daily from './Daily';

const PLAY = '/english/duel';
const FONT_KEY = 'duel:official:font:v1';
/** 段の頭が、上の目次に隠れない位置 */
const topOf = (el: HTMLElement) => el.offsetTop - ((document.querySelector('.wdo-nav') as HTMLElement | null)?.offsetHeight ?? 52) + 2;

const NAV: [string, string][] = [
    ['news', '刷りたて'], ['cast', '住人'], ['play', '遊びかた'], ['free', 'お代'],
    ['draw', '札を引く'], ['song', '主題歌'], ['more', '寄り道'], ['spec', '奥付'],
];

type Cast = { key: string; name: string; role: string; quote: string };
const CAST: Cast[] = [
    { key: 'gray', name: 'グレイ', role: '白黒映画の探偵', quote: '雨は止まなかった。おれの人生と同じだ。' },
    { key: 'midori', name: 'ミドリ', role: '最初の依頼人', quote: 'ドラゴンがプリンターを食べたんです。本当です。報告書が出せません。' },
    { key: 'ink', name: 'キャプテン・インク', role: '雲の持ち主', quote: '難しい話を聞くと踊ってしまうんだ。止まらん。' },
    { key: 'granny', name: 'おばあちゃん', role: '印刷室のあるじ', quote: '990枚。急がなくていいのよ。' },
    { key: 'boss', name: '編集長', role: 'この街を、読める形にする人', quote: '刑事と海賊と人魚が同じページにいる。読者はどこを読めばいい。' },
    { key: 'dragon', name: 'ドラゴン', role: '第1話の相手', quote: 'プリンターを食べた。' },
    { key: 'ghost', name: '幽霊', role: '月に住んでいた', quote: 'いまは住所がありません。それでも請求書は、毎月1日に届きます。' },
    { key: 'carrot', name: 'にんじん', role: '野菜一同の代表', quote: '野菜一同を代表して申し上げます。私たちをゆでるのはやめてください。' },
    { key: 'alien', name: '宇宙人', role: '規定にくわしい', quote: '規定では、おやつを取る前にあいさつも要ります。' },
    { key: 'doctor', name: '医者', role: '街の診療所', quote: '診ましょう。……半分ですね。コーヒーを処方します。' },
    { key: 'general', name: '将軍', role: '作戦を立てる人', quote: '反撃の計画はある。ただし、天気しだいだ。' },
    { key: 'villain', name: '悪役', role: '世界を終わらせる係', quote: '世界の終わりも昼食後に延期してやる。話はそれからだ。' },
    { key: 'robot', name: 'ロボット', role: '在庫の係', quote: 'フォーク900本。スプーン0本。ホチキスの針、残り212本。' },
    { key: 'weather', name: '天気予報', role: '毎晩の予報', quote: 'あすは全域で白紙。ところにより、法務部。' },
];

const SCREENS: [string, string, string][] = [
    ['pc-board-late', '対戦', '出す、殴る、やられる。札は出るたびに英語でしゃべる。'],
    ['pc-know-0', '知ってる？', '相手が札を出すたびに聞かれる。知っていれば、押すだけ。'],
    ['pc-slash-a', '一撃', '知っている言葉は一撃で消えて、糸になる。二度と出てこない。'],
    ['pc-bag-done', '空の鞄', '最初の10枚で、あなたの出発点が決まる。鞄に入るのは、知らない言葉だけ。'],
    ['pc-town', '街', 'ホームは街。依頼所、図鑑の館、印刷室、練習場。建物を押すと、中に入れる。'],
    ['pc-vs', '相手', '相手は毎回ちがう住人。画風も、言い分も、全員ちがう。'],
];

const MORE: [string, string, string, string, string][] = [
    ['/word-duel/10', '/duel/town/daily-s.webp', 'きょうの10問', '1分', 'きょうは全員が同じ10問。点と時間をLINEで送って、友だちと勝ち負けをつける。'],
    ['/word-duel/listen', '/duel/town/record-s.webp', '聞き流し', '10分から', 'いま鍛えている言葉だけを流す。単語、意味、口に出す間、例文。'],
    ['/english/duel/story', '/duel/story/square.webp', '物語を通しで読む', '全48場面', '対戦しなくても、最初から最後まで読める。'],
    ['/english/duel/figures', '/duel/3d/thumb-you.webp', 'フィギュアの棚', '3D', '主人公とグレイとインクの像。指で回して眺める。'],
    ['/word-go', '/duel/town/town-s.webp', 'つかまえる', '試作', '街に出た札の意味が分かれば、つかまえて図鑑に入れる。'],
    ['/english/duel/rush', '/duel/town/practice-s.webp', '1分勝負', '試作', '迫ってくる言葉を、2択で斬る。速いほど点が高い。'],
    ['/karuta', '/karuta/art/ka01.webp','えいごかるた', '試作', '親子で向かい合って、英語の声を聞いて絵の札を取る。'],
];

const SPEC: [string, string][] = [
    ['題', 'WORD DUEL　990の糸で紡ぐ物語'],
    ['種類', '英単語カード対戦'],
    ['言葉', '990語。やさしい言葉から900点台の言葉まで、5つの地区に198語ずつ'],
    ['札', '990枚。1語に1枚、絵柄は全部ちがう。絵と声と台詞つき'],
    ['お代', '無料。広告なし。登録なし'],
    ['遊べる所', 'スマホとPCのブラウザ。インストールなし'],
    ['記録', '端末の中にだけ残る。名前もメールも聞かない'],
    ['公開', '2026年11月27日'],
    ['主題歌', '「990の糸」'],
    ['制作', 'TONIO LAB'],
];

const CSS = `
.wdo { --gold: #D9B24A; --gold-hi: #FFF1B8; --ink: #0B0907; --ink2: #17110A; --paper: #F6EEDB; --pen: #C8402F; --dim: #BBA86A; --line: rgba(217,178,74,.34); --line-dim: rgba(217,178,74,.16);
  --serif: "Shippori Mincho", "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", Georgia, serif; --sans: "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif; --num: "Times New Roman", Times, "Yu Mincho", serif;
  position: fixed; inset: 0; z-index: 99990; overflow-y: auto; overflow-x: hidden; background: var(--ink); color: #F3EBD3; font-family: var(--ff); line-height: 1.9; -webkit-font-smoothing: antialiased; }
.wdo * { box-sizing: border-box; }
.wdo img, .wdo video { display: block; max-width: 100%; }
.wdo a { color: inherit; }
.wdo button { font-family: inherit; }
.wdo h1, .wdo h2, .wdo h3, .wdo p { margin: 0; }
.wdo h2, .wdo h3 { font-family: var(--serif); font-weight: 800; line-height: 1.45; text-wrap: balance; }
.wdo p { text-wrap: pretty; word-break: auto-phrase; }
.wdo h2, .wdo h3 { word-break: auto-phrase; }
.wdo :focus-visible { outline: 2px solid var(--gold-hi); outline-offset: 3px; }
.wdo-wrap { max-width: 1080px; margin: 0 auto; padding: 0 22px; }
.wdo-sec { position: relative; padding: 6.4em 0 6.8em; }
.wdo-in { opacity: 0; transform: translateY(28px); transition: opacity .9s ease, transform .9s cubic-bezier(.2,.8,.2,1); }
.wdo-in.on { opacity: 1; transform: none; }

/* 上の目次 */
.wdo-nav { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; gap: 18px; padding: 10px 18px; background: linear-gradient(180deg, rgba(11,9,7,.96), rgba(11,9,7,.82)); border-bottom: 1px solid var(--line-dim); backdrop-filter: blur(8px); }
.wdo-logo { font-family: Georgia, "Times New Roman", serif; font-weight: 900; font-size: 1.12em; letter-spacing: .16em; color: var(--gold); text-decoration: none; white-space: nowrap; background: none; border: 0; cursor: pointer; padding: 0; }
.wdo-nav-list { flex: 1; display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.wdo-nav-list::-webkit-scrollbar { display: none; }
.wdo-nav-list button { flex-shrink: 0; background: none; border: 0; color: #D8CBA0; font-size: .86em; letter-spacing: .14em; padding: 8px 11px; cursor: pointer; position: relative; white-space: nowrap; transition: color .2s; }
.wdo-nav-list button:hover, .wdo-nav-list button.on { color: var(--gold-hi); }
.wdo-nav-list button::after { content: ''; position: absolute; left: 11px; right: 11px; bottom: 3px; height: 1px; background: var(--gold); transform: scaleX(0); transform-origin: 0 50%; transition: transform .3s ease; }
.wdo-nav-list button.on::after { transform: scaleX(1); }
.wdo-nav-cta { flex-shrink: 0; text-decoration: none; font-weight: 900; font-size: .86em; letter-spacing: .1em; color: #2A1F08 !important; background: linear-gradient(180deg, #F6C85F, #B8941E); border: 1px solid #FFF6C8; border-radius: 999px; padding: 8px 18px; white-space: nowrap; }

/* 段の見出し */
.wdo-label { display: flex; align-items: center; justify-content: center; gap: 14px; font-size: .78em; letter-spacing: .34em; color: var(--gold); font-weight: 700; }
.wdo-label::before, .wdo-label::after { content: ''; width: 46px; height: 0; border-top: 2px dashed var(--line); }
.wdo-label i { font-style: normal; color: var(--dim); letter-spacing: .3em; }
.wdo-h2 { font-size: clamp(1.6em, 4.4vw, 2.7em); text-align: center; margin-top: .5em !important; color: #FFF6DC; }
.wdo-lead { text-wrap: balance !important; text-align: center; color: #D8CBA0; font-size: 1.04em; max-width: 660px; margin: 1em auto 0 !important; }
.wdo-paper .wdo-label { color: #9A7A1E; }
.wdo-paper .wdo-label i { color: #7A6A44; }
.wdo-paper .wdo-label::before, .wdo-paper .wdo-label::after { border-color: rgba(154,122,30,.5); }
.wdo-paper .wdo-h2 { color: #2A2116; }
.wdo-paper .wdo-lead { color: #4A3D2A; }

/* 継ぎ目(段と段のあいだを、金の糸で縫う) */
.wdo-seam { position: relative; height: 0; z-index: 2; }
.wdo-seam svg { position: absolute; left: 0; right: 0; top: -11px; width: 100%; height: 22px; display: block; }

/* 金のボタン */
.wdo-gold { display: inline-block; text-decoration: none; cursor: pointer; border: 1px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #B8941E); color: #2A1F08 !important; font-weight: 900; font-size: .98em; letter-spacing: .12em; border-radius: 12px; padding: .7em 1.6em; box-shadow: 0 8px 22px rgba(246,200,95,.28), inset 0 1px 0 rgba(255,255,255,.6); transition: transform .15s ease; }
.wdo-gold:hover:not(:disabled) { transform: translateY(-2px); }
.wdo-gold:disabled { opacity: .45; cursor: default; }
.wdo-gold-lg { font-size: 1.2em; padding: .8em 2.4em; }
.wdo-ghost { display: inline-block; text-decoration: none; cursor: pointer; border: 1px solid var(--line); background: rgba(246,200,95,.05); color: var(--gold-hi); font-size: .88em; letter-spacing: .12em; border-radius: 12px; padding: .7em 1.2em; transition: background .2s; }
.wdo-ghost:hover { background: rgba(246,200,95,.14); }
.wdo-note { font-size: .88em; color: var(--dim); }

/* 表紙 */
.wdo-hero { position: relative; min-height: calc(100svh - 52px); display: flex; align-items: flex-end; overflow: hidden; }
.wdo-hero-bg { position: absolute; inset: -3%; background: url(/duel/opening/town.webp) 50% 38% / cover no-repeat; animation: wdo-ken 26s ease-in-out infinite alternate; }
.wdo-hero-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,9,7,.5) 0%, rgba(11,9,7,.08) 30%, rgba(11,9,7,.62) 62%, var(--ink) 100%), linear-gradient(90deg, rgba(11,9,7,.72), rgba(11,9,7,0) 58%); }
.wdo-hero-in { position: relative; width: 100%; max-width: 1180px; margin: 0 auto; padding: 0 26px 5.2em; }
.wdo-kicker { font-size: .78em; letter-spacing: .5em; color: var(--gold-hi); font-weight: 700; text-shadow: 0 1px 6px #000, 0 0 14px #000; animation: wdo-rise 1s ease .15s both; }
.wdo-title { font-family: Georgia, "Times New Roman", serif; font-weight: 900; font-size: clamp(3.1em, 11.5vw, 8.2em); line-height: .96; letter-spacing: .02em; color: #F6C85F; text-shadow: 0 5px 0 #3A2A08, 0 0 46px rgba(246,200,95,.45); margin-top: .12em !important; animation: wdo-rise 1.2s cubic-bezier(.2,.8,.2,1) .25s both; }
.wdo-thread { display: block; width: min(100%, 620px); height: 26px; margin-top: .3em; overflow: visible; }
.wdo-thread path { fill: none; stroke: #F6C85F; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 900; stroke-dashoffset: 0; animation: wdo-sew 2.4s cubic-bezier(.4,0,.2,1) .9s both; filter: drop-shadow(0 0 5px rgba(246,200,95,.8)); }
.wdo-sub { font-family: var(--serif); font-weight: 700; font-size: clamp(1.1em, 2.8vw, 1.7em); letter-spacing: .32em; margin-top: .5em !important; animation: wdo-rise 1s ease .8s both; }
.wdo-genre { color: #E8D9A8; margin-top: 1.1em !important; font-size: 1.02em; letter-spacing: .1em; animation: wdo-rise 1s ease 1.05s both; }
.wdo-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 1em; animation: wdo-rise 1s ease 1.2s both; }
.wdo-chips span { border: 1px solid var(--line); background: rgba(11,9,7,.6); color: var(--gold-hi); font-size: .8em; letter-spacing: .2em; padding: .32em 1em; }
.wdo-hero-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; margin-top: 1.7em; animation: wdo-rise 1s ease 1.4s both; }
.wdo-hero-cta a.wdo-link { color: var(--gold-hi); font-weight: 700; font-size: .96em; text-decoration: none; border-bottom: 1px solid var(--gold); padding-bottom: 2px; }
.wdo-down { position: absolute; right: 26px; bottom: 26px; writing-mode: vertical-rl; font-size: .72em; letter-spacing: .5em; color: var(--dim); background: none; border: 0; cursor: pointer; padding: 0; display: flex; align-items: center; gap: 10px; }
.wdo-down::after { content: ''; width: 1px; height: 54px; background: linear-gradient(180deg, var(--gold), transparent); animation: wdo-drop 2.2s ease-in-out infinite; transform-origin: 50% 0; }

/* 刷りたて */
.wdo-news { max-width: 880px; margin: 2.6em auto 0; list-style: none; padding: 0; }
.wdo-news li { border-bottom: 1px solid var(--line-dim); }
.wdo-news a { display: grid; grid-template-columns: 6.6em 4.4em 1fr; gap: 0 1.2em; align-items: baseline; padding: 1em .5em; text-decoration: none; transition: background .25s; }
.wdo-news a:hover { background: rgba(217,178,74,.06); }
.wdo-news a:hover .wdo-news-text { color: var(--gold-hi); }
.wdo-news-date { font-family: var(--num); font-size: .82em; letter-spacing: .14em; color: var(--gold); }
.wdo-news-tag { font-size: .7em; letter-spacing: .26em; text-align: center; border: 1px solid var(--line); color: #E8D9A8; padding: .1em 0; }
.wdo-news-tag.t-試作 { border-style: dashed; color: var(--dim); }
.wdo-news-tag.t-公開 { border-color: var(--gold); color: var(--gold-hi); }
.wdo-news-text { font-size: .98em; line-height: 1.75; transition: color .25s; }
.wdo-more-btn { display: block; margin: 1.8em auto 0; }

/* 住人 */
.wdo-cast { display: grid; grid-template-columns: minmax(0, 400px) minmax(0, 1fr); gap: 3.2em; align-items: center; margin-top: 3em; }
.wdo-portrait { position: relative; aspect-ratio: 2 / 3; border: 2px solid var(--gold); border-radius: 6px; overflow: hidden; box-shadow: 0 30px 70px rgba(0,0,0,.6), 0 0 0 7px rgba(217,178,74,.08); transform: rotate(-1.6deg); background: #1B1408; }
.wdo-portrait > div { position: absolute; inset: 0; background-size: cover; background-position: 50% 14%; animation: wdo-fade .5s ease both; }
.wdo-staple { position: absolute; top: 10px; left: 50%; width: 34px; height: 5px; margin-left: -17px; border-radius: 2px; background: linear-gradient(180deg, #E9E4D8, #8E897C); box-shadow: 0 1px 2px rgba(0,0,0,.6); z-index: 2; }
.wdo-cast-role { font-size: .8em; letter-spacing: .3em; color: var(--gold); }
.wdo-cast-name { font-family: var(--serif); font-weight: 800; font-size: clamp(1.9em, 4.6vw, 3em); line-height: 1.3; color: #FFF6DC; margin-top: .1em; }
.wdo-cast-quote { position: relative; font-family: var(--serif); font-size: clamp(1.06em, 2.2vw, 1.34em); line-height: 2; margin-top: 1.2em !important; padding-left: 1.3em; border-left: 2px solid var(--pen); color: #F3EBD3; min-height: 6em; }
.wdo-cast-info { animation: wdo-rise .45s ease both; }
.wdo-cast-pick { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; margin-top: 2em; }
.wdo-cast-pick button { aspect-ratio: 1; border: 1px solid var(--line); border-radius: 4px; background-size: cover; background-position: 50% 10%; cursor: pointer; padding: 0; opacity: .55; transition: opacity .2s, transform .2s; }
.wdo-cast-pick button:hover { opacity: .9; }
.wdo-cast-pick button.on { opacity: 1; border: 2px solid var(--gold-hi); transform: translateY(-3px); box-shadow: 0 8px 18px rgba(0,0,0,.5); }

/* 遊びかた */
.wdo-screens { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.2em 1.6em; margin-top: 3em; }
.wdo-screen img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: 50% 0; border-radius: 8px; border: 1px solid rgba(154,122,30,.55); box-shadow: 0 16px 34px rgba(42,33,22,.28); }
.wdo-screen h3 { font-size: 1.24em; margin-top: .8em; color: #2A2116; }
.wdo-screen h3 b { font-family: var(--num); color: #9A7A1E; margin-right: .5em; font-size: .8em; letter-spacing: .1em; }
.wdo-screen p { font-size: .94em; color: #4A3D2A; line-height: 1.8; margin-top: .3em; }

/* お代 */
.wdo-zero { display: grid; grid-template-columns: repeat(4, 1fr); margin: 3em auto 0; max-width: 920px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.wdo-zero > div { text-align: center; padding: 1.8em .4em 1.6em; border-left: 1px solid var(--line-dim); }
.wdo-zero > div:first-child { border-left: 0; }
.wdo-zero b { display: block; font-family: var(--num); font-weight: 900; font-size: clamp(2.6em, 7vw, 4.6em); line-height: 1; color: #F6C85F; text-shadow: 0 4px 0 #3A2A08; }
.wdo-zero b small { font-size: .34em; margin-left: .15em; font-family: var(--serif); }
.wdo-zero span { display: block; margin-top: .7em; font-size: .95em; letter-spacing: .2em; color: #FFF6DC; font-weight: 700; }
.wdo-zero i { display: block; font-style: normal; font-size: .78em; color: var(--dim); margin-top: .2em; }

/* 札を引く */
.wdo-daily { margin-top: 3em; }
.wdo-daily-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1.6em; align-items: stretch; }
.wdo-stage, .wdo-quiz, .wdo-zukan { border: 1px solid var(--line); border-radius: 14px; background: radial-gradient(ellipse at 50% 0%, rgba(58,46,18,.9), rgba(18,14,7,.92) 72%); }
.wdo-stage { padding: 1.2em 1.2em 1.6em; text-align: center; }
.wdo-stage-top { display: flex; justify-content: space-between; font-size: .84em; letter-spacing: .14em; color: var(--gold); }
.wdo-stage-top b { font-family: var(--num); font-size: 1.5em; color: #fff; margin: 0 .1em; }
.wdo-slot { position: relative; width: min(60vw, 250px); aspect-ratio: 2 / 3; margin: 1.2em auto 0; perspective: 1300px; }
.wdo-face { position: absolute; inset: 0; border-radius: 12px; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: block; }
.wdo-back { background: #2A1F08 url(/duel/art-s/card-back.webp) 50% 50% / cover no-repeat; border: 3px solid var(--gold); box-shadow: 0 14px 34px rgba(0,0,0,.6); }
.wdo-flip { position: absolute; inset: 0; transform-style: preserve-3d; animation: wdo-flip 1s cubic-bezier(.2,.8,.2,1) both; }
.wdo-flip .wdo-back { transform: rotateY(180deg); }
.wdo-front { background-size: cover; background-position: 50% 30%; background-color: #1B1408; border: 3px solid var(--rim, var(--gold)); box-shadow: 0 18px 44px rgba(0,0,0,.7), 0 0 34px color-mix(in srgb, var(--rim, #D9B24A) 45%, transparent); overflow: hidden; }
.wdo-band { position: absolute; top: 8px; right: 8px; font-family: var(--num); font-weight: 900; font-size: .8em; letter-spacing: .08em; color: #1B1408; background: var(--rim, var(--gold)); border-radius: 4px; padding: 0 .5em; line-height: 1.6; }
.wdo-front-foot { position: absolute; left: 0; right: 0; bottom: 0; padding: 2.4em .5em .7em; background: linear-gradient(180deg, transparent, rgba(8,6,3,.94) 58%); }
.wdo-word { font-family: Georgia, serif; font-weight: 900; font-size: 1.55em; line-height: 1.2; color: #FFF6C8; text-shadow: 0 2px 6px #000; }
.wdo-style { font-size: .56em; letter-spacing: .22em; color: rgba(255,255,255,.62); margin-top: .3em; }
.wdo-deck { position: absolute; inset: 0; background: none; border: 0; padding: 0; cursor: pointer; transition: transform .25s ease; }
.wdo-deck:hover:not(:disabled) { transform: translateY(-8px); }
.wdo-deck:disabled { cursor: default; filter: saturate(.5) brightness(.7); }
.wdo-told { margin-top: 1.3em; min-height: 9.5em; animation: wdo-rise .5s ease .55s both; }
.wdo-new { display: inline-block; font-size: .74em; letter-spacing: .3em; color: var(--pen); border: 2px solid var(--pen); border-radius: 4px; padding: 0 .7em; transform: rotate(-4deg); background: rgba(246,238,219,.94); font-weight: 900; margin-bottom: .5em; }
.wdo-ja { font-family: var(--serif); font-weight: 800; font-size: 1.3em; color: #FFF6DC; }
.wdo-line { font-family: Georgia, serif; font-style: italic; font-size: 1.02em; line-height: 1.6; margin-top: .6em !important; color: #FFFDF2; }
.wdo-line-ja { font-size: .88em; line-height: 1.75; color: #E8D9A8; margin-top: .4em !important; }
.wdo-told-btns { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 1.1em; }
.wdo-told .wdo-note { margin-top: .9em; }
.wdo-quiz { padding: 1.2em 1.3em 1.5em; display: flex; flex-direction: column; }
.wdo-quiz-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1em; border-bottom: 1px dashed var(--line); padding-bottom: .7em; }
.wdo-quiz-title { font-family: var(--serif); font-weight: 800; font-size: 1.1em; color: #FFF6DC; }
.wdo-quiz-n { font-family: var(--num); color: var(--gold); letter-spacing: .1em; white-space: nowrap; }
.wdo-quiz-idle { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.1em; text-align: center; padding: 1.6em 0 .4em; color: #E8D9A8; font-size: .96em; animation: wdo-rise .4s ease both; }
.wdo-fan { display: flex; justify-content: center; padding: 0 0 .4em; }
.wdo-fan-card { display: block; width: clamp(54px, 9vw, 84px); aspect-ratio: 2 / 3; margin: 0 -7px; border-radius: 7px; border: 2px solid var(--gold); background-size: cover; background-position: 50% 30%; background-color: #1B1408; box-shadow: 0 10px 22px rgba(0,0,0,.6); }
.wdo-fan-card.wdo-back { position: static; border-width: 2px; }
.wdo-quiz-big { font-family: var(--serif); font-weight: 800; font-size: 1.5em; color: #FFF6DC; }
.wdo-q { flex: 1; display: grid; grid-template-columns: 34% 1fr; gap: 1.2em; align-items: center; padding-top: 1.3em; animation: wdo-rise .35s ease both; }
.wdo-q-art { aspect-ratio: 2 / 3; border-radius: 10px; border: 2px solid var(--gold); background-size: cover; background-position: 50% 30%; background-color: #1B1408; box-shadow: 0 12px 28px rgba(0,0,0,.6); }
.wdo-q-word { font-family: Georgia, serif; font-weight: 900; font-size: clamp(1.5em, 3.4vw, 2.1em); line-height: 1.2; color: #FFF6C8; overflow-wrap: anywhere; }
.wdo-q-choices { display: grid; gap: 8px; margin-top: .9em; }
.wdo-choice { text-align: left; cursor: pointer; border: 1px solid var(--line); border-radius: 10px; background: rgba(246,238,219,.05); color: #F3EBD3; font-size: .96em; line-height: 1.5; padding: .72em 1em; transition: background .15s, border-color .15s, opacity .2s; }
.wdo-choice:hover:not(:disabled) { background: rgba(246,200,95,.14); border-color: var(--gold); }
.wdo-choice.ok { background: rgba(246,200,95,.9); border-color: #FFF6C8; color: #2A1F08; font-weight: 900; }
.wdo-choice.ng { border-color: var(--pen); color: #F0A79C; text-decoration: line-through; text-decoration-color: var(--pen); }
.wdo-choice.dim { opacity: .35; }
.wdo-zukan { margin-top: 1.6em; padding: 1.2em 1.3em 1.5em; }
.wdo-zukan-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: .8em 1.4em; }
.wdo-zukan-title { font-family: var(--serif); font-weight: 800; font-size: 1.1em; color: #FFF6DC; }
.wdo-tabs { display: flex; flex-wrap: wrap; gap: 4px; }
.wdo-tabs button { cursor: pointer; border: 1px solid var(--line-dim); background: none; color: #D8CBA0; font-size: .8em; letter-spacing: .1em; border-radius: 999px; padding: .25em .95em; }
.wdo-tabs button.on { border-color: var(--gold); color: #2A1F08; background: var(--gold); font-weight: 900; }
.wdo-tabs i { font-style: normal; font-family: var(--num); margin-left: .5em; opacity: .8; }
.wdo-zukan-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; margin-top: 1.2em; }
.wdo-mini { position: relative; aspect-ratio: 2 / 3; border-radius: 8px; border: 2px solid var(--rim, var(--gold)); background-size: cover; background-position: 50% 30%; background-color: #1B1408; cursor: pointer; padding: 0; overflow: hidden; transition: transform .2s; }
.wdo-mini:hover { transform: translateY(-4px); }
.wdo-mini span { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.4em .3em .35em; background: linear-gradient(180deg, transparent, rgba(8,6,3,.92)); font-family: Georgia, serif; font-weight: 700; font-size: .72em; line-height: 1.2; color: #FFF6C8; overflow-wrap: anywhere; }
.wdo-zukan-empty { text-align: center; padding: 1.6em 0 .4em; }

/* 主題歌 */
.wdo-song { max-width: 900px; margin: 3em auto 0; }
.wdo-video { position: relative; aspect-ratio: 854 / 480; border: 2px solid var(--gold); border-radius: 10px; overflow: hidden; background: #000; box-shadow: 0 30px 80px rgba(0,0,0,.65); }
.wdo-video video { width: 100%; height: 100%; object-fit: cover; }
.wdo-video-play { position: absolute; inset: 0; border: 0; padding: 0; cursor: pointer; background: url(/duel/anthem/poster.jpg) 50% 50% / cover no-repeat; }
.wdo-video-play::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(11,9,7,.15), rgba(11,9,7,.68)); transition: opacity .3s; }
.wdo-video-play:hover::before { opacity: .7; }
.wdo-video-play span { position: absolute; left: 50%; top: 50%; width: 92px; height: 92px; margin: -46px 0 0 -46px; border-radius: 50%; border: 2px solid #FFF6C8; background: rgba(11,9,7,.5); }
.wdo-video-play span::after { content: ''; position: absolute; left: 37px; top: 28px; border-left: 26px solid #FFF6C8; border-top: 17px solid transparent; border-bottom: 17px solid transparent; }
.wdo-video-play em { position: absolute; left: 0; right: 0; bottom: 9%; font-style: normal; font-size: .8em; letter-spacing: .4em; color: #FFF6DC; text-align: center; }
.wdo-song-meta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: .4em 2em; margin-top: 1.3em; }
.wdo-song-title { font-family: var(--serif); font-weight: 800; font-size: clamp(1.5em, 3.6vw, 2.2em); color: #FFF6DC; }

/* 寄り道 */
.wdo-more { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px; margin-top: 3em; }
.wdo-more a { display: grid; grid-template-columns: 104px 1fr; text-decoration: none; border: 1px solid rgba(154,122,30,.5); border-radius: 10px; overflow: hidden; background: #FFFAEC; color: #2A2116; transition: transform .2s, box-shadow .2s; min-height: 132px; }
.wdo-more a:hover { transform: translateY(-4px); box-shadow: 0 16px 30px rgba(42,33,22,.22); }
.wdo-more-img { background-size: cover; background-position: 50% 50%; background-color: #2A1F08; }
.wdo-more-body { padding: .9em 1.1em 1em; }
.wdo-more-tag { display: inline-block; font-size: .68em; letter-spacing: .2em; color: #7A5F12; border: 1px solid rgba(154,122,30,.6); padding: 0 .7em; line-height: 1.7; }
.wdo-more h3 { font-size: 1.14em; margin-top: .35em; }
.wdo-more p { font-size: .86em; line-height: 1.7; color: #4A3D2A; margin-top: .2em; }

/* 奥付 */
.wdo-spec { max-width: 760px; margin: 2.8em auto 0; border-top: 1px solid var(--line); }
.wdo-spec > div { display: grid; grid-template-columns: 7.5em 1fr; gap: 1.4em; padding: 1em .4em; border-bottom: 1px solid var(--line-dim); }
.wdo-spec dt { color: var(--gold); letter-spacing: .24em; font-size: .86em; padding-top: .12em; }
.wdo-spec dd { margin: 0; font-size: .98em; line-height: 1.8; }

/* 最後と足元 */
.wdo-last { position: relative; padding: 7.5em 18px 7em; text-align: center; overflow: hidden; }
.wdo-last-bg { position: absolute; inset: 0; background: url(/duel/official/hero-s.webp) 50% 50% / cover no-repeat; opacity: .34; }
.wdo-last-shade { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(11,9,7,.5), var(--ink) 78%); }
.wdo-foot { border-top: 1px solid var(--line-dim); padding: 2.2em 22px 3em; text-align: center; font-size: .84em; color: #8E8260; }
.wdo-foot-links { display: flex; flex-wrap: wrap; gap: .5em 1.8em; justify-content: center; }
.wdo-foot-links a { color: #D8CBA0; text-decoration: none; letter-spacing: .12em; }
.wdo-foot-links a:hover { color: var(--gold-hi); }
.wdo-foot-set { display: flex; flex-wrap: wrap; gap: 6px 18px; justify-content: center; margin: 1.6em 0 1.4em; }
.wdo-seg { display: inline-flex; border: 1px solid var(--line-dim); border-radius: 999px; overflow: hidden; }
.wdo-seg button { cursor: pointer; border: 0; background: none; color: #BBA86A; font-size: 12px; letter-spacing: .14em; padding: 5px 14px; }
.wdo-seg button.on { background: rgba(217,178,74,.22); color: var(--gold-hi); }

@keyframes wdo-rise { 0% { opacity: 0; transform: translateY(22px); } 100% { opacity: 1; transform: none; } }
@keyframes wdo-fade { 0% { opacity: 0; transform: scale(1.04); } 100% { opacity: 1; transform: none; } }
@keyframes wdo-ken { 0% { transform: scale(1.02); } 100% { transform: scale(1.1) translateY(-1.2%); } }
@keyframes wdo-sew { 0% { stroke-dashoffset: 900; } 100% { stroke-dashoffset: 0; } }
@keyframes wdo-drop { 0%, 100% { transform: scaleY(.3); opacity: .4; } 50% { transform: scaleY(1); opacity: 1; } }
@keyframes wdo-flip { 0% { transform: rotateY(-180deg) translateY(-26px) scale(.92); } 100% { transform: none; } }

@media (max-width: 860px) {
  .wdo-sec { padding: 4.6em 0 5em; }
  .wdo-nav { flex-wrap: wrap; gap: 0 10px; padding: 8px 12px 0; justify-content: space-between; }
  .wdo-nav-list { order: 3; flex: 0 0 100%; margin: 4px -12px 0; padding: 0 6px; border-top: 1px solid var(--line-dim); }
  .wdo-nav-list button { padding: 9px 10px 10px; }
  .wdo-hero { min-height: calc(100svh - 86px); }
  .wdo-logo { font-size: .96em; letter-spacing: .1em; }
  .wdo-nav-cta { padding: 7px 13px; }
  .wdo-hero-bg { background-image: url(/duel/official/hero-tall.webp); background-position: 50% 30%; }
  .wdo-hero-shade { background: linear-gradient(180deg, rgba(11,9,7,.35) 0%, rgba(11,9,7,.05) 26%, rgba(11,9,7,.74) 58%, var(--ink) 100%); }
  .wdo-hero-in { padding: 0 20px 4.4em; }
  .wdo-down { display: none; }
  .wdo-news a { grid-template-columns: auto auto 1fr; gap: .2em .9em; }
  .wdo-news-tag { padding: .1em .9em; }
  .wdo-news-text { grid-column: 1 / -1; }
  .wdo-cast { grid-template-columns: 1fr; gap: 1.8em; }
  .wdo-portrait { width: 100%; max-width: 300px; margin: 0 auto; }
  .wdo-cast-quote { min-height: 0; }
  .wdo-screens { grid-template-columns: 1fr 1fr; gap: 1.6em 1em; }
  .wdo-zero { grid-template-columns: 1fr 1fr; }
  .wdo-zero > div:nth-child(3) { border-left: 0; }
  .wdo-zero > div:nth-child(n+3) { border-top: 1px solid var(--line-dim); }
  .wdo-daily-grid { grid-template-columns: 1fr; }
  .wdo-spec > div { grid-template-columns: 5.6em 1fr; gap: 1em; }
}
@media (max-width: 520px) {
  .wdo-screens { grid-template-columns: 1fr; }
  .wdo-label::before, .wdo-label::after { width: 24px; }
  .wdo-more a { grid-template-columns: 88px 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .wdo *, .wdo *::after, .wdo *::before { animation-duration: .01s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; }
  .wdo-in { opacity: 1; transform: none; transition: none; }
}
`;

/** 画面に入ったら浮かび上がる */
function Rise({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = ref.current; if (!el) return;
        if (typeof IntersectionObserver === 'undefined') { el.classList.add('on'); return; }
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('on'); io.disconnect(); } }), { threshold: 0.1 });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return <div ref={ref} className={`wdo-in ${className}`} style={{ transitionDelay: `${delay}s` }}>{children}</div>;
}

/** 段の見出し */
function Head({ en, ja, title, lead }: { en: string; ja: string; title: React.ReactNode; lead?: React.ReactNode }) {
    return (
        <Rise>
            <p className="wdo-label">{ja}<i>{en}</i></p>
            <h2 className="wdo-h2">{title}</h2>
            {lead && <p className="wdo-lead">{lead}</p>}
        </Rise>
    );
}

/** 段と段の継ぎ目。金の糸の縫い目 */
function Seam({ paper = false }: { paper?: boolean }) {
    return (
        <div className="wdo-seam" aria-hidden>
            <svg viewBox="0 0 1200 22" preserveAspectRatio="none">
                <path d="M0 11 H1200" stroke={paper ? '#B8941E' : '#D9B24A'} strokeWidth="2.2" strokeDasharray="16 11" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
        </div>
    );
}

export default function WordDuelOfficial() {
    const scroller = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState('');
    const [allNews, setAllNews] = useState(false);
    const [cast, setCast] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [font, setFont] = useState<{ f: 'mincho' | 'gothic'; s: 0 | 1 | 2 }>({ f: 'mincho', s: 0 });
    const video = useRef<HTMLVideoElement>(null);

    // うしろのサイトが一緒に動かないようにする
    useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; }; }, []);

    // 書体と文字の大きさは、端末に覚えておく
    useEffect(() => { try { const v = JSON.parse(localStorage.getItem(FONT_KEY) || 'null'); if (v && (v.f === 'mincho' || v.f === 'gothic') && [0, 1, 2].includes(v.s)) setFont(v); } catch { /* 既定のまま */ } }, []);
    const setFontAnd = (patch: Partial<typeof font>) => setFont(cur => { const v = { ...cur, ...patch }; try { localStorage.setItem(FONT_KEY, JSON.stringify(v)); } catch { /* 覚えられないだけ */ } return v; });

    const go = (id: string) => {
        const el = document.getElementById(`wdo-${id}`);
        const sc = scroller.current;
        if (!el || !sc) return;
        sc.scrollTo({ top: id === 'top' ? 0 : topOf(el), behavior: 'smooth' });
        try { history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`); } catch { /* 番地が書けなくても動く */ }
    };

    // #news などを付けて開いたら、その段へ
    useEffect(() => {
        const id = location.hash.replace('#', '');
        if (!id || !NAV.some(n => n[0] === id)) return;
        // 上の段の絵や書体が届くと、段の位置が下へずれる。人が自分で動かすまで、何度か合わせ直す
        const sc = scroller.current;
        let hands = false;
        const stop = () => { hands = true; };
        sc?.addEventListener('wheel', stop, { passive: true });
        sc?.addEventListener('touchstart', stop, { passive: true });
        const fit = () => { const el = document.getElementById(`wdo-${id}`); if (!hands && el && sc) sc.scrollTop = topOf(el); };
        const ts = [60, 400, 1000, 1800, 3000].map(ms => window.setTimeout(fit, ms));
        return () => { ts.forEach(t => window.clearTimeout(t)); sc?.removeEventListener('wheel', stop); sc?.removeEventListener('touchstart', stop); };
    }, []);

    // 開いたまま番地だけ変わったとき(#draw を貼って Enter、戻るボタン)も、その段へ
    useEffect(() => {
        const on = () => {
            const id = location.hash.replace('#', '');
            const el = document.getElementById(`wdo-${id}`);
            if (id && el && scroller.current && NAV.some(n => n[0] === id)) scroller.current.scrollTo({ top: topOf(el), behavior: 'smooth' });
        };
        window.addEventListener('hashchange', on);
        return () => window.removeEventListener('hashchange', on);
    }, []);

    // いま見ている段を、目次に出す
    useEffect(() => {
        const sc = scroller.current; if (!sc) return;
        let raf = 0;
        const on = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const y = sc.scrollTop + sc.clientHeight * 0.35;
                let cur = '';
                for (const [id] of NAV) { const el = document.getElementById(`wdo-${id}`); if (el && el.offsetTop <= y) cur = id; }
                setActive(cur);
            });
        };
        sc.addEventListener('scroll', on, { passive: true });
        on();
        return () => { sc.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
    }, []);

    // スマホでは目次が横に流れる。いまの段の名前が、見える所に来るようにする
    const navList = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const list = navList.current; if (!list || !active) return;
        const b = list.querySelector('button.on') as HTMLElement | null;
        if (b) list.scrollTo({ left: b.offsetLeft - list.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    }, [active]);

    // 住人の絵を先に読んでおく
    useEffect(() => { CAST.forEach(c => { new Image().src = `/duel/story/${c.key}.webp`; }); }, []);

    const news = useMemo(() => (allNews ? DUEL_NEWS : DUEL_NEWS.slice(0, 4)), [allNews]);
    const who = CAST[cast];
    const rootStyle = { ['--ff' as string]: font.f === 'mincho' ? 'var(--serif)' : 'var(--sans)', fontSize: [16, 18, 20][font.s] } as React.CSSProperties;

    const newsLink = (href?: string) => {
        if (!href) return {};
        if (href.startsWith('#')) return { href, onClick: (e: React.MouseEvent) => { e.preventDefault(); go(href.slice(1)); } };
        return { href };
    };

    return (
        <div className="wdo" ref={scroller} style={rootStyle} id="wdo-top">
            <style>{CSS}</style>

            <nav className="wdo-nav" aria-label="目次">
                <button type="button" className="wdo-logo" onClick={() => go('top')}>WORD DUEL</button>
                <div className="wdo-nav-list" ref={navList}>
                    {NAV.map(([id, label]) => <button key={id} type="button" className={active === id ? 'on' : ''} onClick={() => go(id)}>{label}</button>)}
                </div>
                <a className="wdo-nav-cta" href={PLAY}>はじめる</a>
            </nav>

            {/* ── 表紙 ── */}
            <header className="wdo-hero">
                <div className="wdo-hero-bg" />
                <div className="wdo-hero-shade" />
                <div className="wdo-hero-in">
                    <p className="wdo-kicker">公式サイト</p>
                    <h1 className="wdo-title">WORD DUEL</h1>
                    <svg className="wdo-thread" viewBox="0 0 620 26" aria-hidden>
                        <path d="M2 14 C 60 2, 110 24, 170 13 S 280 2, 340 14 S 450 25, 510 12 S 590 6, 618 13" />
                    </svg>
                    <p className="wdo-sub">990の糸で紡ぐ物語</p>
                    <p className="wdo-genre">英単語カード対戦。990語を、遊びながら全部おぼえる。</p>
                    <div className="wdo-chips"><span>無料</span><span>広告なし</span><span>登録なし</span><span>ブラウザで遊べる</span></div>
                    <div className="wdo-hero-cta">
                        <a className="wdo-gold wdo-gold-lg" href={PLAY}>無料ではじめる</a>
                        <a className="wdo-link" href="/word-duel/10">先に、きょうの10問だけ解く ›</a>
                    </div>
                </div>
                <button type="button" className="wdo-down" onClick={() => go('news')}>下へ</button>
            </header>

            {/* ── 刷りたて ── */}
            <Seam />
            <section className="wdo-sec" id="wdo-news" aria-label="お知らせ">
                <div className="wdo-wrap">
                    <Rise><p className="wdo-label">刷りたて<i>NEWS</i></p></Rise>
                    <Rise delay={0.1}>
                        <ul className="wdo-news">
                            {news.map((n, i) => (
                                <li key={`${n.date}-${i}`}>
                                    <a {...newsLink(n.href)}>
                                        <span className="wdo-news-date">{n.date}</span>
                                        <span className={`wdo-news-tag t-${n.tag}`}>{n.tag}</span>
                                        <span className="wdo-news-text">{n.text}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                        {DUEL_NEWS.length > 4 && (
                            <button type="button" className="wdo-ghost wdo-more-btn" aria-expanded={allNews} onClick={() => setAllNews(v => !v)}>
                                {allNews ? '新しい4件だけにする' : `前のお知らせも見る(あと ${DUEL_NEWS.length - 4} 件)`}
                            </button>
                        )}
                    </Rise>
                </div>
            </section>

            {/* ── 住人 ── */}
            <Seam />
            <section className="wdo-sec" id="wdo-cast" style={{ background: 'linear-gradient(180deg, var(--ink), var(--ink2) 50%, var(--ink))' }}>
                <div className="wdo-wrap">
                    <Head ja="住人" en="CAST" title="画風のちがう世界が、ホチキスで留められた街。" lead="白黒映画のとなりに、絵本がある。住人は、自分の画風のまましゃべる。対戦の相手は、毎回ちがう。" />
                    <Rise>
                        <div className="wdo-cast">
                            <div className="wdo-portrait">
                                <span className="wdo-staple" />
                                <div key={who.key} style={{ backgroundImage: `url(/duel/story/${who.key}.webp)` }} role="img" aria-label={who.name} />
                            </div>
                            <div>
                                <div key={who.key} className="wdo-cast-info">
                                    <div className="wdo-cast-role">{who.role}</div>
                                    <div className="wdo-cast-name">{who.name}</div>
                                    <p className="wdo-cast-quote">{who.quote}</p>
                                </div>
                                <div className="wdo-cast-pick">
                                    {CAST.map((c, i) => <button key={c.key} type="button" className={i === cast ? 'on' : ''} aria-label={c.name} aria-pressed={i === cast} style={{ backgroundImage: `url(/duel/story/${c.key}.webp)` }} onClick={() => setCast(i)} />)}
                                </div>
                            </div>
                        </div>
                    </Rise>
                </div>
            </section>

            {/* ── 遊びかた ── */}
            <Seam paper />
            <section className="wdo-sec wdo-paper" id="wdo-play" style={{ background: 'var(--paper)', color: '#2A2116' }}>
                <div className="wdo-wrap">
                    <Head ja="遊びかた" en="GAME" title="知ってる言葉は、一撃で消える。" lead="残るのは、あなたが知らない言葉だけ。その20枚が、あなたの手札になる。" />
                    <div className="wdo-screens">
                        {SCREENS.map(([img, h, p], i) => (
                            <Rise key={img} delay={(i % 3) * 0.1} className="wdo-screen">
                                <img src={`/duel/lp/${img}.webp`} alt={h} loading="lazy" />
                                <h3><b>{String(i + 1).padStart(2, '0')}</b>{h}</h3>
                                <p>{p}</p>
                            </Rise>
                        ))}
                    </div>
                    <Rise><p className="wdo-lead" style={{ marginTop: '2.6em' }}><a href="/word-duel" style={{ color: '#7A5F12', fontWeight: 700 }}>どうして覚えられるのか、くわしい説明はこちら ›</a></p></Rise>
                </div>
            </section>

            {/* ── お代 ── */}
            <Seam paper />
            <section className="wdo-sec" id="wdo-free">
                <div className="wdo-wrap">
                    <Head ja="お代" en="FREE" title="お代は、いただいていない。" lead="名前もメールも聞かない。記録は、あなたの端末の中にだけ残る。学校で配られた端末でも、ブラウザを開けば動く。" />
                    <Rise>
                        <div className="wdo-zero">
                            <div><b>0<small>円</small></b><span>お代</span><i>いまは全部無料</i></div>
                            <div><b>0</b><span>広告</span><i>動画もバナーも出ない</i></div>
                            <div><b>0</b><span>登録</span><i>開いたら、すぐ始まる</i></div>
                            <div><b>990<small>枚</small></b><span>札</span><i>絵柄は全部ちがう</i></div>
                        </div>
                    </Rise>
                </div>
            </section>

            {/* ── 札を引く ── */}
            <Seam />
            <section className="wdo-sec" id="wdo-draw" style={{ background: 'linear-gradient(180deg, var(--ink), var(--ink2) 40%, var(--ink))' }}>
                <div className="wdo-wrap">
                    <Head ja="札を引く" en="DRAW" title="1日1枚、ここで引ける。" lead="本編と同じ札が出る。絵と、言葉と、その札の台詞。" />
                    <Rise><Daily /></Rise>
                </div>
            </section>

            {/* ── 主題歌 ── */}
            <Seam />
            <section className="wdo-sec" id="wdo-song">
                <div className="wdo-wrap">
                    <Rise><p className="wdo-label">主題歌<i>THEME SONG</i></p></Rise>
                    <Rise delay={0.1} className="wdo-song">
                        <div className="wdo-video">
                            {playing
                                ? <video ref={video} src="/duel/anthem/anthem.mp4" poster="/duel/anthem/poster.jpg" controls autoPlay playsInline />
                                : <button type="button" className="wdo-video-play" aria-label="主題歌の映像を再生する" onClick={() => setPlaying(true)}><span /><em>音が出ます</em></button>}
                        </div>
                        <div className="wdo-song-meta">
                            <div className="wdo-song-title">「990の糸」</div>
                            <p className="wdo-note">曲と映像、約40秒。はじめて開いた人には、対戦の前に流れる。</p>
                        </div>
                    </Rise>
                </div>
            </section>

            {/* ── 寄り道 ── */}
            <Seam paper />
            <section className="wdo-sec wdo-paper" id="wdo-more" style={{ background: 'var(--paper)', color: '#2A2116' }}>
                <div className="wdo-wrap">
                    <Head ja="寄り道" en="MORE" title="同じ990枚で、ほかの遊び。" lead="対戦する時間がない日は、こっちで。" />
                    <div className="wdo-more">
                        {MORE.map(([href, img, h, tag, p], i) => (
                            <Rise key={href} delay={(i % 3) * 0.08}>
                                <a href={href}>
                                    <div className="wdo-more-img" style={{ backgroundImage: `url(${img})` }} />
                                    <div className="wdo-more-body">
                                        <span className="wdo-more-tag">{tag}</span>
                                        <h3>{h}</h3>
                                        <p>{p}</p>
                                    </div>
                                </a>
                            </Rise>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 奥付 ── */}
            <Seam paper />
            <section className="wdo-sec" id="wdo-spec">
                <div className="wdo-wrap">
                    <Rise><p className="wdo-label">奥付<i>SPEC</i></p></Rise>
                    <Rise delay={0.1}>
                        <dl className="wdo-spec">
                            {SPEC.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                        </dl>
                    </Rise>
                </div>
            </section>

            {/* ── 最後 ── */}
            <section className="wdo-last">
                <div className="wdo-last-bg" />
                <div className="wdo-last-shade" />
                <Rise>
                    <div style={{ position: 'relative' }}>
                        <h2 className="wdo-h2">鞄は、まだ空だ。</h2>
                        <p className="wdo-lead">最初の10枚は、1分で終わる。</p>
                        <div style={{ marginTop: '1.8em' }}><a className="wdo-gold wdo-gold-lg" href={PLAY}>無料ではじめる</a></div>
                    </div>
                </Rise>
            </section>

            <footer className="wdo-foot">
                <div className="wdo-foot-links">
                    <a href={PLAY}>ゲームをはじめる</a>
                    <a href="/word-duel">くわしい説明</a>
                    <a href="/word-duel/10">きょうの10問</a>
                    <a href="/english/home">TONIO LAB</a>
                </div>
                <div className="wdo-foot-set">
                    <span className="wdo-seg" role="group" aria-label="書体">
                        <button type="button" className={font.f === 'mincho' ? 'on' : ''} onClick={() => setFontAnd({ f: 'mincho' })}>明朝</button>
                        <button type="button" className={font.f === 'gothic' ? 'on' : ''} onClick={() => setFontAnd({ f: 'gothic' })}>ゴシック</button>
                    </span>
                    <span className="wdo-seg" role="group" aria-label="文字の大きさ">
                        {(['標準', '大', '特大'] as const).map((l, i) => <button key={l} type="button" className={font.s === i ? 'on' : ''} onClick={() => setFontAnd({ s: i as 0 | 1 | 2 })}>{l}</button>)}
                    </span>
                </div>
                <div>WORD DUEL ・ TONIO LAB</div>
            </footer>
        </div>
    );
}
