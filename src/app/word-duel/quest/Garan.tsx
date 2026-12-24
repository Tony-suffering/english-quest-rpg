'use client';
/**
 * 第2部「声の国」5つめの話「海は、静かですか」(ガランドン)
 *
 * 夜中に家の戸を一軒ずつたたく、からっぽの鎧。声は胸の扉の中からしかしない。外が見えない子に、見えたままを教える。
 * 遊び = TOEIC Part 1(写真を見て、4つの声から ほんとうの1つを選ぶ)。うそを言うと扉が閉まるが、負けは無い。
 * 1枚当たるたびに扉が開き、鎧がだれなのか、なぜ戸をたたくのかが分かる。
 * 最後の問いは「いま、海は しずか？」。前の話の「今夜の海は、静かです」のうそを、ほんとうのことを言う声で返す。
 *
 * act 'open' = 夜 → 5枚 → 最後の問い → 扉が開く → 名前。終わったら onWin / act 'after' = ヒタキの兄の話(ゴウオンの引き)
 */
import { enLines, enName, LangChip, useKoeEn } from './koeEn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Skip } from './Koe';
import GaranScene, { ARMOR, FIRST, ISARI, warmScene, type Scene } from './GaranScene';
import type { Solo } from './solo';

/** 写真1枚。public/quest/listen.json の p1 と同じ形 */
export type Look = { k: string; au: string; ph: string; c: string[]; a: number; n: string };
const PINK = '#FFB8A8', WARM = '#FFD9A0', PALE = '#FFF6EE', DIM = '#C9BDCB', INK = '#0A0716';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';

/** 音の中で、文字(A〜D)と文が始まる秒。[文字, 文] */
const CUE: Record<string, [number, number][]> = {
    't10-p1-1': [[5.38, 5.82], [9.24, 10.12], [13.56, 14.44], [18.42, 18.94]],
    't10-p1-2': [[5.2, 5.56], [9.2, 9.74], [12.34, 13.36], [16.24, 17.08]],
    't10-p1-3': [[5.46, 5.88], [10.44, 10.92], [15.02, 15.94], [19.3, 20.18]],
    't10-p1-4': [[5.38, 5.74], [8.68, 9.66], [12.64, 13.5], [17.5, 17.98]],
    't10-p1-5': [[5.56, 5.96], [8.78, 9.68], [12.66, 13.5], [16.7, 17.16]],
    't10-p1-6': [[5.7, 6.12], [9.82, 10.6], [14.06, 15.08], [19.38, 20.34]],
};
/** ほんとうのことを聞いた子の ひとこと */
const SAY: Record<string, string> = {
    't10-p1-1': 'にんじん、きってるの？　……にんじんは、いらない。',
    't10-p1-2': 'まってるんだ。……わたしと、いっしょ。',
    't10-p1-3': 'なおしてるの？　……こわれても、なおるんだ。',
    't10-p1-4': 'すわって、がめんを みてるの？　みんなで？　いいな。',
    't10-p1-5': 'おもいのに、もちあげたの。……この よろいみたい。',
    't10-p1-6': 'いすが、つくえに のってるの？　ふふ。へんなの。',
};

type Who = 'narr' | 'kai' | 'kol' | 'isa' | 'moz' | 'ko' | 'hit' | 'gou';
/** sc = 後ろの景色(かならずある) / art = 話す人の絵を出さない時は false / fx = 音 */
type L = { k: Who; t: string; sc: Scene; art?: false | string; fx?: 'knock' | 'back' | 'quake' | 'splash' | 'thunder' | 'step' | 'shut' | 'open' | 'soft' | 'roar' };
const NAME: Record<Who, string> = { narr: '', kai: 'トワキ', kol: '瓶の配達人 コルリ', isa: '灯台の無線番 イサリ', moz: '音を狩る男 モズ', ko: '胸の中の声', hit: 'ヒタキ', gou: '？？？' };
const ART: Partial<Record<Who, string>> = { kai: '/quest/kai.webp', kol: '/duel/koe/c01.webp', isa: ISARI, moz: '/duel/koe/c04.webp' };
const COL: Partial<Record<Who, string>> = { ko: PINK, hit: PINK, moz: '#FF8E9B', gou: '#FFCB62', kai: '#B9C8FF' };

