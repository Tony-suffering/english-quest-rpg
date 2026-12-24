'use client';
/**
 * 第3部「声の王」1話め「百回ぶんの返事」(ヒノカゲ)
 *
 * 王が「とまれ」と言うと、夕日が沈まなくなり、島じゅうの影が 持ち主からはがれて王のもとへ歩きだす。コハクの影もいない。
 * 1部でトワキは、名前を消された相棒を 百回呼んだ。「呼ぶと、耳だけこっち向くんだ」「吹雪の中で、応えたんだ」。返事をしていたのは、ずっと影だった。
 * 遊び = TOEIC Part 2(問いに合う返事を、3つの声から選ぶ)。影は聞いた言葉をまねするだけ = 同じ音・似た音の選択肢は ひっかけ。まねじゃない返事を選ぶたびに、夕日が沈む。
 * 最後は、影を なんと呼ぶか。「コハク」は あの子の名前。百回、影が返事をしてきたのは「おい」だった。
 *
 * act 'open' = 夕日が止まる → 5つの返事 → 呼ぶ → 名前。終わったら onWin / act 'after' = 女王の声で「今夜の海は、静かです」
 */
import { enLines, enName, LangChip, useKoeEn } from './koeEn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Skip } from './Koe';
import HinoScene, { FIRST, KAGE, warmScene, type Scene } from './HinoScene';
import type { Solo } from './solo';

/** 問い1つ。public/quest/listen.json の p2 と同じ形 */
export type Reply = { k: string; au: string; p: string; c: string[]; a: number; n: string };
const EMB = '#FF9A5A', WARM = '#FFD9A0', PALE = '#FFF6EE', DIM = '#D2BDC0', INK = '#0E0610';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';

/** 影のまね: 問いの語 → 選択肢の語。上から やさしい順。この中からだけ出す(Part 2 でいちばん多い、同じ音・似た音のひっかけ) */
const ECHO: [string, (null | [string, string])[]][] = [
    ['t10-p2-23', [null, ['book', 'book'], ['meeting', 'meeting']]], ['t10-p2-26', [['report', 'reported'], null, null]], ['t10-p2-15', [['supplier', 'supplied'], null, null]],
    ['t10-p2-17', [['updated', 'updated'], null, ['list', 'list']]], ['t10-p2-12', [null, ['presenting', 'president\'s'], null]], ['t10-p2-21', [['appointment', 'appointment'], null, null]],
    ['t10-p2-19', [['copy', 'copies'], null, null]], ['t10-p2-9', [['chance', 'chance'], null, ['budget', 'budget']]], ['t10-p2-14', [['go', 'go'], null, null]],
    ['t10-p2-18', [null, null, ['workshop', 'workshop']]], ['t10-p2-16', [null, ['truck', 'truck'], null]], ['t10-p2-22', [null, ['schedule', 'schedule'], null]],
    ['t10-p2-25', [null, ['offering', 'offered'], null]], ['t10-p2-27', [['committee', 'commute'], ['planning', 'plan'], null]],
];
const echoOf = (k: string, i: number) => ECHO.find(e => e[0] === k)?.[1][i] || null;
/** 5問えらぶ。まだ出していないものを先に、やさしい順に並べる */
export const hinoPick = (p2: Reply[], used: string[] = []) => {
    const all = p2.filter(x => ECHO.some(e => e[0] === x.k)).map(x => ({ x, r: Math.random() + (used.includes(x.k) ? 1 : 0) })).sort((a, b) => a.r - b.r).slice(0, 5).map(v => v.x), no = (k: string) => ECHO.findIndex(e => e[0] === k);
    return all.sort((a, b) => no(a.k) - no(b.k));
};

type Who = 'narr' | 'kai' | 'past' | 'kol' | 'isa' | 'moz' | 'hino' | 'gou' | 'shi';
/** sc = 後ろの景色(かならずある) / art = 話す人を 景色の前に立たせる / fx = 音 */
type L = { k: Who; t: string; sc: Scene; art?: true; /** この行で見せたい 横の場所(0〜1) */ look?: number; fx?: 'stop' | 'quake' | 'fire' | 'soft' | 'wind' | 'flame' | 'roar' | 'hundred' | 'radio' | 'thunder' | 'night' | 'bite' };
const NAME: Record<Who, string> = { narr: '', kai: 'トワキ', past: 'あのときの トワキ', kol: '瓶の配達人 コルリ', isa: '灯台の無線番 イサリ', moz: '音を狩る男 モズ', hino: '影', gou: '声の王', shi: 'シジマの声' };
const ART: Partial<Record<Who, string>> = { kai: '/quest/kai.webp', kol: '/duel/koe/c01.webp', isa: '/duel/koe/c03.webp', moz: '/duel/koe/c04.webp' };
const COL: Partial<Record<Who, string>> = { kai: '#B9C8FF', past: '#9FB0DA', hino: EMB, gou: '#FFCB62', moz: '#FF8E9B', shi: '#C9D4FF' };

