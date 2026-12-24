'use client';
/**
 * 第3部「声の王」2話め「四十年おそい放送」(コオリノスケ)
 *
 * 王が 女王シジマの声で「今夜の海は、静かです」とうそをつき、三百せきの船が嵐へ向かう。海を凍らせて止められるのは、北の海の大将軍だけ。
 * 北の海では、声が凍って落ちる。大将軍は四十年前、空から落ちてきた凍った声を ひとつ、卵のように足にのせて守ってきた。とけたら、一度だけ鳴って消える。
 * 遊び = TOEIC Part 4(1人の話を聞く)。先に問いを読んでから放送を流し、聞こえたその場で選ぶ。言っていない事を選ぶと はじかれる。聞き分けるたびに 氷が割れる。
 * 最後は、その声を だれに聞かせるか。
 *
 * act 'open' = 嵐へ向かう船 → 放送3つ → 声をとかす → 名前。終わったら onWin / act 'after' = 女王が顔を上げる
 */
import { enLines, enName, LangChip, useKoeEn } from './koeEn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Skip } from './Koe';
import KoriScene, { FIRST, GENERAL, warmScene, type Scene } from './KoriScene';
import KoeTale from './KoeTale';
import { TALE, taleAt } from './KoeStory';
import type { Solo } from './solo';

/** 放送1つ。public/quest/listen.json の p34 と同じ形 */
export type Cast = { k: string; au: string; tr: string; qs: { q: string; c: string[]; a: number; n: string }[] };
/** 放送ごとの、使う問いと 答えを言っている所。public/quest/kori-cut.json。on = 話の始まり(秒) / i = 問いの番号 / at = 答えの文の [始まり, 終わり] / s = その文 */
type Cut = { on: number; q: { i: number; at: [number, number]; s: string }[] };
const ICE = '#8FDCFF', WARM = '#FFE2A8', PALE = '#F2FAFF', DIM = '#B4C6DC', INK = '#050B18';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';

/** やさしい → むずかしい の3組。1組から1つずつ出す */
const TIER = [['t10-p4-83-85', 't10-p4-89-91', 't10-p4-74-76'], ['t10-p4-86-88', 't10-p4-92-94', 't10-p4-77-79'], ['t10-p4-71-73', 't10-p4-80-82']];
/** 3つえらぶ。まだ出していないものを先に */
export const koriPick = (p34: Cast[], used: string[] = []) => TIER.map(ks => ks.map(k => ({ x: p34.find(p => p.k === k), r: Math.random() + (used.includes(k) ? 1 : 0) })).sort((a, b) => a.r - b.r)[0].x).filter((x): x is Cast => !!x);

type Who = 'narr' | 'kai' | 'kol' | 'isa' | 'moz' | 'kori' | 'gou' | 'shi' | 'old';
/** sc = 後ろの景色(かならずある) / art = 話す人を 景色の前に立たせる / word = 凍って落ちる言葉 / small = 小さな声 / fx = 音 */
type L = { k: Who; t: string; sc: Scene; art?: true; /** この行で見せたい 横の場所(0〜1) */ look?: number; word?: string; small?: true; fx?: 'thunder' | 'radio' | 'wind' | 'clink' | 'stand' | 'soft' | 'fall' | 'draw' | 'axe' | 'glow' | 'king' | 'turn' | 'step' | 'numb' | 'slide' | 'freeze' | 'fest' | 'sleep' | 'thin' };
const NAME: Record<Who, string> = { narr: '', kai: 'トワキ', kol: '瓶の配達人 コルリ', isa: '灯台の無線番 イサリ', moz: '音を狩る男 モズ', kori: '北の海の 大将軍', gou: '声の王', shi: 'シジマの声', old: '四十年前の シジマ' };
const ART: Partial<Record<Who, string>> = { kol: '/duel/koe/c01.webp', isa: '/duel/koe/c03.webp' };
const COL: Partial<Record<Who, string>> = { kai: '#B9C8FF', kori: ICE, gou: '#FFCB62', moz: '#FF8E9B', shi: '#C9D4FF', old: WARM };