const NIGHT: L[] = [
    { k: 'kai', t: '港に、ばけものが出た。夜中に、家の戸を 一軒ずつ たたいて回るんだと。', sc: 'harbor' },
    { k: 'kol', t: '……出たら、どうなるの。', sc: 'harbor' },
    { k: 'kai', t: 'じっと顔を見て、頭を下げて、となりの家へ行く。', sc: 'harbor', art: false },
    { k: 'kol', t: '礼儀正しいな。', sc: 'harbor' },
    { k: 'narr', t: 'コン、コン。', sc: 'room', fx: 'knock' },
    { k: 'kai', t: '……おまえ、出ろよ。', sc: 'room' },
    { k: 'kol', t: 'ここ、あんたの部屋でしょ。', sc: 'room' },
];
const DOWN: L[] = [
    { k: 'narr', t: '戸の外に、海が 立っていた。', sc: 'out', fx: 'splash' },
    { k: 'narr', t: 'さびた鎧。すきまから、花。胸に、小さな灯り。', sc: 'out' },
    { k: 'kai', t: '……中、からっぽだぞ。', sc: 'out', art: false },
    { k: 'ko', t: '……そとは、どうなってるの。', sc: 'close' },
    { k: 'narr', t: '声は、胸のところでしか しなかった。', sc: 'close' },
    { k: 'isa', t: '見えてるものを、そのまま言ってやれ。うそが ひとつでも混じると、こいつは しまる。', sc: 'out' },
    { k: 'kol', t: '町の窓を、ひとつずつ のぞこう。声が4つ する。ほんとうを言ってるのは、ひとつだけ。', sc: 'out' },
];
/** 1枚当てるたびに 進む話 */
const MEM: L[][] = [
    [
        { k: 'ko', t: '……だれ。', sc: 'close' },
        { k: 'kai', t: 'トワキだ。おまえが いま、たたいた戸のやつ。', sc: 'close', art: false },
        { k: 'ko', t: 'そとは、こわい。うそを つくから。', sc: 'close' },
    ],
    [
        { k: 'narr', t: '鎧は、海の底を 歩いて帰ってきた。何十年も。', sc: 'seabed', fx: 'step' },
        { k: 'ko', t: 'ずっと、ゴツン、ゴツンって。', sc: 'seabed', fx: 'step' },
        { k: 'kol', t: '足音だ。……ずっと、中で聞いてたんだ。', sc: 'seabed', art: false },
    ],
    [
        { k: 'isa', t: '……この鎧は、沈んだ船を引き上げる、潜水の鎧だ。おれの おやじが着てた。', sc: 'salvage', art: false },
        { k: 'narr', t: 'あの夜。おやじの乗った船が、沈んだ。', sc: 'sink', fx: 'thunder' },
        { k: 'narr', t: '鎧は、ひとり用だった。', sc: 'give', fx: 'quake' },
        { k: 'narr', t: 'おやじは 鎧を脱いで、いちばん小さい子を 中に入れた。', sc: 'give' },
    ],
    [
        { k: 'ko', t: 'おうちが、わからないの。だから、ぜんぶ たたいた。', sc: 'doors' },
        { k: 'kai', t: 'ぜんぶって、何軒だよ。', sc: 'doors', art: false },
        { k: 'ko', t: 'さんぜん、ろく。', sc: 'doors' },
        { k: 'narr', t: '3006回、頭を下げた。3006回、ちがう家だった。', sc: 'harbor' },
    ],
    [
        { k: 'narr', t: '扉は、あと ひと押しで開く。', sc: 'close' },
        { k: 'ko', t: '……さいごに、ひとつ きいていい？', sc: 'close' },
    ],
];
const LAST: L[] = [
    { k: 'narr', t: '港の先で、海が 荒れていた。', sc: 'storm', fx: 'thunder' },
    { k: 'isa', t: '……あの夜と、おなじ海だ。', sc: 'storm' },
];
const LIE: L[] = [
    { k: 'ko', t: '……まえも、そう いわれた。', sc: 'close', fx: 'shut' },
    { k: 'narr', t: '灯りが、細くなった。', sc: 'close' },
];
const OPEN: L[] = [
    { k: 'ko', t: '……うん。きこえる。', sc: 'close', fx: 'quake' },
    { k: 'ko', t: 'ほんとのこと、いってくれた。', sc: 'close' },
];
const MEET: L[] = [
    { k: 'narr', t: '扉が、内側から 開いた。', sc: 'close', fx: 'open' },
    { k: 'hit', t: 'わたし、ヒタキ。……ななつ。', sc: 'girl' },
    { k: 'isa', t: '……船が沈んだのは、40年前だぞ。', sc: 'girl', art: false },
    { k: 'kai', t: '……さん付けのほうが いいか？', sc: 'girl', art: false },
    { k: 'hit', t: 'おじさんはね、うたってた。わたしが ねるまで。', sc: 'give' },
    { k: 'narr', t: 'イサリが、鎧を たたいた。コン、コン。', sc: 'tap', fx: 'knock' },
    { k: 'narr', t: 'からっぽの鎧が、返した。……コン、コン。', sc: 'tapback', fx: 'back' },
    { k: 'isa', t: '……おかえり、おやじ。', sc: 'tapback', art: false },
    { k: 'narr', t: '鎧の手が、イサリの頭に のった。', sc: 'hand', fx: 'soft' },
    { k: 'narr', t: '子どものころと、おなじ重さだった。', sc: 'hand' },
];
const BACK: L[] = [
    { k: 'narr', t: '灯台に、家族が ふえた。', sc: 'light' },
    { k: 'narr', t: 'コン、コン。', sc: 'light', fx: 'knock' },
    { k: 'kai', t: 'なあ。あいつ、毎晩 ここの戸を たたくんだけど。', sc: 'light' },
    { k: 'isa', t: '返事をするまで、寝ないんだ。', sc: 'light' },
    { k: 'kai', t: '中に住んでるだろ！', sc: 'light' },
    { k: 'narr', t: 'ヒタキは、いまも 胸の中で 昼寝をする。', sc: 'nap', fx: 'soft' },
];
const AFTER: L[] = [
    { k: 'hit', t: 'おにいちゃんが いるの。', sc: 'girl' },
    { k: 'hit', t: '『海は しずかだよ。すぐ、なおるよ』って。', sc: 'fever', fx: 'quake' },
    { k: 'kol', t: 'お兄ちゃんの、名前は？', sc: 'girl', art: false },
    { k: 'hit', t: 'モズ。', sc: 'girl' },
    { k: 'narr', t: '港の暗がりで、ぜんぶ 聞いていた男がいた。', sc: 'alley' },
    { k: 'narr', t: 'あの夜、妹は 熱を出していた。医者は、海の向こうにしか いなかった。', sc: 'fever', fx: 'thunder' },
    { k: 'narr', t: '船は、出ない。原稿は もう、できていた。', sc: 'paper1' },
    { k: 'narr', t: 'モズは、その上に もう1枚 重ねた。', sc: 'paper2', fx: 'soft' },
    { k: 'narr', t: '音のない国では、時計も鳴らない。鳴らない時計の下で、モズは 年をとらなかった。', sc: 'clock' },
    { k: 'moz', t: '声を ぜんぶ集めれば、あの子の声も 作り直せる。……そう思ってた。', sc: 'clock', art: false },
    { k: 'moz', t: '……生きて、たのか。', sc: 'alley', art: false },
    { k: 'moz', t: 'とめろ。もう、いらない。', sc: 'alley', art: false },
    { k: 'narr', t: '集めた声は、止まらなかった。何万もの声が、ひとつに なろうとしている。', sc: 'gather', fx: 'quake' },
    { k: 'gou', t: 'ぜんぶの声が、王になる。', sc: 'king', fx: 'roar' },
];
/** 当てた数ごとの、扉の開き */
const GAP = [.12, .25, .37, .48, .59, .7];