const NIGHT: L[] = [
    { k: 'narr', t: 'その日、夕日が 沈まなかった。', sc: 'sun', fx: 'wind' },
    { k: 'gou', t: '……とまれ。', sc: 'king', fx: 'stop' },
    { k: 'narr', t: '何万人ぶんの、ひとつの声だった。', sc: 'king' },
    { k: 'kol', t: 'おじいさんの声も、赤ちゃんの声も まじってる。……ぜんぶ、わたしが配った声だ。', sc: 'sun', art: true },
    { k: 'isa', t: '空より、足もとを見ろ。', sc: 'sun', art: true },
    { k: 'narr', t: '影が、歩いていた。', sc: 'shadows', fx: 'soft' },
    { k: 'narr', t: '人も、犬も、荷車も。影だけが はがれて、海へ向かう。王に、呼ばれて。', sc: 'shadows' },
    { k: 'kai', t: '……おい、コハク。おまえ、影 どこやった。', sc: 'noshadow' },
];
const DOWN: L[] = [
    { k: 'narr', t: '丘の上に、黒い火が 立っていた。', sc: 'stand', fx: 'fire' },
    { k: 'hino', t: '「おい。こっち見ろって。……名前、なんだっけ。」', sc: 'stand' },
    { k: 'kai', t: '……おれの声だ。森で、コハクの名前が消えた夜の。', sc: 'hill', art: true },
    { k: 'kol', t: '影は、聞いた言葉を まねするだけ。でも あの子、まねの間に ほんとの返事を まぜてる。', sc: 'hill', art: true },
    { k: 'isa', t: '問いと同じ音が 返ってきたら、それは影のまねだ。だまされるな。', sc: 'hill', art: true },
];
/** 1つ聞き分けるたびに 進む話。影が、いつ返事をしていたか */
const MEM: L[][] = [
    [
        { k: 'narr', t: '名前の消えた札を、トワキは 毎晩みがいていた。', sc: 'wall' },
        { k: 'past', t: 'おい。……なあ。おまえ。', sc: 'wall' },
        { k: 'narr', t: '色のない相棒は、動かない。', sc: 'wall' },
        { k: 'hino', t: 'いるよ。', sc: 'wall', look: .64, fx: 'soft' },
        { k: 'narr', t: '壁の影だけが、顔を上げていた。', sc: 'wall', look: .64 },
    ],
    [
        { k: 'past', t: '名前は呼べねえ。でも呼ぶと、耳だけ こっち向くんだ。', sc: 'ear' },
        { k: 'narr', t: 'それだけを たのみに、トワキは旅を続けた。', sc: 'ear' },
        { k: 'narr', t: '動いていたのは、耳じゃない。耳に落ちた、影だった。', sc: 'ear', fx: 'soft' },
        { k: 'kai', t: '……うそだろ。', sc: 'hill', art: true },
    ],
    [
        { k: 'narr', t: 'トワキは毎晩、パンを半分 相棒の前に置いた。朝には なくなっていた。', sc: 'bread' },
        { k: 'kai', t: '食ってくれたんだと、思ってた。', sc: 'bread' },
        { k: 'hino', t: '……ねずみが もっていった。', sc: 'bread', fx: 'bite' },
        { k: 'kai', t: '言えよ！', sc: 'bread' },
        { k: 'hino', t: 'いった。じゅうななかい。', sc: 'bread' },
    ],
    [
        { k: 'narr', t: '雪の峠。トワキは、だれも見ていない所で 一度だけ泣いた。', sc: 'snow', fx: 'wind' },
        { k: 'past', t: '……なんか、言ってくれよ。', sc: 'snow' },
        { k: 'narr', t: '吹雪が、裂けた。', sc: 'flame', fx: 'flame' },
        { k: 'kai', t: 'あのときの炎……コハクが 応えたんだと思ってた。おまえ、だったのか。', sc: 'flame' },
        { k: 'hino', t: 'いるよって、いった。', sc: 'flame' },
    ],
    [
        { k: 'narr', t: '王城で、名前が戻った。コハクが笑って、トワキが泣いた。', sc: 'feet' },
        { k: 'past', t: '遅えよ。百回どころじゃねえぞ、呼んだの。', sc: 'feet' },
        { k: 'narr', t: '影は、ふたりの足もとにいた。だれも、下を見なかった。', sc: 'feet', fx: 'soft' },
        { k: 'hino', t: 'ひゃっかい、へんじした。', sc: 'feet' },
        { k: 'hino', t: 'いっかいも、きこえなかった。', sc: 'feet' },
    ],
];
const LAST: L[] = [
    { k: 'narr', t: '沈みかけた夕日が、海に 一本の道を引いた。', sc: 'road', fx: 'wind' },
    { k: 'gou', t: '来い。おまえに、声をやる。', sc: 'king', fx: 'stop' },
    { k: 'narr', t: '影が、光の道を 歩きだした。', sc: 'road' },
    { k: 'kol', t: '海の向こうへ行ったら、もう戻れない。呼んで！　……あの子、なんて呼べばいいの！', sc: 'road' },
];
const LIE: L[] = [
    { k: 'hino', t: 'それは、あのこの なまえ。', sc: 'road' },
    { k: 'narr', t: '影は、止まらなかった。百回、返事をした言葉は 名前じゃない。', sc: 'road' },
];
const OPEN: L[] = [
    { k: 'narr', t: '影の、耳だけが こっちを向いた。', sc: 'turn', fx: 'soft' },
    { k: 'kai', t: '……名前じゃ、ねえよな。でも おまえ、ずっと それで返事してたんだろ。', sc: 'two' },
    { k: 'kai', t: '一回も、聞こえなかった。悪かった。……もう一回だけ、言ってくれ。', sc: 'two' },
];
const MEET: L[] = [
    { k: 'narr', t: '百回ぶんの返事が、いっぺんに 届いた。', sc: 'hundred', fx: 'hundred' },
    { k: 'kai', t: '……うるせえよ。いっぺんに言うな。', sc: 'hug', fx: 'soft' },
    { k: 'gou', t: '……とまれ。とまれ。とまれ！', sc: 'king', fx: 'stop' },
    { k: 'narr', t: '影が、王に吠えた。だれの まねでもない、自分の声で。', sc: 'roar', fx: 'roar' },
    { k: 'narr', t: '夕日が、沈んだ。', sc: 'night', fx: 'night' },
    { k: 'isa', t: '影は、夜になると消えるんじゃない。……夜が、いちばん大きな影なんだ。', sc: 'night' },
    { k: 'kai', t: 'なあ。名前、つけていいか。', sc: 'two' },
];
const BACK: L[] = [
    { k: 'narr', t: 'その夜から、トワキが呼ぶと 返事が ふたつになった。', sc: 'camp', look: .5 },
    { k: 'kai', t: 'おい。', sc: 'camp' },
    { k: 'narr', t: 'ふたりとも、来た。', sc: 'camp', look: .64, fx: 'soft' },
    { k: 'kai', t: '……いや、いまのは ヒノカゲ。', sc: 'camp', look: .7 },
    { k: 'narr', t: 'コハクが、すねた。', sc: 'camp', look: .27 },
    { k: 'kai', t: 'めんどくせえな！　パンも ふたつか！', sc: 'camp', look: .42 },
    { k: 'hino', t: '……ねずみのぶんも。', sc: 'camp', look: .72, fx: 'bite' },
];
const AFTER: L[] = [
    { k: 'narr', t: 'つぎの日の、夕方。島じゅうのラジオが、ひとりでに ついた。', sc: 'radio', fx: 'radio' },
    { k: 'isa', t: '……線は、抜いてあるぞ。', sc: 'radio' },
    { k: 'shi', t: '「みなさん、こんばんは。」', sc: 'radio' },
    { k: 'kol', t: 'シジマの声だ！　……声、戻ったの？', sc: 'radio' },
    { k: 'narr', t: '海の向こうで。シジマは 口を閉じたまま、自分の声を 聞いていた。', sc: 'queen', fx: 'soft' },
    { k: 'shi', t: '「今夜の海は、静かです。」', sc: 'queen', look: .74, fx: 'radio' },
    { k: 'narr', t: '船が、いっせいに 港を出た。みんな、あの声を信じていた。', sc: 'fleet' },
    { k: 'narr', t: '沖に、嵐が 立っていた。', sc: 'fleet', fx: 'thunder' },
    { k: 'moz', t: '……あの原稿は、おれが書いた。', sc: 'pier', fx: 'thunder' },
    { k: 'moz', t: '女王に、言いに行く。40年、おそいけどな。', sc: 'pier' },
];