const NIGHT: L[] = [
    { k: 'narr', t: '三百せきの船が、嵐へ 向かっていた。', sc: 'storm', fx: 'thunder' },
    { k: 'shi', t: '「今夜の海は、静かです。」', sc: 'storm', fx: 'radio' },
    { k: 'kol', t: '戻って！　その放送は、にせものだよ！', sc: 'boat', look: .48 },
    { k: 'narr', t: '呼んでも、とどかない。みんな、ラジオのほうを 信じていた。', sc: 'boat', look: .48 },
    { k: 'isa', t: '北へ行け。海を 止められるやつが、ひとりだけ いる。', sc: 'boat', look: .7, fx: 'radio' },
    { k: 'narr', t: '北の海は 寒すぎて、声が凍る。', sc: 'north', fx: 'wind' },
    { k: 'kai', t: 'さむっ。', sc: 'drop', look: .47, word: 'さむっ' , fx: 'clink' },
    { k: 'narr', t: '「さむっ」が凍って、足に 落ちた。', sc: 'drop', look: .47 },
    { k: 'kai', t: 'いてっ。', sc: 'drop', look: .47, word: 'いてっ', fx: 'clink' },
    { k: 'narr', t: '「いてっ」も、落ちた。', sc: 'drop', look: .47 },
    { k: 'kol', t: '……もう、しゃべらないで。', sc: 'drop', look: .6 },
];
const DOWN: L[] = [
    { k: 'narr', t: '氷の上に、大将軍が 立っていた。', sc: 'stand', fx: 'stand' },
    { k: 'narr', t: '四十年、一歩も 動いていない。', sc: 'stand' },
    { k: 'kai', t: '……寝てるのか？', sc: 'gate' },
    { k: 'kori', t: '起きている。', sc: 'gate', fx: 'soft' },
    { k: 'kol', t: '海を凍らせて！　船が、嵐に入っちゃう！', sc: 'gate' },
    { k: 'kori', t: 'ことわる。……放送は、もう 信じぬ。', sc: 'gate' },
    { k: 'kori', t: '聞いた事だけを 言え。言っていない事を 足したら、帰れ。', sc: 'gate' },
    { k: 'narr', t: 'モズだけが、下を 向いていた。', sc: 'boat', look: .74 },
    { k: 'isa', t: '放送は、先に 問いを読め。何を聞くか 決めてから、聞くんだ。', sc: 'gate', art: true },
];
/** 放送を1つ聞き分けるたびに 進む話。大将軍が、なぜ動かないか */
const MEM: L[][] = [
    [
        { k: 'narr', t: '氷が、割れた。大将軍が 口をひらく。', sc: 'gate' },
        { k: 'kori', t: 'あの夜、わしも ラジオを聞いていた。', sc: 'listen', fx: 'radio' },
        { k: 'shi', t: '「今夜の海は、静かです。」', sc: 'listen', look: .7 },
        { k: 'kori', t: 'だから、寝た。', sc: 'sleep', look: .47 },
        { k: 'narr', t: '遠くで、海が 光っていた。', sc: 'sleep', look: .72, fx: 'thunder' },
        { k: 'kori', t: '起きていれば、凍らせて 止められた。', sc: 'sunk', fx: 'wind' },
    ],
    [
        { k: 'narr', t: 'その朝。空から、なにかが 落ちてきた。', sc: 'fall', fx: 'fall' },
        { k: 'kori', t: '声だった。凍った、だれかの声だ。', sc: 'fall' },
        { k: 'kori', t: 'とけたら、一度だけ鳴って 消える。……だれも聞いていないのに、鳴らせるか。', sc: 'fall' },
        { k: 'narr', t: 'だから、足の上に のせた。', sc: 'feet', fx: 'glow' },
        { k: 'kai', t: '……四十年、ずっと？', sc: 'feet' },
        { k: 'kori', t: '寝ていない。', sc: 'feet' },
    ],
    [
        { k: 'kori', t: 'ひとつ、聞く。あの夜の原稿を 書いたのは、だれだ。', sc: 'ask', look: .42, fx: 'draw' },
        { k: 'narr', t: 'だれも、答えなかった。', sc: 'ask', look: .6 },
        { k: 'moz', t: 'おれだ。', sc: 'ask', look: .7 },
        { k: 'narr', t: '斧が、落ちた。', sc: 'axe', fx: 'axe' },
        { k: 'narr', t: '……モズの、すぐ横に。', sc: 'axe' },
        { k: 'kori', t: '四十年、寝られなかったぞ。', sc: 'axe' },
        { k: 'moz', t: '……おれもだ。', sc: 'axe', look: .68 },
    ],
];
const LAST: L[] = [
    { k: 'narr', t: '足の上の声は、まだ とけていなかった。', sc: 'voice', fx: 'glow' },
    { k: 'kol', t: 'この声……シジマだ。本物の。', sc: 'voice' },
    { k: 'moz', t: '……それを返せば、あの人は また しゃべれる。', sc: 'voice' },
    { k: 'narr', t: '船の先頭が、嵐に 入った。', sc: 'storm', fx: 'thunder' },
    { k: 'kori', t: '鳴るのは、一度だけだ。', sc: 'voice' },
];
const LIE: L[] = [
    { k: 'moz', t: '……返したい。四十年、それだけ 考えてた。', sc: 'voice' },
    { k: 'narr', t: '氷の中で、シジマは 叫んでいた。', sc: 'voice', fx: 'glow' },
    { k: 'moz', t: '……ちがう。この声、船に 言ってるんだ。', sc: 'voice' },
];
const OPEN: L[] = [
    { k: 'narr', t: 'モズが、両手で とかした。', sc: 'melt', fx: 'glow' },
    { k: 'narr', t: '声を集めてきた男が、はじめて 声を手放した。', sc: 'melt' },
];
const MEET: L[] = [
    { k: 'old', t: '「今夜の海は、荒れます！　みんな、戻って！」', sc: 'sky' },
    { k: 'narr', t: '四十年おそい放送が、間に合った。', sc: 'turn', fx: 'turn' },
    { k: 'gou', t: '……もどるな。', sc: 'wave', fx: 'king' },
    { k: 'kori', t: '待っていたぞ。四十年。', sc: 'step', fx: 'step' },
    { k: 'narr', t: '大将軍が、一歩 ふみ出した。', sc: 'step' },
    { k: 'narr', t: '……足が、しびれていた。', sc: 'step', fx: 'numb' },
    { k: 'narr', t: 'そのまま、腹で すべった。', sc: 'slide', fx: 'slide' },
    { k: 'narr', t: '海が、止まった。', sc: 'freeze', fx: 'freeze' },
    { k: 'kai', t: '……すげえ。あんた、名前は？', sc: 'freeze' },
    { k: 'kori', t: 'われこそは、北の海を守ること 四十年、氷河の大——', sc: 'gate' },
    { k: 'kai', t: '長い。', sc: 'gate' },
];
const BACK: L[] = [
    { k: 'narr', t: '朝。三百せきの船が、氷の上で 朝めしを食っていた。', sc: 'morning', fx: 'fest' },
    { k: 'kori', t: '礼は、いらぬ。', sc: 'morning', look: .46 },
    { k: 'narr', t: 'おかわりは、五杯した。', sc: 'morning', fx: 'fest' },
    { k: 'narr', t: '夜になった。大将軍は、まだ 起きていた。', sc: 'gate' },
    { k: 'kori', t: '……放送を 聞かぬと、寝られぬ。', sc: 'gate' },
    { k: 'narr', t: 'モズが、マイクの前に 座った。', sc: 'mic', look: .46, fx: 'radio' },
    { k: 'moz', t: '「今夜の海は、静かです。」', sc: 'mic' },
    { k: 'narr', t: 'こんどは、ほんとうだった。', sc: 'asleep', fx: 'sleep' },
    { k: 'narr', t: '大将軍は、四十年ぶりに 寝た。', sc: 'asleep' },
    { k: 'narr', t: '立ったまま。', sc: 'asleep' },
];
const AFTER: L[] = [
    { k: 'narr', t: '音のない国で、女王が 顔を上げた。', sc: 'window', fx: 'soft' },
    { k: 'narr', t: '聞こえたのは、四十年前の 自分の声だった。', sc: 'window' },
    { k: 'narr', t: 'だれかが、まだ 聞いていた。', sc: 'window', fx: 'glow' },
    { k: 'narr', t: '女王は、返事をしようと 口をあけた。', sc: 'window' },
    { k: 'gou', t: 'それは、もう わたしの声だ。', sc: 'grip', fx: 'king' },
    { k: 'narr', t: '王が、島じゅうの耳を ふさぐほど 吠えた。その声の、いちばん下で。', sc: 'grip' },
    { k: 'shi', t: '……たすけて。', sc: 'fox', small: true, fx: 'thin' },
    { k: 'narr', t: '聞こえたのは、島で いちばん耳のいい 狐だけだった。', sc: 'fox' },
];