const CSS = `
@keyframes ga-say{0%{opacity:0;transform:scale(1.5)}25%{opacity:1;transform:scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-26vh) scale(.4)}}
@keyframes ga-shut{0%,100%{transform:none}12%{transform:translate(-7px,3px)}30%{transform:translate(6px,-3px)}50%{transform:translate(-4px,2px)}75%{transform:translate(2px,-1px)}}
.ga-p{display:block;box-sizing:border-box;width:min(100%,calc(var(--ph) * 1.5));height:var(--ph);margin:0 auto;object-fit:cover;border:5px solid #3A2430;border-radius:6px;box-shadow:0 0 0 1px rgba(255,217,160,.55),0 10px 30px rgba(0,0,0,.6);filter:sepia(.22) brightness(1.06)}
.ga-abc{flex:1;min-width:0;height:clamp(58px,9vh,78px);border-radius:16px;border:1.5px solid rgba(255,217,160,.36);background:rgba(38,24,46,.86);color:${PALE};font-family:${num};font-size:26px;cursor:pointer;transition:border-color .15s,box-shadow .15s,background .15s,transform .1s,opacity .2s}
.ga-abc:active{transform:scale(.96)}
.ga-abc[data-now="1"]{border-color:${WARM};background:rgba(112,66,36,.85);box-shadow:0 0 26px rgba(255,200,130,.5);color:#FFF3D2}
.ga-abc[data-x="1"]{opacity:.28;text-decoration:line-through;pointer-events:none}
.ga-go{min-height:50px;padding:0 28px;border-radius:99px;border:0;background:linear-gradient(180deg,#FFF1DE,#F2A98C);color:#2E1016;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 26px rgba(255,170,130,.42)}
.ga-ask{flex:1;min-width:0;min-height:64px;padding:0 8px;border-radius:16px;border:1.5px solid rgba(255,217,160,.6);background:rgba(24,16,40,.88);color:${PALE};font-weight:900;font-size:19px;letter-spacing:1px;font-family:inherit;cursor:pointer}
.ga-ask:active{transform:scale(.97)}
.ga-ask[data-x="1"]{opacity:.35;text-decoration:line-through;pointer-events:none}
.ga-sub{min-height:44px;padding:0 14px;border:0;background:none;color:${WARM};font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer}
.ga-go:focus-visible,.ga-abc:focus-visible,.ga-ask:focus-visible,.ga-sub:focus-visible{outline:3px solid ${WARM};outline-offset:2px}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-garan-panel]{max-height:97%!important}}
`;