const CSS = `
@keyframes hi-say{0%{opacity:0;transform:scale(1.7)}22%{opacity:1;transform:scale(1)}72%{opacity:1}100%{opacity:0;transform:translateY(-22vh) scale(.35)}}
@keyframes hi-shake{0%,100%{transform:none}12%{transform:translate(-7px,3px)}30%{transform:translate(6px,-3px)}50%{transform:translate(-4px,2px)}75%{transform:translate(2px,-1px)}}
@keyframes hi-echo{0%{opacity:.7;transform:none}100%{opacity:0;transform:translateX(var(--x))}}
@keyframes hi-part{0%{opacity:0;transform:scale(1.35);filter:blur(10px)}16%{opacity:1;transform:none;filter:none}78%{opacity:1;transform:scale(.985)}100%{opacity:0;transform:scale(.96);filter:blur(6px)}}
@keyframes hi-ep{from{opacity:0;filter:blur(8px);transform:translateY(10px)}to{opacity:1;filter:none;transform:none}}
@keyframes hi-cnt{0%{transform:scale(1.5);color:#fff}100%{transform:none}}
.hi-abc{flex:1;min-width:0;height:clamp(66px,11vh,96px);border-radius:16px;border:1.5px solid rgba(255,150,90,.4);background:linear-gradient(180deg,rgba(46,18,22,.9),rgba(16,7,16,.94));color:${PALE};font-family:${num};font-size:28px;cursor:pointer;transition:border-color .15s,box-shadow .15s,background .15s,transform .1s,opacity .2s}
.hi-abc:active{transform:scale(.96)}
.hi-abc[data-now="1"]{border-color:#FFC27A;background:linear-gradient(180deg,rgba(150,62,24,.92),rgba(70,24,18,.94));box-shadow:0 0 30px rgba(255,130,60,.6);color:#FFF1D6}
.hi-abc[data-x="1"]{opacity:.3;text-decoration:line-through;pointer-events:none}
.hi-go{min-height:52px;padding:0 30px;border-radius:99px;border:0;background:linear-gradient(180deg,#FFE9C9,#F58B4C);color:#2C0D0A;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 28px rgba(255,130,60,.5)}
.hi-ask{flex:1;min-width:0;min-height:68px;padding:0 8px;border-radius:16px;border:1.5px solid rgba(255,190,130,.65);background:rgba(24,9,18,.88);color:${PALE};font-weight:900;font-size:22px;letter-spacing:1px;font-family:${serif};cursor:pointer}
.hi-ask:active{transform:scale(.97)}
.hi-ask[data-x="1"]{opacity:.35;text-decoration:line-through;pointer-events:none}
.hi-sub{min-height:44px;padding:0 14px;border:0;background:none;color:${WARM};font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer}
.hi-go:focus-visible,.hi-abc:focus-visible,.hi-ask:focus-visible,.hi-sub:focus-visible{outline:3px solid ${WARM};outline-offset:2px}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-hino-panel]{max-height:97%!important}}
`;