const CSS = `
@keyframes kr-say{0%{opacity:0;transform:scale(.5)}14%{opacity:1;transform:scale(1.06)}24%{transform:none}76%{opacity:1}100%{opacity:0;transform:scale(1.16)}}
@keyframes kr-shake{0%,100%{transform:none}14%{transform:translate(-7px,2px)}34%{transform:translate(6px,-2px)}56%{transform:translate(-4px,1px)}78%{transform:translate(2px,0)}}
@keyframes kr-ice{0%{opacity:0;letter-spacing:.34em;filter:blur(14px)}100%{opacity:1;letter-spacing:.02em;filter:none}}
@keyframes kr-hit{0%{background:#EFFBFF;color:#0A2A4A;transform:scale(1.03)}100%{}}
@keyframes kr-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.kr-c{display:block;width:100%;min-height:46px;margin:0 0 7px;padding:6px 14px;border-radius:12px;border:1.5px solid rgba(143,220,255,.42);background:linear-gradient(180deg,rgba(26,60,100,.86),rgba(9,24,48,.94));color:${PALE};font-size:16px;line-height:1.3;font-weight:700;text-align:left;font-family:inherit;cursor:pointer;transition:border-color .15s,opacity .2s,transform .1s;animation:kr-in .3s both}
.kr-c:active{transform:scale(.98)}
.kr-c:disabled{cursor:default;border-color:rgba(143,220,255,.22)}
.kr-c[data-x="1"]{opacity:.34;text-decoration:line-through;pointer-events:none}
.kr-go{min-height:52px;padding:0 30px;border-radius:99px;border:0;background:linear-gradient(180deg,#F0FBFF,#7CC9F5);color:#06213F;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 28px rgba(110,200,255,.5)}
.kr-ask{flex:1;min-width:0;min-height:68px;padding:0 6px;border-radius:16px;border:1.5px solid rgba(255,226,168,.65);background:rgba(8,20,40,.88);color:${PALE};font-weight:900;font-size:19px;letter-spacing:.5px;font-family:${serif};cursor:pointer}
.kr-ask:active{transform:scale(.97)}
.kr-ask[data-x="1"]{opacity:.35;text-decoration:line-through;pointer-events:none}
.kr-sub{min-height:44px;padding:0 14px;border:0;background:none;color:${ICE};font-size:14px;font-weight:700;font-family:inherit;cursor:pointer}
.kr-go:focus-visible,.kr-c:focus-visible,.kr-ask:focus-visible,.kr-sub:focus-visible{outline:3px solid ${WARM};outline-offset:2px}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-kori-panel]{max-height:97%!important}}
`;

