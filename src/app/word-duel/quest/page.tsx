import type { Metadata } from 'next';
import PACK from '@/data/english/duel-words-toeic.json';
import { wordSpec, type WordCard } from '@/lib/duel';
import Quest, { type QC } from './Quest';

/**
 * WORD DUEL の旅のはじまり(TOEIC の単語RPG)。開いてから最初の3分だけ。
 *   相棒を1体えらぶ → 野生との1戦(これがレベル判定) → 相棒の必殺技に Part 5 の詠唱 → 出発点の土地
 * 判定の札はここで決めて渡す(990枚の箱をブラウザに送らない)。日ごとに入れ替わる。
 * 方針の台帳は iwasaki の claudedocs/word-duel-rpg-plan.md
 */
type W = WordCard & { band: number };
const ALL = (PACK as unknown as { cards: W[] }).cards;
const CARDS = ALL.filter(c => !c.extra);
const BANDS = [500, 600, 700, 800, 900];
const SITE = 'https://www.toniolab.com';

const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = <T,>(a: T[], r: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 3択のはずれは、同じ点数帯・同じ品詞から */
function toQC(c: W, r: () => number): QC {
    const inBand = CARDS.filter(x => x.band === c.band && x.id !== c.id && x.ja !== c.ja);
    const same = inBand.filter(x => x.pos === c.pos);
    const others = shuffle(same.length >= 2 ? same : inBand, r).slice(0, 2).map(x => x.ja);
    return { id: c.id, word: c.word, ja: c.ja, line: c.line, lineJa: c.lineJa, band: c.band, choices: [c.ja, ...others], spec: wordSpec(c, ALL.indexOf(c)) };
}

export const revalidate = 1800;   // 前は開くたびに作っていて、返事に2秒かかっていた。日替わりの札は 30分以内に入れ替わる
/** 初めての人は、この頁を描く前に 最初の頁へ送る。前は1度描いてから送っていて、白 → 黒 → 白 → 黒 と ちらついていた(2026-12-23 本人「一瞬変なの うつったり」) */
const GO = `try{var s=JSON.parse(localStorage.getItem('duel:quest:v1')||'null');if(!(s&&s.el&&s.start)&&!/[?&](old|reset)\\b/.test(location.search)){document.documentElement.style.visibility='hidden';location.replace('/word-duel/first')}}catch(e){}`;

const title = 'WORD MONSTERS | TOEIC L&R の単語RPG';
const description = '相棒と、TOEIC頻出990語の旅に出る。最初の1戦で、あなたの点数帯が決まる。登録なし・無料。';
export const metadata: Metadata = {
    title, description, robots: { index: false, follow: false },
    openGraph: { title, description, url: `${SITE}/word-duel/quest`, images: [{ url: `${SITE}/duel/lp/og-quest.jpg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE}/duel/lp/og-quest.jpg`] },
};

export default function QuestPage() {
    const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);   // 日本時間の0時で入れ替える
    const r = rngOf(day * 7919 + 17);
    // 判定の札: 点数帯ごとに2枚(名詞と形容詞。意味がはっきりしている語)
    const judge = BANDS.map(b => shuffle(CARDS.filter(c => c.band === b && (c.pos === 'noun' || c.pos === 'adjective')), r).slice(0, 2).map(c => toQC(c, r)));
    // 鞄を20枚に満たすための札(点数帯ごとの id だけ)
    const ids: Record<number, string[]> = {};
    for (const b of BANDS) ids[b] = shuffle(CARDS.filter(c => c.band === b), r).map(c => c.id);
    return <><style>{'html,body{background:#0B0907}'}</style><script dangerouslySetInnerHTML={{ __html: GO }} /><Quest judge={judge} ids={ids} /></>;
}