/** 会話の1行。タップで送る。影の声は、うしろに ずれた影がつく */
function Talk({ list: raw, onLine, onEnd }: { list: L[]; onLine: (l: L, i: number) => void; onEnd: () => void }) {
    const en = useKoeEn();
    const list = useMemo(() => enLines(raw, en).map(x => ({ ...x, t: x.t.replace(/([。！？　])……/g, '$1\u200B……').replace(/……(?=.)/g, '……\u2060') })), [raw, en]);   // 「……」のすぐあとで行を折らない
    const [i, setI] = useState(0), [n, setN] = useState(0), l = list[i], art = l.art && ART[l.k];
    const full = useRef(l.t.length); useEffect(() => { full.current = l.t.length; });   // 字送りは いまの文の長さまで(英語に切りかわった時、最初に描いた日本語の字数で 止まらないように)
    useEffect(() => { setN(0); onLine(l, i); const t = window.setInterval(() => setN(v => (v >= full.current ? v : v + 1)), l.k === 'hino' ? 62 : l.k === 'gou' ? 90 : 34); return () => window.clearInterval(t); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps
    const run = n < l.t.length, deep = l.k === 'hino' || l.k === 'gou' || l.k === 'shi', king = l.k === 'gou';
    const tap = useCallback(() => { if (n < l.t.length) setN(l.t.length); else if (i + 1 < list.length) { setN(0); setI(i + 1); } else onEnd(); }, [i, l, n, list.length, onEnd]);
    useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) tap(); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [tap]);
    return (
        <div data-koe-line={i} data-koe-who={l.k} onClick={tap} style={{ position: 'absolute', inset: 0, cursor: 'pointer', overflow: 'hidden' }}>
            <LangChip ja={(l as { ja?: string }).ja} />
            {art && <img key={art + l.sc} data-koe-art src={art} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: 'max(150px, 19vh)', height: 'min(64vh, 620px)', maxWidth: '96%', objectFit: 'contain', objectPosition: '50% 100%', filter: 'brightness(.84) sepia(.28) saturate(1.25) drop-shadow(0 0 20px rgba(255,130,60,.6))', animation: 'ko-side .7s cubic-bezier(.2,.8,.3,1) both' }} />}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '96px 24px calc(env(safe-area-inset-bottom) + 30px)', background: 'linear-gradient(180deg, rgba(14,6,16,0), rgba(14,6,16,.84) 44%, #0E0610)', textAlign: 'center' }}>
                <div style={{ maxWidth: 640, margin: '0 auto', minHeight: 122 }}>
                    <div style={{ height: 24, fontSize: 12.5, fontWeight: 900, letterSpacing: 2, color: COL[l.k] || WARM, textShadow: '0 1px 6px #000' }}>{enName(NAME[l.k], en)}</div>
                    <div data-koe-text style={{ fontFamily: deep ? serif : undefined, fontSize: king ? 'clamp(28px, 3vw + 16px, 50px)' : `clamp(${deep ? 20 : 17}px, 1.6vw + ${deep ? 11 : 8}px, ${deep ? 28 : 23}px)`, lineHeight: king ? 1.5 : 1.8, fontWeight: deep ? 900 : 700, color: king ? '#FFE3A0' : l.k === 'hino' ? '#FFDCC2' : l.k === 'past' ? '#D5DDF6' : l.k === 'shi' ? '#E4EAFF' : PALE, textShadow: king ? '0 0 26px #FF9A2E, 0 3px 0 #3A1206' : l.k === 'hino' ? '5px 3px 5px rgba(255,90,30,.5), -5px 2px 6px rgba(255,90,30,.3), 0 2px 8px #000' : l.k === 'shi' ? '0 0 16px #8FA6FF, 0 2px 8px #000' : '0 2px 10px #000, 0 0 3px #000', wordBreak: 'keep-all', overflowWrap: 'anywhere', textWrap: 'balance' }}>
                        {l.t.slice(0, n)}<span style={{ opacity: 0 }}>{l.t.slice(n)}</span>
                    </div>
                </div>
                <div style={{ height: 14, fontSize: 11, color: WARM, opacity: run ? 0 : 1, animation: 'ko-hint 1.4s ease-in-out infinite' }}>▼</div>
            </div>
        </div>
    );
}
/** 文の中の、まねされた語に線を引く */
const Mark = ({ t, w }: { t: string; w?: string }) => { const i = w ? t.toLowerCase().search(new RegExp(`\\b${w.toLowerCase()}\\b`)) : -1; return i < 0 || !w ? <>{t}</> : <>{t.slice(0, i)}<b data-hino-mark style={{ color: EMB, borderBottom: `2px solid ${EMB}` }}>{t.slice(i, i + w.length)}</b>{t.slice(i + w.length)}</>; };