/** 会話の1行。Koe の Lines と同じ出かた・同じ送りかた。景色は後ろの GaranScene が描く */
function Talk({ list: raw, onLine, onTalk, onEnd }: { list: L[]; onLine: (l: L, i: number) => void; onTalk: (v: boolean) => void; onEnd: () => void }) {
    const en = useKoeEn(), list = useMemo(() => enLines(raw, en), [raw, en]);
    const [i, setI] = useState(0), [n, setN] = useState(0), l = list[i], art = l.art === false ? undefined : l.art || ART[l.k];
    const full = useRef(l.t.length); useEffect(() => { full.current = l.t.length; });   // 字送りは いまの文の長さまで(英語に切りかわった時、最初に描いた日本語の字数で 止まらないように)
    useEffect(() => { setN(0); onLine(l, i); const t = window.setInterval(() => setN(v => (v >= full.current ? v : v + 1)), l.k === 'ko' || l.k === 'hit' ? 58 : 34); return () => window.clearInterval(t); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps
    const run = n < l.t.length, child = l.k === 'ko' || l.k === 'hit';
    useEffect(() => { onTalk(run && child); return () => onTalk(false); }, [run, child, onTalk]);
    const tap = useCallback(() => { if (n < l.t.length) setN(l.t.length); else if (i + 1 < list.length) { setN(0); setI(i + 1); } else onEnd(); }, [i, l, n, list.length, onEnd]);
    useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) tap(); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [tap]);
    return (
        <div data-koe-line={i} data-koe-who={l.k} onClick={tap} style={{ position: 'absolute', inset: 0, cursor: 'pointer', overflow: 'hidden' }}>
            <LangChip ja={(l as { ja?: string }).ja} />
            {art && <img key={art + l.sc} data-koe-art src={art} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: 'max(150px, 19vh)', height: 'min(66vh, 640px)', maxWidth: '96%', objectFit: 'contain', objectPosition: '50% 100%', filter: `${l.sc === 'alley' ? 'brightness(.66) contrast(1.1) ' : ''}drop-shadow(0 0 22px ${art.includes('c04') ? 'rgba(220,38,60,.5)' : 'rgba(255,217,160,.35)'})`, animation: 'ko-side .7s cubic-bezier(.2,.8,.3,1) both' }} />}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '96px 24px calc(env(safe-area-inset-bottom) + 30px)', background: 'linear-gradient(180deg, rgba(10,7,22,0), rgba(10,7,22,.86) 44%, #0A0716)', textAlign: 'center' }}>
                <div style={{ maxWidth: 640, margin: '0 auto', minHeight: 122 }}>
                    <div style={{ height: 24, fontSize: 12.5, fontWeight: 900, letterSpacing: 2, color: COL[l.k] || WARM }}>{enName(NAME[l.k], en)}</div>
                    <div data-koe-text style={{ fontFamily: child ? serif : undefined, fontSize: `clamp(${child ? 19 : 17}px, 1.6vw + ${child ? 10 : 8}px, ${child ? 27 : 23}px)`, lineHeight: 1.8, fontWeight: child ? 900 : 700, color: child ? '#FFE9DD' : PALE, textShadow: child ? '0 0 18px rgba(255,170,130,.8), 0 2px 8px #000' : '0 2px 10px #000, 0 0 3px #000', wordBreak: 'keep-all', overflowWrap: 'anywhere', textWrap: 'balance' }}>
                        {l.t.slice(0, n)}<span style={{ opacity: 0 }}>{l.t.slice(n)}</span>
                    </div>
                </div>
                <div style={{ height: 14, fontSize: 11, color: WARM, opacity: run ? 0 : 1, animation: 'ko-hint 1.4s ease-in-out infinite' }}>▼</div>
            </div>
        </div>
    );
}