/** 会話の1行。タップで送る */
function Talk({ list: raw, onLine, onEnd }: { list: L[]; onLine: (l: L, i: number) => void; onEnd: () => void }) {
    const en = useKoeEn();
    const list = useMemo(() => enLines(raw, en).map(x => ({ ...x, t: x.t.replace(/([。！？　])……/g, '$1\u200B……').replace(/……(?=.)/g, '……\u2060') })), [raw, en]);   // 「……」のすぐあとで行を折らない
    const [i, setI] = useState(0), [n, setN] = useState(0), l = list[i], art = l.art && ART[l.k];
    const full = useRef(l.t.length); useEffect(() => { full.current = l.t.length; });   // 字送りは いまの文の長さまで(英語に切りかわった時、最初に描いた日本語の字数で 止まらないように)
    useEffect(() => { setN(0); onLine(l, i); const t = window.setInterval(() => setN(v => (v >= full.current ? v : v + 1)), l.k === 'gou' ? 90 : l.k === 'kori' ? 52 : 34); return () => window.clearInterval(t); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps
    const run = n < l.t.length, king = l.k === 'gou', gen = l.k === 'kori', voice = l.k === 'shi' || l.k === 'old', deep = king || gen || voice;
    const tap = useCallback(() => { if (n < l.t.length) setN(l.t.length); else if (i + 1 < list.length) { setN(0); setI(i + 1); } else onEnd(); }, [i, l, n, list.length, onEnd]);
    useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) tap(); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [tap]);
    return (
        <div data-koe-line={i} data-koe-who={l.k} onClick={tap} style={{ position: 'absolute', inset: 0, cursor: 'pointer', overflow: 'hidden' }}>
            <LangChip ja={(l as { ja?: string }).ja} />
            {art && <img key={art + l.sc} data-koe-art src={art} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: 'max(150px, 19vh)', height: 'min(64vh, 620px)', maxWidth: '96%', objectFit: 'contain', objectPosition: '50% 100%', filter: 'brightness(.86) saturate(.9) drop-shadow(0 0 20px rgba(110,190,255,.6))', animation: 'ko-side .7s cubic-bezier(.2,.8,.3,1) both' }} />}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '96px 24px calc(env(safe-area-inset-bottom) + 30px)', background: 'linear-gradient(180deg, rgba(5,11,24,0), rgba(5,11,24,.8) 44%, #050B18)', textAlign: 'center' }}>
                <div style={{ maxWidth: 640, margin: '0 auto', minHeight: 122 }}>
                    <div style={{ height: 24, fontSize: 12.5, fontWeight: 900, letterSpacing: 2, color: COL[l.k] || ICE, textShadow: '0 1px 6px #000' }}>{enName(NAME[l.k], en)}</div>
                    <div data-koe-text style={{ fontFamily: deep ? serif : undefined, fontSize: king ? 'clamp(28px, 3vw + 16px, 50px)' : l.small ? 15 : `clamp(${deep ? 20 : 17}px, 1.6vw + ${deep ? 11 : 8}px, ${deep ? 28 : 23}px)`, lineHeight: king ? 1.5 : 1.8, fontWeight: deep ? 900 : 700, color: king ? '#FFE3A0' : gen ? '#D8F3FF' : l.k === 'old' ? '#FFF2CE' : l.k === 'shi' ? '#E4EAFF' : PALE, textShadow: king ? '0 0 26px #FF9A2E, 0 3px 0 #3A1206' : gen ? '0 0 18px rgba(90,190,255,.9), 0 2px 8px #000' : l.k === 'old' ? '0 0 20px rgba(255,200,90,.9), 0 2px 8px #000' : l.k === 'shi' ? '0 0 16px #8FA6FF, 0 2px 8px #000' : '0 2px 10px #000, 0 0 3px #000', wordBreak: 'keep-all', overflowWrap: 'anywhere', textWrap: 'balance' }}>
                        {l.t.slice(0, n)}<span style={{ opacity: 0 }}>{l.t.slice(n)}</span>
                    </div>
                </div>
                <div style={{ height: 14, fontSize: 11, color: ICE, opacity: run ? 0 : 1, animation: 'ko-hint 1.4s ease-in-out infinite' }}>▼</div>
            </div>
        </div>
    );
}
/** 放送の形。流れた所まで光る。答えたあとは、答えを言っていた所が 金色になる */
const BARS = 48;
const Wave = ({ h, at, gold }: { h: number[]; at: number; gold?: [number, number] }) => <div aria-hidden data-kori-wave={at.toFixed(2)} style={{ display: 'flex', alignItems: 'center', gap: 2, height: 30, margin: '0 2px' }}>{h.map((v, i) => { const p = i / BARS, g = !!gold && p >= gold[0] - .01 && p <= gold[1]; return <i key={i} style={{ flex: 1, height: `${12 + v * 88}%`, borderRadius: 2, background: g ? '#FFD36B' : p < at ? '#A6E6FF' : 'rgba(143,200,240,.28)', boxShadow: g ? '0 0 8px rgba(255,200,90,.8)' : undefined, transition: 'background .2s' }} />; })}</div>;