type St = 'night' | 'title' | 'down' | 'trial' | 'mem' | 'last' | 'ask' | 'lie' | 'open' | 'meet' | 'name' | 'back' | 'after' | 'end';
export default function Hino({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, solo }: {
    auto?: boolean; act: 'open' | 'after'; /** 夕日の話を もう見た人は、丘の上から */ skipNight?: boolean;
    /** 問いを5つ(hinoPick で選ぶ) */ draw: () => Promise<Reply[]>;
    onSeen: () => void; onUsed: (ks: string[]) => void; onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話へ */ onNext?: () => void;
    /** true のあいだ、旅の曲を止める */ setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から 1本道で遊ぶ時だけ渡す。省けば いままでと同じ動き。この話に負けは無いので ease は使わない */ solo?: Solo;
}) {
    const [st, setSt] = useState<St>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [ph, setPh] = useState<'wait' | 'run' | 'done'>('wait'), [qs, setQs] = useState<Reply[]>([]), [gi, setGi] = useState(0), [out, setOut] = useState<number[]>([]), [seg, setSeg] = useState(-1), [once, setOnce] = useState(0);
    const [err, setErr] = useState(false), [lit, setLit] = useState(false), [line, setLine] = useState<L | null>(null), [mock, setMock] = useState(-1), [lied, setLied] = useState(false), [said, setSaid] = useState(false);
    const q = qs[gi], done = gi + (ph === 'done' || st === 'mem' ? 1 : 0);
    const ac = useRef<AudioContext | null>(null), bufs = useRef<Record<string, AudioBuffer>>({}), cuts = useRef<Record<string, [number, number][]>>({}), playing = useRef<{ s: AudioBufferSourceNode; k: string; t0: number } | null>(null), timers = useRef<number[]>([]);
    const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };

    useEffect(() => {
        let on = true; warmScene(act === 'after'); const im = (s: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; });
        void Promise.race([im(act === 'after' ? '/duel/hino/radio.webp' : FIRST), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (on) setLit(true); }); if (act === 'open') { void im(ART.kol as string); void im(ART.isa as string); void im(ART.kai as string); }
        sndWarm(['click', 'stomp', 'chime', 'weak', 'rumble', 'fire-cast', 'fire-hit', 'dark-cast', 'thunder-hit', 'level', 'sky-cast', 'super', 'wind', 'pop', 'tick', 'crit']);
        return () => { on = false; };
    }, [act]);
    useEffect(() => { setQuiet(st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); timers.current.forEach(t => window.clearTimeout(t)); try { playing.current?.s.stop(); } catch { /* もう止まっている */ } void ac.current?.close().catch(() => 0); }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try {
            const [d, c] = await Promise.all([draw(), fetch('/quest/koe-cut.json').then(r => r.json())]), five = d.slice(0, 5); if (five.length < 5) throw new Error('p2'); cuts.current = c;
            await Promise.all(five.map(async x => { const r = await fetch(x.au); if (!r.ok) throw new Error(x.au); bufs.current[x.k] = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer()); }));
            setQs(five);
        } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !auto && !first.current) { first.current = true; void load(); } }, [act, auto, load]);

    // ── 声: 問い → A → B → C。cut = [問い, A, B, C] の [始まり, 終わり] ──
    const stop = () => { const p = playing.current; playing.current = null; setSeg(-1); if (p) try { p.s.stop(); } catch { /* 終わっている */ } };
    const play = (x: Reply, only = -1, wait = 0) => {
        stop(); const b = bufs.current[x.k], cut = cuts.current[x.k]; if (!b) return;
        if (!ac.current) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac.current = new C(); }
        const c = ac.current; void c.resume(); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination);
        const from = !cut ? 0 : Math.max(0, cut[only >= 0 ? only + 1 : 0][0] - .1), to = cut && only >= 0 ? cut[only + 1][1] + .15 : b.duration, me = { s, k: x.k, t0: c.currentTime + wait - from };
        s.onended = () => { if (playing.current === me) { playing.current = null; setSeg(-1); } }; playing.current = me; s.start(c.currentTime + wait, from, Math.max(.1, to - from));
    };
    useEffect(() => { if (st !== 'trial') return; const t = window.setInterval(() => { const p = playing.current, cut = p && cuts.current[p.k]; if (!p || !cut || !ac.current) return; const at = ac.current.currentTime - p.t0; let n = -1; cut.forEach(([a], i) => { if (at >= a - .12) n = i; }); setSeg(n); }, 60); return () => window.clearInterval(t); }, [st]);

    // 別の入口(solo)へ、A〜C を選ぶたびに 当たり外れを返す。ans = もう答えた問いの鍵 / rep = いまの問いで「もう一度 聞く」を押した回数
    const ans = useRef(new Set<string>()), rep = useRef(0);
    /** 自分の画面を進めたあとに呼ぶ(数える側で例外が出ても、問いは進む)。solo.onAnswer が無ければ 何もしない。最後の呼びかけ(「コハク」/「おい」)は 英語の問いではないので 返さない */
    const emit = (x: Reply, ok: boolean) => { const f = solo?.onAnswer; if (!f) return; const a = { k: x.k, ok, first: !ans.current.has(x.k), replay: rep.current }; ans.current.add(x.k); f(a); };

    const hear = () => { if (!q) return; setOut([]); setMock(-1); setPh('run'); rep.current = 0; snd('click', 0, { vol: .8 }); play(q, -1, .4); };
    const choose = (i: number) => {
        if (ph !== 'run' || !q || out.includes(i) || i >= q.c.length) return; stop();
        if (i !== q.a) { setOut([...out, i]); setMock(i); snd('dark-cast', 0, { vol: .6 }); snd('weak', 140, { vol: .4 }); emit(q, false); return; }   // まね。影がぶれて増える。負けは無い
        if (!out.length) setOnce(v => v + 1); setMock(-1); setPh('done'); snd('fire-cast', 0, { vol: .6 }); snd('chime', 160, { vol: .7 }); play(q, i, .7); emit(q, true);
    };
    const toMem = () => { stop(); setMock(-1); setSt('mem'); };
    const memEnd = useCallback(() => { if (gi + 1 < 5) { setGi(gi + 1); setOut([]); setPh('wait'); setSt('trial'); } else { if (qs.length) onUsed(qs.map(x => x.k)); setSt('last'); } }, [gi, onUsed, qs]);
    const pass = () => { setPh('done'); toMem(); };
    const answer = (yes: boolean) => {
        if (st !== 'ask' || said) return;
        if (!yes) { setLied(true); setSt('lie'); return; }
        setSaid(true); snd('sky-cast', 0, { vol: .7 }); later(() => setSt('open'), 2000);
    };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 1300); return () => window.clearTimeout(t); }, [auto, st, gi]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (e.repeat || (e.key === 'Enter' && e.target instanceof HTMLButtonElement) || st !== 'trial' || !q) return;
        const i = Math.max('abc'.indexOf(e.key.toLowerCase()), '123'.indexOf(e.key));
        if (i >= 0 && e.key.length === 1) choose(i); else if (e.key === 'Enter') { if (ph === 'wait') hear(); else if (ph === 'done') toMem(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    const onLine = useCallback((l: L) => {
        setLine(l); const f = l.fx; if (!f) return;
        if (f === 'wind' || f === 'night') snd('wind', 0, { vol: .6, rate: f === 'night' ? .6 : .8 });
        if (f === 'stop') { snd('super', 150, { vol: 1, rate: .55 }); snd('rumble', 420, { vol: 1, rate: .55 }); }
        if (f === 'quake') snd('rumble', 100, { vol: .8, rate: .6 });
        if (f === 'fire') { snd('fire-cast', 0, { vol: .9, rate: .7 }); snd('rumble', 300, { vol: .6, rate: .7 }); }
        if (f === 'soft') snd('stomp', 300, { vol: .3, rate: .6 });
        if (f === 'bite') snd('pop', 200, { vol: .5 });
        if (f === 'flame') { snd('fire-cast', 0, { vol: 1, rate: .7 }); snd('fire-hit', 380, { vol: 1, rate: .7 }); snd('rumble', 700, { vol: .9, rate: .6 }); }
        if (f === 'roar') { snd('super', 0, { vol: 1, rate: .8 }); snd('fire-hit', 260, { vol: 1, rate: .6 }); snd('crit', 900, { vol: .8, rate: .7 }); snd('rumble', 1100, { vol: 1, rate: .5 }); }
        if (f === 'hundred') { snd('chime', 0, { vol: .5 }); snd('level', 1100, { vol: .9 }); snd('sky-cast', 1500, { vol: .7 }); }
        if (f === 'radio') { snd('click', 0, { vol: .8, rate: .7 }); snd('tick', 240, { vol: .6 }); }
        if (f === 'thunder') { snd('thunder-hit', 150, { vol: .7, rate: .8 }); snd('rumble', 500, { vol: .9, rate: .7 }); }
    }, []);
    useEffect(() => { if (st === 'title') { snd('stomp', 0, { vol: .9, rate: .7 }); snd('wind', 400, { vol: .5, rate: .6 }); } if (st === 'name') { snd('fire-cast', 0, { vol: .9 }); snd('level', 260, { vol: .8 }); } }, [st]);
    const toDown = useCallback(() => { onSeen(); setSt('down'); }, [onSeen]);

    const TALK: Partial<Record<St, [L[], () => void]>> = {
        night: [NIGHT, () => setSt('title')], down: [DOWN, () => setSt('trial')], mem: [MEM[gi], memEnd], last: [LAST, () => setSt('ask')], lie: [LIE, () => setSt('ask')], open: [OPEN, () => setSt('meet')], meet: [MEET, () => setSt('name')],
        back: [BACK, () => onWin(once)], after: [AFTER, () => { snd('stomp', 0, { vol: .8 }); setSt('end'); }],
    }, now = TALK[st];
    const scene: Scene = st === 'title' ? 'title' : st === 'trial' ? 'hill' : st === 'name' ? 'back' : st === 'ask' ? 'call' : st === 'end' ? 'fleet' : line?.sc ?? now?.[0][0].sc ?? 'sun';
    const side = !!now && !!line?.art, echo = q && mock >= 0 ? echoOf(q.k, mock) : null;
    const box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const, small = { wordBreak: 'auto-phrase', textWrap: 'balance' } as unknown as React.CSSProperties, ib = { display: 'inline-block' } as const;

    return (
        <div className="ko-root" data-hino={st} data-ph={ph} data-look={gi} data-q={q?.k} style={{ position: 'fixed', inset: 0, zIndex: 92, background: INK, color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            {(st !== 'night' || lit) && <div key={mock >= 0 ? `m${out.length}` : 'n'} style={{ ...box, animation: mock >= 0 ? 'hi-shake .42s both' : undefined }}><HinoScene key={scene} sc={scene} v={{ sun: st === 'down' ? 0 : done, mock: mock >= 0, answer: st === 'trial' && ph === 'done', side, trial: st === 'trial', lift: ph === 'done', look: now ? line?.look : undefined }} /></div>}
            {now && (st !== 'night' || lit) && <Talk key={st + (st === 'mem' ? gi : '')} list={now[0]} onLine={onLine} onEnd={now[1]} />}

            {st === 'title' && (
                <button data-hino-title onClick={toDown} style={{ ...box, border: 0, background: 'none', color: PALE, cursor: 'pointer', fontFamily: serif, padding: 0 }}>
                    <span aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: '34%', animation: 'hi-part 3.4s .2s both' }}>
                        <span style={{ display: 'block', fontSize: 'clamp(15px, 4vw, 22px)', letterSpacing: '.7em', textIndent: '.7em', fontWeight: 700, color: '#FFE2B8', textShadow: '0 1px 8px #000' }}>{solo?.part ?? '第三部'}</span>
                        <span style={{ display: 'block', fontSize: 'clamp(66px, 20vw, 170px)', lineHeight: 1.25, fontWeight: 900, letterSpacing: '.04em', whiteSpace: 'nowrap', textShadow: '0 0 40px #FF7A1E, 0 0 90px #FF5A14, 0 5px 0 #2C0A06' }}>声の王</span>
                    </span>
                    <span style={{ position: 'absolute', left: 0, right: 0, bottom: '12vh', animation: 'hi-ep 1.4s 3.4s both' }}>
                        <span style={{ display: 'block', fontSize: 'clamp(34px, 10vw, 88px)', lineHeight: 1.3, fontWeight: 900, letterSpacing: '.03em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(255,120,50,.95), 0 3px 10px #1A0608' }}>百回ぶんの返事</span>
                        <span style={{ display: 'block', marginTop: 14, fontSize: 11, color: WARM }}>▼</span>
                    </span>
                </button>
            )}

            {!auto && !solo?.noSkip && st === 'trial' && <Skip on={pass} />}
            {st === 'trial' && !auto && (
                <div data-hino-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: ph === 'done' ? '72%' : '58%', overflowY: 'auto', padding: `${ph === 'done' ? 26 : 30}px 18px calc(env(safe-area-inset-bottom) + 14px)`, background: 'linear-gradient(180deg, rgba(14,6,16,0), rgba(14,6,16,.84) 15%, #0E0610 48%)' }}>
                    <div style={{ maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
                        <p style={{ margin: '0 0 6px', fontSize: 12.5, fontWeight: 700, color: DIM, textShadow: '0 1px 5px #000' }}>届いていない返事 <b key={done} data-hino-count style={{ ...ib, fontFamily: num, fontSize: 22, color: WARM, margin: '0 2px', animation: done ? 'hi-cnt .7s both' : undefined }}>{100 - done * 20}</b> 回</p>
                        {!q && !err && <p style={{ fontSize: 14, color: DIM, margin: '40px 0' }}>影の声に、耳をすましている</p>}
                        {err && <div style={{ margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>影の声が、うまく届かなかった。</p><button className="hi-go" onClick={() => void load()}>もう一度</button></div>}
                        {q && !err && ph === 'wait' && (
                            <div style={{ animation: 'ko-up .5s both' }}>
                                <p style={{ fontFamily: serif, fontSize: 21, fontWeight: 900, lineHeight: 1.6, margin: '0 0 2px', color: '#FFDCC2', textShadow: '4px 2px 5px rgba(255,90,30,.5), 0 2px 8px #000' }}>{['「おい。なあ。おい。」', '「こっち見ろって。」', '「……なんか、言ってくれよ。」', '「おまえ。おまえ。」', '「なんて、名前だっけ。」'][gi]}</p>
                                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: DIM, margin: '0 0 16px', ...small }}>{gi === 0 ? '問いに、3つの声が返ってくる。ほんとの返事は ひとつだけ。' : gi === 4 ? 'あと1つで、夕日が沈む。' : '同じ音が返ってきたら、影のまね。'}</p>
                                <button data-hino-hear className="hi-go" onClick={hear}>声を 聞く</button>
                            </div>
                        )}
                        {q && !err && ph === 'run' && (<>
                            <div data-hino-tell style={{ minHeight: 76, display: 'flex', flexDirection: 'column', justifyContent: 'center', marginBottom: 10 }}>
                                {mock < 0 ? <p style={{ margin: 0, fontFamily: serif, fontSize: 20, fontWeight: 900, lineHeight: 1.6, color: seg === 0 ? '#FFF1D6' : WARM, textShadow: seg === 0 ? '0 0 18px rgba(255,150,70,.9)' : '0 1px 5px #000' }}>{seg === 0 ? '問いが、聞こえる' : 'まねじゃない返事は、どれ？'}</p>
                                    : <><p style={{ margin: 0, fontFamily: serif, fontSize: 24, fontWeight: 900, lineHeight: 1.4, color: '#FFB08A', textShadow: '7px 2px 5px rgba(255,90,30,.55), -7px 2px 5px rgba(255,90,30,.35)' }}>{echo ? '「……まねだよ。」' : '「……へんじじゃ ない。」'}</p>
                                        <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.6, color: PALE, ...small }}>{echo ? <>問いの <b style={{ color: EMB }}>{echo[0]}</b> を聞いて、<b style={{ color: EMB }}>{echo[1]}</b> と返しただけ。</> : '問いに、答えていない。'}</p></>}
                            </div>
                            <div style={{ display: 'flex', gap: 10 }}>{q.c.map((_, i) => <button key={i} data-hino-c={i} data-now={seg === i + 1 ? 1 : 0} data-x={out.includes(i) ? 1 : 0} className="hi-abc" onClick={() => choose(i)}>{'ABC'[i]}</button>)}</div>
                            <button data-hino-again className="hi-sub" onClick={() => { rep.current += 1; setMock(-1); play(q); }}>もう一度 聞く</button>
                        </>)}
                        {q && !err && ph === 'done' && (
                            <div data-hino-res={out.length} style={{ animation: 'ko-up .4s both' }}>
                                <p style={{ fontFamily: serif, fontSize: 21, fontWeight: 900, lineHeight: 1.5, margin: '0 0 8px', color: '#FFDCC2', textShadow: '0 0 18px rgba(255,120,50,.9), 0 1px 5px #000' }}>{['「……いるよ。」', '「みみは、うごかせた。」', '「いるって、ば。」', '「ここに、いるよ。」', '「……あと、いっかいだけ。」'][gi]}</p>
                                <p style={{ margin: '0 0 6px', fontSize: 16.5, lineHeight: 1.45, fontWeight: 800, textAlign: 'left' }}>{q.p}</p>
                                <div style={{ textAlign: 'left', margin: '0 0 7px' }}>{q.c.map((c, i) => { const e = echoOf(q.k, i); return <div key={i} style={{ display: 'flex', gap: 9, padding: '4px 0', fontSize: 15, lineHeight: 1.4, color: i === q.a ? '#FFE2A0' : 'rgba(236,218,222,.78)', fontWeight: i === q.a ? 800 : 500 }}><b style={{ fontFamily: num, width: 15, flex: 'none' }}>{'ABC'[i]}</b><span style={{ flex: 1 }}><Mark t={c} w={e?.[1]} /></span>{e && <i style={{ flex: 'none', fontStyle: 'normal', fontSize: 12, fontWeight: 800, color: EMB, lineHeight: '21px' }}>まね</i>}</div>; })}</div>
                                <p style={{ margin: '0 0 10px', fontSize: 12.5, lineHeight: 1.65, color: '#D8C7C9', textAlign: 'left' }}>{q.n}</p>
                                <button data-hino-next className="hi-go" onClick={toMem}>夕日が、動いた</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {!auto && !solo?.noLeave && st === 'trial' && ph === 'wait' && <button data-hino-leave className="hi-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))', textShadow: '0 1px 6px #000' }}>← いったん離れる</button>}

            {st === 'ask' && !said && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 20px calc(env(safe-area-inset-bottom) + 9vh)', background: 'linear-gradient(180deg, rgba(14,6,16,0), rgba(14,6,16,.88) 50%)', textAlign: 'center', animation: 'ko-up .9s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(24px, 6.6vw, 36px)', fontWeight: 900, lineHeight: 1.6, margin: '0 0 22px', textShadow: '0 0 20px rgba(255,130,60,.9), 0 2px 8px #000' }}>影を、なんと呼ぶ？</p>
                    <div style={{ display: 'flex', gap: 12, maxWidth: 440, margin: '0 auto' }}>
                        <button data-hino-ask="no" data-x={lied ? 1 : 0} className="hi-ask" onClick={() => answer(false)}>「コハク」</button>
                        <button data-hino-ask="yes" className="hi-ask" onClick={() => answer(true)}>「おい」</button>
                    </div>
                </div>
            )}
            {st === 'ask' && said && <div aria-hidden style={{ ...box, background: 'radial-gradient(ellipse 90% 40% at 50% 50%, rgba(30,6,10,.72), rgba(30,6,10,.3))', animation: 'ko-in .25s both' }} />}
            {st === 'ask' && said && <b style={{ position: 'absolute', left: 0, right: 0, top: '44%', textAlign: 'center', fontFamily: serif, fontSize: 'clamp(84px, 27vw, 190px)', fontWeight: 900, whiteSpace: 'nowrap', WebkitTextStroke: '10px #4A1008', paintOrder: 'stroke fill', textShadow: '0 0 44px #FF6A1E, 0 0 90px #FF6A1E', animation: 'hi-say 2s both' }}>おい！</b>}

            {st === 'name' && (
                <button data-hino-name onClick={() => setSt('back')} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(14,6,16,0) 48%, rgba(14,6,16,.94) 84%)', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '9vh', fontFamily: 'inherit' }}>
                    <img src={KAGE} alt="" style={{ position: 'absolute', left: '50%', top: '6vh', height: 'min(60vh, 560px)', maxWidth: '96vw', objectFit: 'contain', translate: '-50% 0', filter: 'drop-shadow(0 0 26px rgba(255,120,50,.85))', animation: 'ko-in 1.2s both' }} />
                    <span style={{ position: 'relative', fontSize: 13, letterSpacing: .5, color: WARM, textShadow: '0 1px 6px #000, 0 0 4px #000', animation: 'ko-up .8s .5s both' }}>夕日の影だから、と トワキは言った</span>
                    <span style={{ position: 'relative', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(54px, 17vw, 124px)', lineHeight: 1.3, letterSpacing: '.04em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(255,120,50,.95), 0 4px 0 #2C0A06', animation: 'ko-name .6s cubic-bezier(.2,1,.3,1) both' }}>ヒノカゲ</span>
                    <span style={{ position: 'relative', marginTop: 14, fontSize: 11, color: WARM, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {st === 'end' && (
                <div data-hino-end style={{ ...box, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 8vh', boxSizing: 'border-box', textAlign: 'center', background: 'linear-gradient(180deg, rgba(14,6,16,0) 46%, rgba(14,6,16,.94) 76%)' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(19px, 5.1vw, 29px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both' }}><span style={ib}>王は、覚えた声で</span><span style={ib}> うそをつく。</span></p>
                    <p style={{ fontSize: 14, letterSpacing: 6, color: WARM, margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    {onNext && <button data-hino-on className="hi-go" onClick={onNext} style={{ marginBottom: 8, animation: 'ko-in 1s 2.6s both' }}>このまま、嵐の海へ</button>}
                    {!(solo?.noStay && onNext) && <button data-hino-close className={onNext ? 'hi-sub' : 'hi-go'} onClick={onAfter} style={{ animation: 'ko-in 1s 2.6s both' }}>ヒノカゲと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}