type St = 'night' | 'title' | 'down' | 'trial' | 'mem' | 'last' | 'ask' | 'lie' | 'open' | 'meet' | 'name' | 'back' | 'after' | 'end';
export default function Garan({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, solo }: {
    auto?: boolean; act: 'open' | 'after'; /** 夜の話を もう見た人は、鎧の前から */ skipNight?: boolean;
    /** 新しい写真を5枚 */ draw: () => Promise<Look[]>;
    onSeen: () => void; onUsed: (ks: string[]) => void; onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話へ */ onNext?: () => void;
    /** true のあいだ、旅の曲を止める */ setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から 1本道で遊ぶ時だけ渡す。省けば いままでと同じ動き。この話に負けは無いので ease は使わない */ solo?: Solo;
}) {
    const [st, setSt] = useState<St>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [ph, setPh] = useState<'wait' | 'run' | 'done'>('wait'), [qs, setQs] = useState<Look[]>([]), [gi, setGi] = useState(0), [out, setOut] = useState<number[]>([]), [seg, setSeg] = useState(-1), [once, setOnce] = useState(0);
    const [err, setErr] = useState(false), [lit, setLit] = useState(false), [line, setLine] = useState<L | null>(null), [talk, setTalk] = useState(false), [shut, setShut] = useState(0), [lied, setLied] = useState(false), [said, setSaid] = useState(false);
    const q = qs[gi], done = gi + (ph === 'done' || st === 'mem' ? 1 : 0);
    const ac = useRef<AudioContext | null>(null), bufs = useRef<Record<string, AudioBuffer>>({}), playing = useRef<{ s: AudioBufferSourceNode; k: string; t0: number } | null>(null), timers = useRef<number[]>([]);
    const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };

    useEffect(() => {
        let on = true; warmScene(act === 'after'); const im = (s: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; });
        void Promise.race([Promise.all((act === 'after' ? ['/duel/garan/girl.webp'] : [ART.kai as string, FIRST]).map(im)), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (on) setLit(true); }); void im(ART.kol as string);
        sndWarm(['click', 'stomp', 'chime', 'weak', 'rumble', 'splash', 'thunder-hit', 'level', 'sky-cast', 'super', 'wind', 'pop', 'heal']);
        return () => { on = false; };
    }, [act]);
    useEffect(() => { setQuiet(st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); timers.current.forEach(t => window.clearTimeout(t)); try { playing.current?.s.stop(); } catch { /* もう止まっている */ } void ac.current?.close().catch(() => 0); }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try {
            const d = (await draw()).slice(0, 5); if (!d.length) throw new Error('p1');
            await Promise.all(d.map(async x => { const r = await fetch(x.au); if (!r.ok) throw new Error(x.au); bufs.current[x.k] = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer()); await new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = x.ph; }); }));
            setQs(d);
        } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !auto && !first.current) { first.current = true; void load(); } }, [act, auto, load]);

    // ── 声: 4つの文。鳴っている文字を光らせる ──
    const stop = () => { const p = playing.current; playing.current = null; setSeg(-1); if (p) try { p.s.stop(); } catch { /* 終わっている */ } };
    /** only = その文だけ。無ければ A から順に4つ */
    const play = (x: Look, only = -1, wait = 0) => {
        stop(); const b = bufs.current[x.k]; if (!b) return; const cue = CUE[x.k];
        if (!ac.current) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac.current = new C(); }
        const c = ac.current; void c.resume(); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination);
        const from = !cue ? 0 : only >= 0 ? cue[only][1] - .08 : cue[0][0] - .12, to = cue && only >= 0 && cue[only + 1] ? cue[only + 1][0] - .15 : b.duration, me = { s, k: x.k, t0: c.currentTime + wait - from };
        s.onended = () => { if (playing.current === me) { playing.current = null; setSeg(-1); } }; playing.current = me; s.start(c.currentTime + wait, from, Math.max(.1, to - from));
    };
    useEffect(() => { if (st !== 'trial') return; const t = window.setInterval(() => { const p = playing.current, cue = p && CUE[p.k]; if (!p || !cue || !ac.current) return; const at = ac.current.currentTime - p.t0; let n = -1; cue.forEach(([a], i) => { if (at >= a - .06) n = i; }); setSeg(n); }, 60); return () => window.clearInterval(t); }, [st]);

    // 別の入口(solo)へ、A〜D を選ぶたびに 当たり外れを返す。ans = もう答えた写真の鍵 / rep = いまの写真で「もう一度 聞く」を押した回数
    const ans = useRef(new Set<string>()), rep = useRef(0);
    /** 自分の画面を進めたあとに呼ぶ(数える側で例外が出ても、窓は進む)。solo.onAnswer が無ければ 何もしない。最後の問い(静かだよ / 荒れてる)は 英語の問いではないので 返さない */
    const emit = (x: Look, ok: boolean) => { const f = solo?.onAnswer; if (!f) return; const a = { k: x.k, ok, first: !ans.current.has(x.k), replay: rep.current }; ans.current.add(x.k); f(a); };

    const look = () => { if (!q) return; setOut([]); setPh('run'); rep.current = 0; snd('click', 0, { vol: .8 }); play(q, -1, .5); };
    const choose = (i: number) => {
        if (ph !== 'run' || !q || out.includes(i) || i >= q.c.length) return; stop();
        if (i !== q.a) { setOut([...out, i]); setShut(v => v + 1); snd('stomp', 0, { vol: .8, rate: .8 }); snd('weak', .12, { vol: .4 }); later(() => setShut(0), 2100); emit(q, false); return; }   // うそ。扉が閉まって、少しすると またすきまが開く
        if (!out.length) setOnce(v => v + 1); setShut(0); setPh('done'); snd('chime', 0, { vol: .8 }); play(q, i, .6); emit(q, true);
    };
    const toMem = () => { stop(); setSt('mem'); };
    const memEnd = useCallback(() => { if (gi + 1 < 5) { setGi(gi + 1); setOut([]); setPh('wait'); setSt('trial'); } else { if (qs.length) onUsed(qs.map(x => x.k)); setSt('last'); } }, [gi, onUsed, qs]);
    const pass = () => { setShut(0); setPh('done'); toMem(); };
    const answer = (yes: boolean) => {
        if (st !== 'ask' || said) return;
        if (!yes) { setLied(true); setSt('lie'); return; }
        setSaid(true); snd('sky-cast', 0, { vol: .7 }); later(() => setSt('open'), 1900);
    };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 1100); return () => window.clearTimeout(t); }, [auto, st, gi]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (e.repeat || (e.key === 'Enter' && e.target instanceof HTMLButtonElement) || st !== 'trial' || !q) return;
        const i = Math.max('abcd'.indexOf(e.key.toLowerCase()), '1234'.indexOf(e.key));
        if (i >= 0 && e.key.length === 1) choose(i); else if (e.key === 'Enter') { if (ph === 'wait') look(); else if (ph === 'done') toMem(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    const knock = (d = 0, o: { vol: number; rate: number }) => { for (const k of [0, 450]) { snd('click', d + k, o); snd('stomp', d + k + 8, { vol: o.vol * .3, rate: 1.5 }); } };
    const onLine = useCallback((l: L) => {
        setLine(l);
        if (l.fx === 'knock') knock(500, { vol: 1, rate: .55 });
        if (l.fx === 'back') knock(700, { vol: .9, rate: .4 });
        if (l.fx === 'quake') snd('rumble', 100, { vol: .8, rate: .6 });
        if (l.fx === 'thunder') { snd('thunder-hit', 150, { vol: .7, rate: .8 }); snd('rumble', 500, { vol: .9, rate: .7 }); }
        if (l.fx === 'splash') { snd('splash', 0, { vol: .9, rate: .7 }); snd('wind', 500, { vol: .5, rate: .7 }); }
        if (l.fx === 'step') for (let i = 0; i < 3; i++) snd('stomp', 300 + i * 1010, { vol: .6, rate: .6 });
        if (l.fx === 'shut') { snd('stomp', 0, { vol: 1, rate: .7 }); snd('rumble', 200, { vol: .5, rate: .6 }); }
        if (l.fx === 'open') { snd('level', 200, { vol: .8 }); snd('chime', 900, { vol: .7 }); }
        if (l.fx === 'soft') snd('stomp', 700, { vol: .3, rate: .6 });
        if (l.fx === 'roar') { snd('super', 600, { vol: 1, rate: .7 }); snd('rumble', 900, { vol: 1, rate: .6 }); }
    }, []);
    useEffect(() => { if (st === 'title') snd('wind', 100, { vol: .5, rate: .6 }); if (st === 'name') { snd('stomp', 0, { vol: .9 }); snd('level', 200, { vol: .7 }); } }, [st]);
    const toDown = useCallback(() => { onSeen(); setSt('down'); }, [onSeen]);

    const TALK: Partial<Record<St, [L[], () => void]>> = {
        night: [NIGHT, () => setSt('title')], down: [DOWN, () => setSt('trial')], mem: [MEM[gi], memEnd], last: [LAST, () => setSt('ask')], lie: [LIE, () => setSt('ask')], open: [OPEN, () => setSt('meet')], meet: [MEET, () => setSt('name')],
        back: [BACK, () => onWin(once)], after: [AFTER, () => { snd('stomp', 0, { vol: .8 }); setSt('end'); }],
    }, now = TALK[st];
    const scene: Scene = st === 'title' ? 'lull' : st === 'trial' ? 'close' : st === 'name' ? 'back' : st === 'ask' ? 'storm' : st === 'end' ? 'king' : line?.sc ?? now?.[0][0].sc ?? 'harbor';
    const wide = ['meet', 'name', 'back', 'after', 'end'].includes(st), open = wide ? 1 : st === 'lie' || shut ? 0 : st === 'trial' || st === 'mem' ? GAP[done] : ['last', 'ask', 'open'].includes(st) ? GAP[5] : GAP[0];
    const side = !!now && !!line && line.art !== false && !!(line.art || ART[line.k]);
    const box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const, small = { wordBreak: 'auto-phrase', textWrap: 'balance' } as unknown as React.CSSProperties;

    return (
        <div className="ko-root" data-garan={st} data-ph={ph} data-look={gi} style={{ position: 'fixed', inset: 0, zIndex: 92, background: INK, color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            {(st !== 'night' || lit) && <div style={{ ...box, animation: shut || st === 'lie' ? `ga-shut .42s ${st === 'lie' ? '.05s ' : ''}both` : undefined }}><GaranScene key={scene} sc={scene} v={{ open, talk, side, trial: st === 'trial', burst: st === 'meet' || st === 'name' }} /></div>}
            {now && (st !== 'night' || lit) && <Talk key={st + (st === 'mem' ? gi : '')} list={now[0]} onLine={onLine} onTalk={setTalk} onEnd={now[1]} />}

            {st === 'title' && (
                <button data-garan-title onClick={toDown} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(6,8,24,0) 62%, rgba(6,8,24,.72) 80%)', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 12, paddingBottom: '9vh' }}>
                    <span style={{ fontSize: 13, letterSpacing: 8, color: WARM, textShadow: '0 1px 6px #000', animation: 'ko-in 1.2s 1s both' }}>{solo?.part ?? '声の国'}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(32px, 9.2vw, 84px)', lineHeight: 1.2, letterSpacing: '.04em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(140,170,255,.9), 0 2px 10px #060818', animation: 'ko-in 1.8s .3s both' }}>海は、静かですか</span>
                    <span style={{ marginTop: 10, fontSize: 11, color: WARM, animation: 'ko-in 1s 2s both' }}>▼</span>
                </button>
            )}

            {!auto && !solo?.noSkip && st === 'trial' && <Skip on={pass} />}
            {st === 'trial' && !auto && (
                <div data-garan-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: ph === 'done' ? '80%' : '66%', overflowY: 'auto', padding: `${ph === 'done' ? 18 : 30}px 18px calc(env(safe-area-inset-bottom) + 14px)`, background: 'linear-gradient(180deg, rgba(10,7,22,0), rgba(10,7,22,.86) 16%, #0A0716 55%)' }}>
                    <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
                        {!q && !err && <p style={{ fontSize: 14, color: DIM, margin: '40px 0' }}>窓の灯りを、さがしている</p>}
                        {err && <div style={{ margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>窓の声が、うまく届かなかった。</p><button className="ga-go" onClick={() => void load()}>もう一度</button></div>}
                        {q && !err && ph === 'wait' && (
                            <div style={{ animation: 'ko-up .5s both' }}>
                                <p style={{ fontFamily: serif, fontSize: 21, fontWeight: 900, lineHeight: 1.6, margin: '0 0 2px', color: '#FFE9DD', textShadow: '0 0 16px rgba(255,170,130,.7)' }}>{['「……そとは、どうなってるの。」', '「……つぎは？」', '「もっと、おしえて。」', '「あっちの まどは？」', '「……さいごの、まど。」'][gi]}</p>
                                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: DIM, margin: '0 0 16px', ...small }}>{gi === 0 ? 'ほんとうのことを伝えると、扉が開く。' : gi === 4 ? 'あと1つで、扉が開く。' : `扉が開くまで、あと${5 - gi}つ。`}</p>
                                <button data-garan-look className="ga-go" onClick={look}>窓を のぞく</button>
                            </div>
                        )}
                        {q && !err && ph === 'run' && (<>
                            <img key={q.ph} data-garan-photo className="ga-p" src={q.ph} alt="窓の向こうのようす" style={{ ['--ph' as string]: 'clamp(150px, 27vh, 300px)', animation: 'ko-in .5s both' }} />
                            <p data-garan-tell style={{ margin: '7px 0 6px', fontFamily: serif, fontSize: shut ? 22 : 17, lineHeight: '32px', fontWeight: 900, color: shut ? '#FFB3BC' : WARM, textShadow: shut ? '0 0 16px rgba(255,90,120,.9)' : undefined, whiteSpace: 'nowrap' }}>{shut ? '「……うそ。」' : 'ほんとうのことを、言っているのは？'}</p>
                            <div style={{ display: 'flex', gap: 9 }}>{q.c.map((_, i) => <button key={i} data-garan-c={i} data-now={seg === i ? 1 : 0} data-x={out.includes(i) ? 1 : 0} className="ga-abc" onClick={() => choose(i)}>{'ABCD'[i]}</button>)}</div>
                            <button data-garan-again className="ga-sub" onClick={() => { rep.current += 1; play(q); }}>もう一度 聞く</button>
                        </>)}
                        {q && !err && ph === 'done' && (
                            <div data-garan-res={out.length} style={{ animation: 'ko-up .4s both' }}>
                                <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 900, lineHeight: 1.6, margin: '0 0 9px', color: '#FFE9DD', textShadow: '0 0 18px rgba(255,170,130,.8), 0 1px 5px #000', ...small }}>{`「${SAY[q.k] || '……ほんとだ。'}」`.replace(/([。？])(?=　?……)/g, '$1\u0001').split('\u0001').map((s, i) => <span key={i} style={{ display: 'inline-block' }}>{s}</span>)}</p>
                                <img className="ga-p" src={q.ph} alt="窓の向こうのようす" style={{ ['--ph' as string]: 'clamp(84px, 16.5vh, 190px)' }} />
                                <div style={{ textAlign: 'left', margin: '9px 0 5px' }}>{q.c.map((c, i) => <div key={i} style={{ display: 'flex', gap: 9, padding: '2.5px 0', fontSize: 14.5, lineHeight: 1.4, color: i === q.a ? '#FFE2A0' : out.includes(i) ? '#FF9CA8' : 'rgba(226,214,232,.68)', fontWeight: i === q.a ? 800 : 500 }}><b style={{ fontFamily: num, width: 15, flex: 'none' }}>{'ABCD'[i]}</b><span style={{ textDecoration: out.includes(i) ? 'line-through' : undefined }}>{c}</span></div>)}</div>
                                <p style={{ margin: '0 0 8px', fontSize: 12.5, lineHeight: 1.6, color: '#CFC3D2', textAlign: 'left' }}>{q.n}</p>
                                <button data-garan-next className="ga-go" onClick={toMem}>扉が、すこし開いた</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {!auto && !solo?.noLeave && st === 'trial' && ph === 'wait' && <button data-garan-leave className="ga-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))', textShadow: '0 1px 6px #000' }}>← いったん離れる</button>}

            {st === 'ask' && !said && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 20px calc(env(safe-area-inset-bottom) + 9vh)', background: 'linear-gradient(180deg, rgba(10,7,22,0), rgba(10,7,22,.88) 50%)', textAlign: 'center', animation: 'ko-up .9s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(22px, 6vw, 34px)', fontWeight: 900, lineHeight: 1.6, margin: '0 0 22px', color: '#FFE9DD', textShadow: '0 0 20px rgba(255,170,130,.9), 0 2px 8px #000' }}><span style={{ display: 'inline-block' }}>「ねえ。</span><span style={{ display: 'inline-block' }}>いま、海は しずか？」</span></p>
                    <div style={{ display: 'flex', gap: 12, maxWidth: 440, margin: '0 auto' }}>
                        <button data-garan-ask="no" data-x={lied ? 1 : 0} className="ga-ask" onClick={() => answer(false)}>静かだよ</button>
                        <button data-garan-ask="yes" className="ga-ask" onClick={() => answer(true)}>荒れてる</button>
                    </div>
                </div>
            )}
            {st === 'ask' && said && <b style={{ position: 'absolute', left: 0, right: 0, top: '46%', textAlign: 'center', fontFamily: serif, fontSize: 'clamp(46px, 14vw, 100px)', fontWeight: 900, whiteSpace: 'nowrap', textShadow: '0 0 30px #FF9A7A, 0 2px 12px #0A0716', animation: 'ga-say 1.9s both' }}>荒れてる</b>}

            {st === 'name' && (
                <button data-garan-name onClick={() => setSt('back')} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(10,7,22,0) 48%, rgba(10,7,22,.94) 84%)', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '9vh', fontFamily: 'inherit' }}>
                    <img src={ARMOR} alt="" style={{ position: 'absolute', left: '50%', top: '5vh', height: 'min(66vh, 560px)', maxWidth: '96vw', objectFit: 'contain', translate: '-50% 0', filter: 'drop-shadow(0 0 22px rgba(255,190,150,.75))', animation: 'ko-in 1.2s both' }} />
                    <span style={{ position: 'relative', fontSize: 13, letterSpacing: .5, color: WARM, textShadow: '0 1px 6px #000, 0 0 4px #000', animation: 'ko-up .8s .5s both' }}>からっぽなのに、ひとりだけ守りぬいた鎧</span>
                    <span style={{ position: 'relative', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(46px, 14.4vw, 108px)', lineHeight: 1.3, letterSpacing: '.04em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(255,150,130,.95), 0 4px 0 #1D0A14', animation: 'ko-name .6s cubic-bezier(.2,1,.3,1) both' }}>ガランドン</span>
                    <span style={{ position: 'relative', marginTop: 14, fontSize: 11, color: WARM, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {st === 'end' && (
                <div data-garan-end style={{ ...box, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 8vh', boxSizing: 'border-box', textAlign: 'center', background: 'linear-gradient(180deg, rgba(10,7,22,0) 50%, rgba(10,7,22,.94) 78%)' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(19px, 5.1vw, 29px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both' }}><span style={{ display: 'inline-block' }}>奪われた声が、</span><span style={{ display: 'inline-block' }}>獅子の姿で 目をさます。</span></p>
                    <p style={{ fontSize: 14, letterSpacing: 6, color: WARM, margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    {onNext && <button data-garan-on className="ga-go" onClick={onNext} style={{ marginBottom: 8, animation: 'ko-in 1s 2.6s both' }}>このまま、声の王のもとへ</button>}
                    {!(solo?.noStay && onNext) && <button data-garan-close className={onNext ? 'ga-sub' : 'ga-go'} onClick={onAfter} style={{ animation: 'ko-in 1s 2.6s both' }}>ガランドンと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}