type St = 'night' | 'title' | 'down' | 'trial' | 'mem' | 'last' | 'ask' | 'lie' | 'open' | 'shout' | 'meet' | 'name' | 'back' | 'after' | 'end' | /** 続きの話(KoeTale)。狐のもとへ行く所から、声の国のおわりまで */ 'tale';
export default function Kori({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, onGot, solo, soloTaleKey }: {
    /** 続きの話で 仲間になった子 */ onGot?: (id: string) => void;
    auto?: boolean; act: 'open' | 'after'; /** 嵐の夜の話を もう見た人は、大将軍の前から */ skipNight?: boolean;
    /** 放送を3つ(koriPick で選ぶ) */ draw: () => Promise<Cast[]>;
    onSeen: () => void; onUsed: (ks: string[]) => void; /** 1回で聞き取れた問いの数(0〜6) */ onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話へ */ onNext?: () => void;
    /** true のあいだ、旅の曲を止める */ setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から 1本道で遊ぶ時だけ渡す。渡さなければ いままでと同じ動き。渡すと、終わりの画面から 中の続きの話(旅の鍵に書く)へは入らず、onNext(無ければ onAfter)を呼ぶ */ solo?: Solo;
    /** 別の入口が 続きの話の読んだ所を置く鍵。solo の時だけ見る。終わりのボタンの字が ここを読む(省くと まだ読んでいない人の字になる。旅の鍵は見ない) */ soloTaleKey?: string;
}) {
    const [st, setSt] = useState<St>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [ph, setPh] = useState<'wait' | 'run' | 'done'>('wait'), [qs, setQs] = useState<Cast[]>([]), [cuts, setCuts] = useState<Record<string, Cut>>({}), [gi, setGi] = useState(0), [qi, setQi] = useState(0), [out, setOut] = useState<number[]>([]), [no, setNo] = useState(0), [got, setGot] = useState(0), [once, setOnce] = useState(0);
    const [err, setErr] = useState(false), [lit, setLit] = useState(false), [line, setLine] = useState<L | null>(null), [at, setAt] = useState(0), [on, setOn] = useState(false), [lied, setLied] = useState(false), [hs, setHs] = useState<Record<string, number[]>>({});
    const x = qs[gi], cut = x && cuts[x.k], qc = cut?.q[qi], q = qc && x.qs[qc.i], thaw = st === 'trial' || (st === 'mem' && gi < 3) ? Math.min(6, got) : st === 'down' || st === 'night' ? 0 : 6;
    const ac = useRef<AudioContext | null>(null), bufs = useRef<Record<string, AudioBuffer>>({}), playing = useRef<{ s: AudioBufferSourceNode; k: string; t0: number } | null>(null);
    /** 続きの話を どこまで読んだか(0 = まだ)。別の入口(solo)は 旅の鍵を読まない。自分の鍵を渡されていれば それを読む */
    const [read] = useState(() => !solo ? taleAt() : soloTaleKey ? taleAt(soloTaleKey) : 0);
    /** 別の入口へ返す答え(solo.onAnswer)の覚え。qk = いまの問いの鍵「放送の k # その放送の中の問いの番号(kori-cut の i)」/ tried = もう答えた鍵 / rep = 放送ごとの、流し直した回数 */
    const qk = x && qc ? `${x.k}#${qc.i}` : '', tried = useRef(new Set<string>()), rep = useRef<Record<string, number>>({});

    useEffect(() => {
        let live = true; warmScene(act === 'after'); const im = (s: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; });
        void Promise.race([im(act === 'after' ? '/duel/kori/window.webp' : FIRST), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (live) setLit(true); }); if (act === 'open') void im(ART.isa as string);
        sndWarm(['click', 'tick', 'stomp', 'chime', 'weak', 'rumble', 'ice-cast', 'ice-hit', 'shatter', 'thunder-hit', 'level', 'sky-cast', 'super', 'wind', 'pop', 'crit', 'whoosh-l', 'slash', 'splash', 'heal', 'zap']);
        return () => { live = false; };
    }, [act]);
    useEffect(() => { setQuiet(st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); try { playing.current?.s.stop(); } catch { /* もう止まっている */ } void ac.current?.close().catch(() => 0); }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try {
            const [d, c] = await Promise.all([draw(), fetch('/quest/kori-cut.json').then(r => r.json())]), three = d.slice(0, 3), w: Record<string, number[]> = {}; if (three.length < 3) throw new Error('p4');
            await Promise.all(three.map(async y => {
                const r = await fetch(y.au); if (!r.ok) throw new Error(y.au); const b = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer()); bufs.current[y.k] = b;
                const a = b.getChannelData(0), s0 = Math.floor((c[y.k] as Cut).on * b.sampleRate), n = Math.floor((a.length - s0) / BARS), h = Array.from({ length: BARS }, (_, i) => { let m = 0; for (let j = 0; j < n; j += 16) m += Math.abs(a[s0 + i * n + j]); return m / (n / 16); }), top = Math.max(...h) || 1; w[y.k] = h.map(v => v / top);
            }));
            setCuts(c); setHs(w); setQs(three);
        } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !auto && !first.current) { first.current = true; void load(); } }, [act, auto, load]);

    // ── 放送 ──
    const stop = () => { const p = playing.current; playing.current = null; setOn(false); if (p) try { p.s.stop(); } catch { /* 終わっている */ } };
    const play = (y: Cast, from: number, to?: number, wait = 0) => {
        stop(); const b = bufs.current[y.k]; if (!b) return;
        if (!ac.current) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac.current = new C(); }
        const c = ac.current; void c.resume(); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); from = Math.max(0, from); const me = { s, k: y.k, t0: c.currentTime + wait - from };
        s.onended = () => { if (playing.current === me) { playing.current = null; setOn(false); } }; playing.current = me; setOn(true); s.start(c.currentTime + wait, from, Math.max(.1, (to ?? b.duration) - from));
    };
    const span = (y: Cast, sec: number) => { const b = bufs.current[y.k], o = cuts[y.k]?.on || 0; return b ? Math.max(0, Math.min(1, (sec - o) / (b.duration - o))) : 0; };
    const spanRef = useRef(span); spanRef.current = span;
    useEffect(() => { if (st !== 'trial' || !on || !x) return; const t = window.setInterval(() => { const p = playing.current; if (p && ac.current) setAt(spanRef.current(x, ac.current.currentTime - p.t0)); }, 90); return () => window.clearInterval(t); }, [st, on, x]);

    const hear = () => { if (!x || !cut) return; setOut([]); setNo(0); setAt(0); setPh('run'); snd('click', 0, { vol: .8 }); play(x, cut.on - .25, undefined, .4); };
    /** 2つめの問いは、1つめの答えのあとから流し直す */
    const again = () => { if (!x || !cut) return; if (solo?.onAnswer) rep.current[x.k] = (rep.current[x.k] || 0) + 1; setNo(0); play(x, qi ? cut.q[0].at[1] : cut.on - .25, undefined, .2); };
    /** 選んだ答えを 別の入口へ1つ返す(solo.onAnswer がある時だけ)。氷と放送を進めたあとに呼ぶので、入口の側で こけても 遊びは止まらない。auto と「とばす」は choose を通らないので 呼ばれない。replay は その放送を流し直した回数(1つめの問いの間に流し直した分も、2つめの問いに数える。同じ音声を もう一度聞いているので) */
    const tell = (ok: boolean) => { if (!solo?.onAnswer || !qk) return; const fresh = !tried.current.has(qk); tried.current.add(qk); solo.onAnswer({ k: qk, ok, first: fresh, replay: rep.current[x.k] || 0 }); };
    const choose = (i: number) => {
        if (ph !== 'run' || !q || !x || !cut || out.includes(i) || i >= q.c.length) return;
        if (i !== q.a) { setOut([...out, i]); setNo(v => v + 1); snd('stomp', 0, { vol: .8, rate: .7 }); snd('weak', 90, { vol: .4 }); tell(false); return; }   // はじかれる。放送は止めない。負けは無い
        if (!out.length) setOnce(v => v + 1); setGot(v => v + 1); setNo(0); setOut([]); snd('ice-hit', 0, { vol: .8 }); snd('shatter', 80, { vol: .8 }); snd('chime', 260, { vol: .6 });
        if (qi + 1 < cut.q.length) setQi(qi + 1); else { setPh('done'); setQi(0); play(x, cut.q[0].at[0] - .12, cut.q[0].at[1] + .12, .9); }
        tell(true);
    };
    /** 答えの頁: 1つめ → 2つめ → 続きの話 */
    const turn = () => { if (!x || !cut) return; if (qi + 1 < cut.q.length) { setQi(qi + 1); snd('click', 0, { vol: .6 }); play(x, cut.q[qi + 1].at[0] - .12, cut.q[qi + 1].at[1] + .12, .35); } else toMem(); };
    const toMem = () => { stop(); setNo(0); setSt('mem'); };
    const memEnd = useCallback(() => { if (gi + 1 < 3) { setGi(gi + 1); setQi(0); setOut([]); setAt(0); setPh('wait'); setSt('trial'); } else { if (qs.length) onUsed(qs.map(y => y.k)); setSt('last'); } }, [gi, onUsed, qs]);
    const pass = () => { setGot((gi + 1) * 2); toMem(); };
    const answer = (yes: boolean) => { if (st !== 'ask') return; if (!yes) { setLied(true); setSt('lie'); return; } snd('chime', 0, { vol: .7 }); setSt('open'); };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 1300); return () => window.clearTimeout(t); }, [auto, st, gi]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (e.repeat || (e.key === 'Enter' && e.target instanceof HTMLButtonElement) || st !== 'trial' || !q) return;
        const i = Math.max('abcd'.indexOf(e.key.toLowerCase()), '1234'.indexOf(e.key));
        if (i >= 0 && e.key.length === 1) choose(i); else if (e.key === 'Enter') { if (ph === 'wait') hear(); else if (ph === 'done') turn(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    const onLine = useCallback((l: L) => {
        setLine(l); const f = l.fx; if (!f) return;
        if (f === 'thunder') { snd('thunder-hit', 150, { vol: .7, rate: .8 }); snd('rumble', 500, { vol: .9, rate: .7 }); }
        if (f === 'radio') { snd('click', 0, { vol: .8, rate: .7 }); snd('tick', 240, { vol: .6 }); }
        if (f === 'wind') snd('wind', 0, { vol: .6, rate: .7 });
        if (f === 'clink') { snd('ice-cast', 250, { vol: .5, rate: 1.4 }); snd('ice-hit', 1420, { vol: .8, rate: 1.3 }); snd('pop', 1420, { vol: .6 }); }
        if (f === 'stand') { snd('super', 200, { vol: .8, rate: .7 }); snd('rumble', 350, { vol: .8, rate: .6 }); snd('wind', 700, { vol: .6, rate: .6 }); }
        if (f === 'soft') snd('stomp', 200, { vol: .5, rate: .6 });
        if (f === 'fall') { snd('sky-cast', 0, { vol: .5, rate: 1.2 }); snd('chime', 900, { vol: .4 }); }
        if (f === 'glow') { snd('heal', 0, { vol: .5 }); snd('chime', 380, { vol: .4 }); }
        if (f === 'draw') { snd('slash', 0, { vol: .7, rate: .7 }); snd('ice-cast', 160, { vol: .6 }); }
        if (f === 'axe') { snd('crit', 100, { vol: 1, rate: .7 }); snd('ice-hit', 140, { vol: 1, rate: .7 }); snd('shatter', 260, { vol: 1 }); snd('rumble', 380, { vol: 1, rate: .6 }); }
        if (f === 'king') { snd('super', 150, { vol: 1, rate: .55 }); snd('rumble', 420, { vol: 1, rate: .55 }); }
        if (f === 'turn') { snd('level', 200, { vol: .9 }); snd('splash', 500, { vol: .5, rate: .8 }); }
        if (f === 'step') { snd('ice-cast', 0, { vol: 1, rate: .7 }); snd('super', 200, { vol: .9, rate: .8 }); }
        if (f === 'numb') { snd('zap', 0, { vol: .4, rate: 1.3 }); snd('pop', 420, { vol: .5 }); }
        if (f === 'slide') { snd('stomp', 0, { vol: 1 }); snd('whoosh-l', 200, { vol: 1 }); snd('wind', 420, { vol: .8, rate: 1.3 }); }
        if (f === 'freeze') { snd('crit', 0, { vol: 1, rate: .6 }); snd('ice-hit', 60, { vol: 1, rate: .55 }); snd('shatter', 420, { vol: .5, rate: .7 }); }
        if (f === 'fest') snd('pop', 200, { vol: .5 });
        if (f === 'sleep') { snd('heal', 300, { vol: .5, rate: .8 }); }
        if (f === 'thin') snd('chime', 200, { vol: .22, rate: 1.5 });
    }, []);
    useEffect(() => {
        if (st === 'title') { snd('ice-cast', 0, { vol: .8, rate: .7 }); snd('wind', 300, { vol: .5, rate: .6 }); } if (st === 'name') { snd('ice-hit', 0, { vol: .9 }); snd('level', 260, { vol: .8 }); }
        if (st !== 'shout') return; snd('shatter', 0, { vol: .9 }); snd('sky-cast', 120, { vol: 1 }); snd('super', 300, { vol: .9, rate: .8 }); const t = window.setTimeout(() => setSt('meet'), 2700); return () => window.clearTimeout(t);
    }, [st]);
    const toDown = useCallback(() => { onSeen(); setSt('down'); }, [onSeen]);

    const TALK: Partial<Record<St, [L[], () => void]>> = {
        night: [NIGHT, () => setSt('title')], down: [DOWN, () => setSt('trial')], mem: [MEM[gi], memEnd], last: [LAST, () => setSt('ask')], lie: [LIE, () => setSt('ask')], open: [OPEN, () => setSt('shout')], meet: [MEET, () => setSt('name')],
        back: [BACK, () => onWin(once)], after: [AFTER, () => { snd('chime', 0, { vol: .5 }); setSt('end'); }],
    }, now = TALK[st];
    const scene: Scene = st === 'title' ? 'title' : st === 'trial' ? 'gate' : st === 'name' ? 'back' : st === 'ask' ? 'call' : st === 'shout' ? 'sky' : st === 'end' ? 'fox' : line?.sc ?? now?.[0][0].sc ?? 'storm';
    const box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const, small = { wordBreak: 'auto-phrase', textWrap: 'balance' } as unknown as React.CSSProperties, ib = { display: 'inline-block' } as const;
    const gold = x && qc ? [span(x, qc.at[0]), span(x, qc.at[1])] as [number, number] : undefined;

    return (
        <div className="ko-root" data-kori={st} data-ph={ph} data-look={gi} data-qi={qi} data-q={x?.k} style={{ position: 'fixed', inset: 0, zIndex: 92, background: INK, color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            {(st !== 'night' || lit) && <div key={no ? `n${no}` : 'n'} style={{ ...box, animation: no ? 'kr-shake .42s both' : undefined }}><KoriScene key={scene} sc={scene} v={{ thaw, hit: got, no: no > 0, side: !!now && !!line?.art, trial: st === 'trial', lift: ph === 'done', look: now ? line?.look : undefined, word: now ? line?.word : undefined }} /></div>}
            {now && (st !== 'night' || lit) && <Talk key={st + (st === 'mem' ? gi : '')} list={now[0]} onLine={onLine} onEnd={now[1]} />}

            {st === 'title' && (
                <button data-kori-title onClick={toDown} style={{ ...box, border: 0, background: 'none', color: PALE, cursor: 'pointer', fontFamily: serif, padding: 0 }}>
                    <span style={{ position: 'absolute', left: 0, right: 0, top: '30%' }}>
                        <span style={{ display: 'block', fontSize: 'clamp(14px, 3.6vw, 20px)', letterSpacing: '.5em', textIndent: '.5em', fontWeight: 700, color: '#D5EFFF', textShadow: '0 1px 8px #000', animation: 'ko-in 1.2s .2s both' }}>{solo?.part || '声の王　二'}</span>
                        <span style={{ display: 'block', marginTop: 12, fontSize: 'clamp(50px, 15.4vw, 128px)', lineHeight: 1.28, fontWeight: 900, textShadow: '0 0 34px #4FB4FF, 0 0 80px #2F86E8, 0 4px 0 #06203F', animation: 'kr-ice 1.5s .5s both' }}><span style={ib}>四十年</span><span style={ib}>おそい放送</span></span>
                        <span style={{ display: 'block', marginTop: 22, fontSize: 11, color: ICE, animation: 'ko-in .8s 2s both' }}>▼</span>
                    </span>
                </button>
            )}

            {!auto && st === 'trial' && !solo?.noSkip && <Skip on={pass} />}
            {st === 'trial' && !auto && (
                <div data-kori-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '74%', overflowY: 'auto', padding: '34px 16px calc(env(safe-area-inset-bottom) + 10px)', background: 'linear-gradient(180deg, rgba(5,11,24,0), rgba(5,11,24,.86) 14%, #050B18 40%)' }}>
                    <div style={{ maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
                        {!x && !err && <p style={{ fontSize: 14, color: DIM, margin: '40px 0 60px' }}>大将軍が、ラジオを つけている</p>}
                        {err && <div style={{ margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>放送が、うまく届かなかった。</p><button className="kr-go" onClick={() => void load()}>もう一度</button></div>}
                        {x && q && !err && ph !== 'done' && (<>
                            <p data-kori-tell style={{ margin: '0 0 6px', minHeight: 32, fontFamily: serif, fontSize: 18, lineHeight: '32px', fontWeight: 900, color: no ? '#FFB9C2' : '#D8F3FF', textShadow: `0 0 16px ${no ? 'rgba(255,80,110,.8)' : 'rgba(90,190,255,.9)'}, 0 1px 5px #000` }}>{no ? '「言っていない。」' : ph === 'wait' ? ['先に、問いを読む。', '「つぎの放送だ。」', '「最後の、放送だ。」'][gi] : !on ? '「もう一度、流すか。」' : qi ? '「その つぎは？」' : '聞こえたら、すぐ選ぶ。'}</p>
                            <Wave h={hs[x.k] || []} at={at} />
                            <p data-kori-q key={`q${qi}`} style={{ margin: '8px 0 9px', minHeight: 44, display: 'flex', alignItems: 'center', fontSize: 17, lineHeight: 1.3, fontWeight: 800, textAlign: 'left', animation: 'kr-in .3s both' }}>{q.q}</p>
                            {q.c.map((c, i) => <button key={`${qi}-${i}`} data-kori-c={i} data-x={out.includes(i) ? 1 : 0} disabled={ph === 'wait'} className="kr-c" onClick={() => choose(i)}>{c}</button>)}
                            {ph === 'wait' ? <button data-kori-hear className="kr-go" onClick={hear} style={{ marginTop: 3 }}>放送を 流す</button> : <button data-kori-again className="kr-sub" onClick={again} style={{ minHeight: 52, fontSize: on ? 14 : 16, color: on ? ICE : WARM }}>もう一度 流す</button>}
                        </>)}
                        {x && q && qc && !err && ph === 'done' && (
                            <div key={qi} data-kori-res={qi} style={{ animation: 'ko-up .4s both', textAlign: 'left' }}>
                                <p style={{ fontFamily: serif, fontSize: 19, fontWeight: 900, lineHeight: 1.5, margin: '0 0 6px', textAlign: 'center', color: '#D8F3FF', textShadow: '0 0 18px rgba(90,190,255,.9), 0 1px 5px #000' }}>「たしかに、言った。」</p>
                                <Wave h={hs[x.k] || []} at={at} gold={gold} />
                                <p style={{ margin: '8px 0 3px', fontSize: 14, lineHeight: 1.35, color: DIM, fontWeight: 700 }}>{q.q}</p>
                                <p style={{ margin: '0 0 9px', fontSize: 17, lineHeight: 1.35, fontWeight: 800, color: '#FFE2A0' }}>{q.c[q.a]}</p>
                                <p data-kori-said style={{ margin: '0 0 8px', padding: '2px 0 2px 11px', borderLeft: '3px solid #FFD36B', fontSize: 15.5, lineHeight: 1.45, fontWeight: 600 }}>{qc.s}</p>
                                <p style={{ margin: '0 0 8px', fontSize: 12.5, lineHeight: 1.65, color: '#C2D2E6' }}>{q.n}</p>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                    <button data-kori-say className="kr-sub" onClick={() => play(x, qc.at[0] - .12, qc.at[1] + .12, .1)}>ここだけ聞く</button>
                                    <button data-kori-next className="kr-go" onClick={turn}>{qi + 1 < (cut?.q.length || 0) ? 'つぎの答え' : '氷が、割れた'}</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {!auto && st === 'trial' && ph === 'wait' && !solo?.noLeave && <button data-kori-leave className="kr-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))', textShadow: '0 1px 6px #000', color: PALE, fontSize: 13 }}>← いったん離れる</button>}

            {st === 'ask' && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 18px calc(env(safe-area-inset-bottom) + 8vh)', background: 'linear-gradient(180deg, rgba(5,11,24,0), rgba(5,11,24,.9) 50%)', textAlign: 'center', animation: 'ko-up .9s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(22px, 6.2vw, 34px)', fontWeight: 900, lineHeight: 1.6, margin: '0 0 20px', textShadow: '0 0 20px rgba(255,200,90,.8), 0 2px 8px #000' }}><span style={ib}>この声を、</span><span style={ib}>だれに 聞かせる？</span></p>
                    <div style={{ display: 'flex', gap: 12, maxWidth: 440, margin: '0 auto' }}>
                        <button data-kori-ask="no" data-x={lied ? 1 : 0} className="kr-ask" onClick={() => answer(false)}>女王に 返す</button>
                        <button data-kori-ask="yes" className="kr-ask" onClick={() => answer(true)}>船に 聞かせる</button>
                    </div>
                </div>
            )}
            {st === 'shout' && <b style={{ position: 'absolute', left: 0, right: 0, bottom: '15%', textAlign: 'center', fontFamily: serif, fontSize: 'clamp(56px, 17vw, 180px)', fontWeight: 900, whiteSpace: 'nowrap', color: '#FFFBEA', WebkitTextStroke: '10px #3A2A08', paintOrder: 'stroke fill', textShadow: '0 0 44px #FFC53A, 0 0 90px #FFB01E', animation: 'kr-say 2.6s .15s both' }}>戻って！</b>}

            {st === 'name' && (
                <button data-kori-name onClick={() => setSt('back')} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(5,11,24,0) 48%, rgba(5,11,24,.94) 84%)', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '9vh', fontFamily: 'inherit' }}>
                    <img src={GENERAL} alt="" style={{ position: 'absolute', left: '50%', top: '6vh', height: 'min(60vh, 560px)', maxWidth: '96vw', objectFit: 'contain', translate: '-50% 0', filter: 'drop-shadow(0 0 26px rgba(110,200,255,.85))', animation: 'ko-in 1.2s both' }} />
                    <span style={{ position: 'relative', fontSize: 13, letterSpacing: .5, color: '#D5EFFF', textShadow: '0 1px 6px #000, 0 0 4px #000', animation: 'ko-up .8s .5s both' }}>四十年 考えた名乗りは、もっと長かった</span>
                    <span style={{ position: 'relative', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(46px, 13.6vw, 118px)', lineHeight: 1.3, letterSpacing: '.02em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(90,190,255,.95), 0 4px 0 #06203F', animation: 'ko-name .6s cubic-bezier(.2,1,.3,1) both' }}>コオリノスケ</span>
                    <span style={{ position: 'relative', marginTop: 14, fontSize: 11, color: ICE, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {st === 'tale' && <KoeTale auto={auto} onEnd={onAfter} onLeave={onAfter} setQuiet={setQuiet} onGot={onGot} />}
            {st === 'end' && (
                <div data-kori-end style={{ ...box, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 8vh', boxSizing: 'border-box', textAlign: 'center', background: 'linear-gradient(180deg, rgba(5,11,24,0) 46%, rgba(5,11,24,.94) 76%)' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(19px, 5.1vw, 29px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both' }}><span style={ib}>王の声の底に、</span><span style={ib}>だれか いる。</span></p>
                    <p style={{ fontSize: 14, letterSpacing: 6, color: ICE, margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    <button data-kori-on className="kr-go" onClick={onNext || (solo ? onAfter : () => setSt('tale'))} style={{ marginBottom: 8, animation: 'ko-in 1s 2.6s both' }}>{read > 0 && read < TALE.length ? `続きから(${TALE[read].no})` : read >= TALE.length ? 'もう一度、狐のもとへ' : 'このまま、狐のもとへ'}</button>
                    {!solo?.noStay && <button data-kori-close className="kr-sub" onClick={onAfter} style={{ animation: 'ko-in 1s 2.6s both' }}>コオリノスケと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}
