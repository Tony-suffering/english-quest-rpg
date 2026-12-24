'use client';
/**
 * 第2部「声の国」の開幕(2026-12-22 本人「俺がわくわくするストーリー場面そのたを全力で作ってください」)
 *
 * 王城で言葉が戻った夜、こんどは声が消える。残った声は、配達人の瓶の中の5本だけ。
 * 瓶を開けて英語(TOEIC Part 2 の本番の形)を聞き取ると、声が狼の胸の日食に吸いこまれ、暗闇から姿が出てくる。3本届くと、狼が初めて吠える。
 * 吠える声は、作った音ではなく、いま自分が聞き取った声が いっぺんに返ってくる。
 *
 * act 'open' = 声が消える夜 → 瓶 → 遠吠え。終わったら onWin(呼ぶ側が仲間にする)
 * act 'after' = 仲間にしたあとの引き。遠吠えを聞いた者がいる
 */
import { enLines, enName, LangChip, useKoeEn } from './koeEn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import type { Solo } from './solo';

export type KoeQ = { k: string; au: string; p: string; c: string[]; a: number; n: string };
type Who = 'narr' | 'kai' | 'haru' | 'kol' | 'unk' | 'moz' | 'shi' | 'isa' | 'old' | 'hit' | 'gou' | 'sio' | 'hot' | 'sji' | 'past' | 'vo' | 'log' | 'bin';
/** cut = その文字数で声が途切れ、文字が飛び散る / gone = 口は動くが声にならない / hold = その間は送れない(ミリ秒) */
export type L = { k: Who; t: string; bg?: 'castle' | 'grey' | 'dark' | 'dawn' | 'sky'; cut?: number; gone?: boolean; art?: string; fx?: 'ring' | 'bolt' | 'flash' | 'quake' | 'cut' | 'smash' | 'needle' | 'ray' | 'bell' | 'knock'; /** 後ろに敷く動く場面(ChikuScene)。KoeTale では 後ろの絵(kori/fox など) */ sc?: string; /** 後ろの絵の、見せたい横の場所(0〜1) */ look?: number; /** 話す人の絵を出さない */ bare?: boolean };
const NAME: Record<Who, string> = { narr: '', kai: 'トワキ', haru: 'ホサク', unk: '？？？', kol: '瓶の配達人 コルリ', moz: '音を狩る男 モズ', shi: '声を捨てた女王 シジマ', isa: '灯台の無線番 イサリ', old: 'レコードの声', hit: 'モズの妹 ヒタキ', gou: '声の王', sio: 'ホサクの弟子 シオン', hot: '戸の前の剣士 ホトギリ', sji: 'シジマ', past: '四十年前の シジマ', vo: '王の中の声', log: '灯台の日誌', bin: '瓶の中の声' };
const ART: Partial<Record<Who, string>> = { kai: '/quest/kai.webp', haru: '/quest/haru.webp', unk: '/duel/koe/c01.webp', kol: '/duel/koe/c01.webp', moz: '/duel/koe/c04.webp', shi: '/duel/koe/c02.webp', isa: '/duel/koe/c03.webp', sji: '/duel/koe/c02.webp' };
const WOLF = '/monster/m152.webp', BOLT = '/duel/koe/s03.webp';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';
const ICE = '#B9C8FF', PALE = '#F3F1FF', WARM = '#FFD98A';
const NEED = 3, BOTTLES = 5;
/** 絵の中の、日食と目の場所(割合) */
const HOLE = { x: .811, y: .376, r: .056 }, EYE = { x: .803, y: .141 };

export const NIGHT: L[] = [
    { k: 'narr', t: '言葉が戻った、その夜。', bg: 'castle' },
    { k: 'kai', t: '眠れねえ。なあ、おまえが取り戻した言葉、ひとつ言ってみろよ。でかい声で。', bg: 'castle' },
    { k: 'haru', t: '夜中だぞ。城じゅうが起きる。', bg: 'castle' },
    { k: 'kai', t: 'いいだろ、せっかく戻ったんだ。じゃあ、おれからな。聞いてろよ、いちばん好きな言葉は', bg: 'castle', cut: 41 },
    { k: 'kai', t: 'おい　なんだこれ　聞こえてるか　おい', bg: 'grey', gone: true },
    { k: 'narr', t: '口は、動いている。', bg: 'grey' },
    { k: 'narr', t: '鐘が揺れている。犬が吠えている。……音が、しない。', bg: 'grey' },
    { k: 'narr', t: '言葉は、戻った。消えたのは、声のほうだった。', bg: 'dark' },
];
const MEET: L[] = [
    { k: 'unk', t: 'しっ。……って言っても、だれも音なんか出せないか。', bg: 'dark' },
    { k: 'unk', t: 'わたしの声は聞こえるでしょ。瓶に入れて、持ち歩いてるから。', bg: 'dark' },
    { k: 'kol', t: 'コルリ。声の配達人。島じゅうの声を、一晩でのみこんだ狼を追ってる。', bg: 'dark' },
    { k: 'kol', t: '残った声は、この5本だけ。瓶を開けたら、中の声をよく聞いて。', bg: 'dark' },
    { k: 'kol', t: 'ちゃんと聞き取れた声だけが、あいつに届く。……いるよ。もう、目の前に。', bg: 'dark' },
];
const BACK: L[] = [
    { k: 'kai', t: '好きな言葉は！　……お？　出てる。声、出てるぞ！', bg: 'castle' },
    { k: 'kol', t: '盗んだんじゃなかった。この子、みんなの声を 隠してたんだ。', bg: 'castle' },
    { k: 'kol', t: '……隠すって、だれから？', bg: 'castle' },
];
const AFTER: L[] = [
    { k: 'narr', t: '遠吠えは、城をこえ、海をこえた。', bg: 'dark', fx: 'ring' },
    { k: 'moz', t: '……やっと鳴いたな。', bg: 'dark' },
    { k: 'moz', t: '三年探した。黙っていれば、見つからずにすんだのに。', bg: 'dark' },
    { k: 'narr', t: '海の向こうに、音のない国がある。女王が鈴を振る。鈴は、鳴らない。', bg: 'dark', art: '/duel/koe/c02.webp' },
    { k: 'shi', t: '声があるから、人は人を傷つける。……ひとつ残らず、ここへ。', bg: 'dark' },
    { k: 'narr', t: '城の、ずっと下で。千年つながれていた鎖が、1本 切れた。', bg: 'dark', fx: 'bolt' },
];
/** 1本届くたびに分かること */
const TELL = ['狼が、顔を上げた。', 'のどの奥に、声がある。ひとりじゃない。何千人もだ。', ''];

export const CSS = `
@keyframes ko-in{from{opacity:0}to{opacity:1}}
@keyframes ko-line{0%{transform:scaleX(0);opacity:1}5%{transform:scaleX(1)}30%{opacity:.9}100%{transform:scaleX(1);opacity:.25}}
@keyframes ko-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes ko-side{from{opacity:0;transform:translateX(46px)}to{opacity:1;transform:none}}
@keyframes ko-ghost{0%{opacity:0;transform:none;filter:blur(3px)}30%{opacity:.85;filter:blur(0)}100%{opacity:0;transform:translateY(-22px);filter:blur(5px)}}
@keyframes ko-fly{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r));filter:blur(3px)}}
@keyframes ko-title{0%{opacity:0;letter-spacing:.9em;filter:blur(12px)}35%{opacity:1;filter:blur(0)}100%{opacity:1;letter-spacing:.34em}}
@keyframes ko-breath{0%,100%{transform:scale(1)}50%{transform:scale(1.014) translateY(-3px)}}
@keyframes ko-eye{0%,38%,46%,100%{opacity:1}42%{opacity:0}}
@keyframes ko-bottle{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-7px) rotate(2deg)}}
@keyframes ko-hint{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes ko-shake{0%,100%{transform:none}10%{transform:translate(-9px,5px)}25%{transform:translate(8px,-7px)}40%{transform:translate(-7px,-4px)}55%{transform:translate(6px,6px)}70%{transform:translate(-4px,3px)}85%{transform:translate(3px,-2px)}}
@keyframes ko-burst{0%{opacity:0}4%{opacity:1}22%{opacity:.35}100%{opacity:0}}
@keyframes ko-word{0%{opacity:0;transform:translate(-50%,-50%) scale(.15)}16%{opacity:1}74%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.12)}}
@keyframes ko-name{0%{opacity:0;transform:scale(2.1);filter:blur(10px)}55%{opacity:1;transform:scale(.97);filter:blur(0)}100%{opacity:1;transform:none}}
@keyframes ko-bolt{0%,8%,14%,36%,100%{opacity:0}2%,6%{opacity:1}16%,24%{opacity:.95}}
.ko-abc{flex:1;min-width:0;height:84px;border-radius:18px;border:1.5px solid rgba(185,200,255,.38);background:rgba(18,20,44,.72);color:${PALE};font-family:${num};font-size:30px;cursor:pointer;transition:border-color .15s,box-shadow .15s,background .15s,transform .1s}
.ko-abc:active{transform:scale(.96)}
.ko-abc[data-now="1"]{border-color:${WARM};background:rgba(92,66,20,.6);box-shadow:0 0 26px rgba(255,217,138,.5);color:#FFF3D2}
.ko-abc:focus-visible,.ko-go:focus-visible{outline:3px solid ${WARM};outline-offset:2px}
.ko-go{min-height:52px;padding:0 28px;border-radius:99px;border:0;background:linear-gradient(180deg,#F4F1FF,#AFC0FF);color:#14183A;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 26px rgba(150,175,255,.45)}
.ko-sub{min-height:44px;padding:0 16px;border:0;background:none;color:${ICE};font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer}
@media (prefers-reduced-motion:reduce){.ko-root *{animation-duration:.01s!important}}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-koe-panel]{max-height:97%!important}}
`;

/** 昼の城の絵を、月夜にする */
export const Night = () => <><div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #16225E, #2C3A86 46%, #1A2050)', mixBlendMode: 'multiply' }} /><div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 80% 9%, #FFFDF0 0 24px, rgba(255,250,220,.42) 27px, rgba(190,205,255,.2) 92px, transparent 230px)' }} /></>;

/** 昼の城の絵を、朝焼けにする */
export const Dawn = () => <><div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #5A5FB4, #E79AA0 48%, #8A6C9C)', mixBlendMode: 'multiply' }} /><div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 14% 40%, rgba(255,226,170,.75), rgba(255,170,130,.22) 34%, transparent 62%)', mixBlendMode: 'screen' }} /></>;

/** 会話の1行。film の場面と同じ、下に大きく出す形 */
/** 英語の場面をとばして、物語の続きへ(2026-12-23 本人「ストーリーを確認したいので、英語の問題はスキップできるように 全部」) */
export const Skip = ({ on }: { on: () => void }) => <button data-koe-skip onClick={on} style={{ position: 'absolute', zIndex: 5, right: 4, top: 'max(4px, env(safe-area-inset-top))', minHeight: 44, padding: '0 14px', border: 0, background: 'none', color: PALE, fontSize: 13, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', textShadow: '0 1px 6px #000, 0 0 3px #000' }}>英語をとばす →</button>;

export function Lines({ list: raw, onEnd, onLine }: { list: L[]; onEnd: () => void; onLine?: (l: L, i: number) => void }) {
    const en = useKoeEn(), list = useMemo(() => enLines(raw, en), [raw, en]);
    const [i, setI] = useState(0), [n, setN] = useState(0), [lost, setLost] = useState(false), born = useRef(0);
    const l = list[i], len = l.gone ? 0 : l.cut ?? l.t.length, full = useRef(len);
    useEffect(() => { full.current = len; });   // 字送りは いまの文の長さまで(英語に切りかわった時、最初に描いた日本語の字数で 止まらないように)
    useEffect(() => { setN(0); setLost(false); born.current = performance.now(); onLine?.(l, i); if (l.gone) return; const t = window.setInterval(() => setN(v => (v >= full.current ? v : v + 1)), 34); return () => window.clearInterval(t); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps
    // 途切れる行: 最後の字が出た瞬間に音が消え、字が飛び散って 次へ
    useEffect(() => { if (l.cut === undefined || n < l.cut) return; setLost(true); snd('vanish', 0, { vol: .8 }); const t = window.setTimeout(() => setI(v => Math.min(v + 1, list.length - 1)), 1500); return () => window.clearTimeout(t); }, [n, l, list.length]);
    const ready = l.gone ? true : n >= len;
    const tap = useCallback(() => {
        if (l.cut !== undefined) { if (n < l.cut) setN(l.cut); return; }
        if (l.gone) { if (performance.now() - born.current < 1500) return; } else if (n < l.t.length) { setN(l.t.length); return; }
        if (i + 1 < list.length) setI(i + 1); else onEnd();
    }, [i, l, n, list.length, onEnd]);
    useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [tap]);
    const bg = l.bg || 'dark', art = l.bare ? undefined : l.art || ART[l.k];
    return (
        <div data-koe-line={i} data-koe-who={l.k} onClick={tap} style={{ position: 'absolute', inset: 0, cursor: 'pointer', overflow: 'hidden' }}>
            <LangChip ja={(l as { ja?: string }).ja} />
            {bg !== 'dark' && bg !== 'sky' && <img src="/quest/bg900.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transition: 'filter 1.4s', filter: bg === 'grey' || lost ? 'grayscale(1) brightness(.3) contrast(1.15)' : 'brightness(1) saturate(.8)' }} />}
            {bg === 'castle' && <Night />}
            {bg === 'dawn' && <Dawn />}
            {l.fx === 'cut' && bg === 'dawn' && <i aria-hidden style={{ position: 'absolute', left: '-10%', top: '27%', width: '125%', height: 4, background: 'linear-gradient(90deg, rgba(255,255,255,0), #fff 40%, #fff)', boxShadow: '0 0 16px #BFF3FF', transformOrigin: '0 50%', rotate: '-14deg', animation: 'ko-line 5s .5s both' }} />}
            {l.fx === 'bolt' && <img src={BOLT} alt="" style={{ position: 'absolute', left: '50%', top: '8%', width: 'min(92vw, 58vh)', marginLeft: 'calc(min(92vw, 58vh) / -2)', filter: 'brightness(.16) contrast(1.5) drop-shadow(0 0 16px #FFE9A8)', animation: 'ko-bolt 3.4s .7s linear infinite both' }} />}
            {art && <img key={art} data-koe-art src={art} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: 'max(150px, 19vh)', height: 'min(66vh, 640px)', maxWidth: '96%', objectFit: 'contain', objectPosition: '50% 100%', filter: `${bg === 'grey' || lost ? 'grayscale(1) brightness(.6) ' : l.k === 'moz' && art === ART.moz ? 'brightness(.62) contrast(1.1) ' : ''}drop-shadow(0 0 26px ${l.k === 'unk' || l.k === 'kol' || l.k === 'isa' ? 'rgba(255,217,138,.35)' : l.k === 'moz' && art === ART.moz ? 'rgba(220,38,60,.5)' : 'rgba(120,140,255,.35)'})`, transition: 'filter 1s', animation: 'ko-side .7s cubic-bezier(.2,.8,.3,1) both' }} />}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '96px 24px calc(env(safe-area-inset-bottom) + 30px)', background: 'linear-gradient(180deg, rgba(5,5,14,0), rgba(5,5,14,.88) 44%, #05050E)', textAlign: 'center' }}>
                <div style={{ maxWidth: 640, margin: '0 auto', minHeight: 122 }}>
                    <div style={{ height: 24, fontSize: 12.5, fontWeight: 900, letterSpacing: 2, color: l.k === 'moz' ? '#FF8E9B' : l.k === 'kol' || l.k === 'unk' || l.k === 'isa' ? WARM : ICE }}>{enName(NAME[l.k], en)}</div>
                    <div data-koe-text style={{ fontSize: 'clamp(17px, 1.6vw + 8px, 23px)', lineHeight: 1.8, fontWeight: 700, color: PALE, textShadow: '0 2px 10px #000, 0 0 3px #000', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'], textWrap: 'balance' }}>
                        {l.gone ? [...l.t].map((c, k) => <span key={k} style={{ display: 'inline-block', minWidth: c === '　' ? '1em' : undefined, opacity: 0, animation: `ko-ghost 1s ${(k * .09).toFixed(2)}s both` }}>{c}</span>)
                            : lost ? [...l.t.slice(0, n)].map((c, k) => <span key={k} style={{ display: 'inline-block', ['--x' as string]: `${Math.round(Math.sin(k * 7.3) * 120)}px`, ['--y' as string]: `${-60 - (k * 53) % 170}px`, ['--r' as string]: `${(k * 67) % 180 - 90}deg`, animation: `ko-fly 1.1s ${((l.t.length - k) * .012).toFixed(2)}s ease-in both` }}>{c}</span>)
                                : <>{l.t.slice(0, n)}<span style={{ opacity: 0 }}>{l.t.slice(n)}</span></>}
                    </div>
                </div>
                <div style={{ height: 14, fontSize: 11, color: ICE, opacity: ready && l.cut === undefined ? 1 : 0, animation: 'ko-hint 1.4s ease-in-out infinite' }}>▼</div>
            </div>
        </div>
    );
}

/** 声の入った瓶。gone = 空 / lit = いま開いている。別の入口の「最初の瓶」も 同じ絵を使う */
export const Bottle = ({ s, st }: { s: number; st: 'full' | 'lit' | 'ok' | 'ng' }) => {
    const c = st === 'ng' ? '#3A3F5C' : st === 'ok' ? '#7F93E8' : WARM;
    return (
        <svg width={s} height={s * 1.6} viewBox="0 0 40 64" aria-hidden style={{ display: 'block', filter: st === 'full' || st === 'lit' ? `drop-shadow(0 0 ${s / 5}px ${c})` : undefined }}>
            {st === 'full' && <rect x="15" y="1" width="10" height="9" rx="2" fill="#9A6B3C" />}
            <path d="M15 9h10v9c0 4 9 7 9 17v20a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7V35c0-10 9-13 9-17z" fill={st === 'ng' || st === 'ok' ? 'rgba(120,135,200,.12)' : 'rgba(255,225,160,.2)'} stroke={st === 'ng' ? '#4B5072' : '#D8E0FF'} strokeWidth="1.6" />
            {(st === 'full' || st === 'lit') && <><path d="M8 38c5-4 8 3 13 0s7-3 11 0v16a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill={c} opacity=".75" /><circle cx="20" cy="47" r="5" fill="#FFFBEA" /></>}
            {st === 'ok' && <circle cx="20" cy="46" r="4" fill="none" stroke={ICE} strokeWidth="1.6" />}
            <path d="M11 36c0-6 5-8 6-12" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".55" />
        </svg>
    );
};

type Cut = Record<string, [number, number][]>;
type Ring = { t: number; c: string; w: number; v: number };

export default function Koe({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, solo }: {
    auto?: boolean; act: 'open' | 'after'; /** 夜の話を もう見た人は、狼の前から */ skipNight?: boolean;
    /** 新しい瓶の中身を5本。have = いま手に持っている瓶の鍵(別の入口が 瓶を足す時だけ渡す。旅は 引数なしで呼ばれる) */ draw: (have?: string[]) => Promise<KoeQ[]>;
    onSeen: () => void; onUsed: (ks: string[]) => void; onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話(ライゴク)へ */ onNext?: () => void;
    /** true のあいだ、旅の曲を止める */ setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から 1本道で遊ぶ時だけ渡す。省くと いままでと同じ動き */ solo?: Solo<L>;
}) {
    const [st, setSt] = useState<'night' | 'title' | 'meet' | 'trial' | 'lost' | 'howl' | 'name' | 'back' | 'after' | 'end'>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [qs, setQs] = useState<KoeQ[]>([]), [qi, setQi] = useState(0), [res, setRes] = useState<boolean[]>([]), [pick, setPick] = useState<number | null>(null);
    const [open, setOpen] = useState(false), [seg, setSeg] = useState(-1), [err, setErr] = useState(false), [howlAt, setHowlAt] = useState(0);
    const ok = res.filter(Boolean).length, ng = res.length - ok, q = qs[qi];
    const root = useRef<HTMLDivElement | null>(null), cv = useRef<HTMLCanvasElement | null>(null), wolf = useRef<HTMLDivElement | null>(null), body = useRef<HTMLImageElement | null>(null), jar = useRef<HTMLDivElement | null>(null);
    const ac = useRef<AudioContext | null>(null), an = useRef<AnalyserNode | null>(null), bufs = useRef<Record<string, AudioBuffer>>({}), raw = useRef<Record<string, ArrayBuffer>>({}), cuts = useRef<Cut>({});
    const playing = useRef<{ src: AudioBufferSourceNode; k: string; t0: number } | null>(null), rings = useRef<Ring[]>([]), pow = useRef({ st, ok: 0, howl: 0 }), good = useRef<KoeQ[]>([]);
    pow.current = { st, ok, howl: howlAt };
    // ── 別の入口(solo)から来た時だけ 効く物。solo が無ければ、数も 語りも いままでのまま ──
    /** 負けの画面を出さずに、3本届くまで 瓶を足していく(別の入口の第一夜だけ) */
    const carry = !!solo?.carry;
    /** 遠吠えに要る本数。負けが続いた人には 1本ずつ下げる(1本まで)。carry の時は 下げない(負けが無い) */
    const need = solo && !carry ? Math.max(1, NEED - Math.max(0, Math.floor(solo.ease || 0))) : NEED;
    /** いま手に持っている瓶(足す時に その鍵を draw へ渡す) */
    const held = useRef<KoeQ[]>([]); held.current = qs;
    /** 夜の語り。開いた時に渡された物を 最後まで使う(途中で並びが変わると、途切れる行が もう一度 鳴る) */
    const [night] = useState<L[]>(() => { const n = solo?.night; return n && n.length ? n : NIGHT; });
    /** その瓶で「もう一度 聞く」を押した回数 / もう答えた問いの鍵 */
    const again = useRef(0), asked = useRef(new Set<string>());
    // 最初の1行は、城とトワキの絵がそろってから(遅い回線でも 2.5秒で始める)
    const [lit, setLit] = useState(false);
    useEffect(() => { let on = true; const im = (s: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; }); void Promise.race([Promise.all([im('/quest/bg900.webp'), im(ART.kai as string), im(ART.haru as string)]), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (on) setLit(true); }); return () => { on = false; }; }, []);

    useEffect(() => { sndWarm(['vanish', 'pop', 'chime', 'shatter', 'rumble', 'super', 'summon', 'wind', 'charge', 'thunder-hit', 'weak']); for (const s of [WOLF, BOLT, '/quest/bg900.webp', ...Object.values(ART)]) { const im = new Image(); im.src = s as string; } }, []);
    // 差しかえた語りに 石をたたく行がある時だけ、その音を先に読む(読みこみが遅れると 1打めが鳴らない)
    useEffect(() => { if (night.some(l => l.fx === 'knock')) sndWarm(['stomp']); }, [night]);
    useEffect(() => { setQuiet(st !== 'night' && st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); try { playing.current?.src.stop(); } catch { /* もう止まっている */ } void ac.current?.close().catch(() => 0); ac.current = null; an.current = null; }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try {
            const [list, cut] = await Promise.all([draw(), fetch('/quest/koe-cut.json').then(r => r.json())]);
            cuts.current = cut; raw.current = {}; bufs.current = {}; good.current = [];
            await Promise.all(list.map(async x => { const r = await fetch(x.au); if (!r.ok) throw new Error(x.au); raw.current[x.k] = await r.arrayBuffer(); }));
            setQs(list); setQi(0); setRes([]); setPick(null); setOpen(false);
        } catch { setErr(true); }
    }, [draw]);
    /** carry: 手持ちの瓶を使い切った時に、つぎの瓶を 後ろに足す(next が qi を 1つ進めてから呼ぶ)。届いた瓶・答えの並び・読んだ音は 消さない */
    const more = useCallback(async () => {
        setErr(false);
        try {
            const list = await draw(held.current.map(x => x.k)); if (!list.length) throw new Error('no bottle');
            await Promise.all(list.map(async x => { if (raw.current[x.k]) return; const r = await fetch(x.au); if (!r.ok) throw new Error(x.au); raw.current[x.k] = await r.arrayBuffer(); }));
            setQs(q => [...q, ...list]);
        } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !first.current) { first.current = true; void load(); } }, [act, load]);

    // ── 音: 瓶の中の声。鳴っている間の波を canvas が読む ──
    const engine = () => { if (!ac.current) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac.current = new C(); const a = ac.current.createAnalyser(); a.fftSize = 1024; a.smoothingTimeConstant = .7; a.connect(ac.current.destination); an.current = a; } void ac.current.resume(); return ac.current; };
    const bufOf = async (k: string) => { const c = engine(); if (!bufs.current[k]) bufs.current[k] = await c.decodeAudioData(raw.current[k].slice(0)); return bufs.current[k]; };
    const stop = () => { const p = playing.current; playing.current = null; setSeg(-1); if (p) try { p.src.stop(); } catch { /* 終わっている */ } };
    const play = async (x: KoeQ) => {
        stop();
        try { const b = await bufOf(x.k), c = engine(), src = c.createBufferSource(); src.buffer = b; src.connect(an.current!); const from = Math.max(0, (cuts.current[x.k]?.[0][0] ?? 0) - .12); src.start(0, from); const me = { src, k: x.k, t0: c.currentTime - from }; playing.current = me; src.onended = () => { if (playing.current === me) { playing.current = null; setSeg(-1); } }; } catch { setErr(true); }
    };
    const uncork = () => { if (!q || open) return; again.current = 0; setOpen(true); snd('pop', 0, { vol: .9 }); void play(q); };
    const answer = (i: number) => {
        if (!q || !open || pick !== null) return;
        const hit = i === q.a; stop(); setPick(i); setRes(r => [...r, hit]);
        if (hit) { good.current.push(q); snd('charge', 0, { vol: .6 }); snd('chime', .35, { vol: .8 }); snd('rumble', .5, { vol: .7 }); for (let k = 0; k < 3; k++) rings.current.push({ t: performance.now() + 350 + k * 170, c: '190,205,255', w: 3 - k * .7, v: .5 }); }
        else snd('weak', 0, { vol: .7 });
        // 別の入口: 当たり外れと 聞き直した回数を、入口の側へ返す(その問いへの最初の答えかは、鍵で覚える)
        const cb = solo?.onAnswer; if (cb) { const fresh = !asked.current.has(q.k); asked.current.add(q.k); cb({ k: q.k, ok: hit, first: fresh, replay: again.current }); }
    };
    const next = () => {
        if (pick === null) return;
        if (ok >= need) { onUsed(qs.slice(0, qi + 1).map(x => x.k)); setHowlAt(performance.now()); setSt('howl'); return; }
        if (!carry && ng > BOTTLES - need) { onUsed(qs.slice(0, qi + 1).map(x => x.k)); snd('vanish'); setSt('lost'); return; }
        setPick(null); setOpen(false); setQi(qi + 1);
        if (carry && qi + 1 >= qs.length) void more();   // 手持ちが尽きた。負けにせず、瓶を足す
    };
    const pass = () => { stop(); setHowlAt(performance.now()); setSt('howl'); };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 0); return () => window.clearTimeout(t); }, [auto, st]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (st !== 'trial' || e.repeat) return;
        const i = 'abc'.indexOf(e.key.toLowerCase()), j = '123'.indexOf(e.key), v = i >= 0 ? i : j;
        if (v >= 0 && e.key.length === 1) answer(v); else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) { if (!open) uncork(); else next(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    // ── 遠吠え: 口は閉じたまま、胸の日食から 聞き取った声が いっぺんに返る ──
    const [cry, setCry] = useState(0);   // 0 静けさ / 1 一行目 / 2 二行目 / 3 吠える
    useEffect(() => {
        if (st !== 'howl') return;
        const T: number[] = [], at = (ms: number, f: () => void) => T.push(window.setTimeout(f, ms));
        setCry(0); snd('charge', .3, { vol: .5, rate: .6 });
        at(700, () => setCry(1)); at(2700, () => setCry(2)); at(4300, () => snd('charge', 0, { vol: .9, rate: .7 }));
        at(4900, async () => {
            setCry(3); setHowlAt(performance.now());
            for (const [n, t, r] of [['super', 0, .7], ['summon', .05, .75], ['rumble', .1, .8], ['rumble', .8, .7], ['wind', .3, .7], ['wind', 1.1, .8], ['rumble', 1.7, .6]] as const) snd(n, t, { vol: 1, rate: r });
            for (let k = 0; k < 16; k++) rings.current.push({ t: performance.now() + k * 190, c: k % 3 ? '205,216,255' : '255,232,180', w: 5 - k * .2, v: 1.5 });
            try { navigator.vibrate?.([80, 40, 260, 60, 200]); } catch { /* 震えない端末 */ }
            const c = engine(), echo = c.createDelay(1), back = c.createGain(); echo.delayTime.value = .27; back.gain.value = .42; echo.connect(back); back.connect(echo); back.connect(an.current!);
            let n = 0;
            for (const x of good.current) for (const s of [0, x.a + 1]) { const z = cuts.current[x.k]?.[s]; if (!z) continue; const w = n++; const b = await bufOf(x.k).catch(() => null); if (!b) continue; const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; g.gain.value = .5; src.connect(g); g.connect(an.current!); g.connect(echo); src.start(c.currentTime + .1 + w * .42, z[0], z[1] - z[0]); }
        });
        at(10600, () => { setSt('name'); snd('stomp', 0, { vol: .9 }); });
        return () => T.forEach(t => window.clearTimeout(t));
    }, [st]);   // eslint-disable-line react-hooks/exhaustive-deps
    const flying = useMemo(() => good.current.flatMap(x => [x.p, x.c[x.a]]), [st]);   // eslint-disable-line react-hooks/exhaustive-deps

    // ── 描く: 塵が日食へ流れ、声の波が輪になって吸いこまれる。姿は 日食を中心に広がる ──
    useEffect(() => {
        const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return;
        let raf = 0, W = 0, H = 0, d = 1, r = 0, last = performance.now(), sg = -1; const wave = new Uint8Array(512);
        const P = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, f: Math.random() * 6.28 })), S: { x: number; y: number; a: number; t: number }[] = [];
        const fit = () => { d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; };
        fit(); window.addEventListener('resize', fit);
        const tick = (t: number) => {
            raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t; const o = pow.current;
            g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
            const on = ['trial', 'howl', 'name', 'lost'].includes(o.st), w = wolf.current?.getBoundingClientRect(), hx = w && on ? w.left + w.width * HOLE.x : W / 2, hy = w && on ? w.top + w.height * HOLE.y : H * .4, hr = w ? w.width * HOLE.r : 20;
            // いまの声の大きさ
            let v = 0; if (an.current && (playing.current || o.st === 'howl')) { an.current.getByteTimeDomainData(wave); for (let i = 0; i < 512; i++) v += Math.abs(wave[i] - 128); v = Math.min(1, v / 512 / 22); }
            const p = playing.current; if (p && ac.current) { const at = ac.current.currentTime - p.t0, z = cuts.current[p.k] || [], n = z.findIndex(([a, b]) => at >= a - .05 && at <= b + .12); if (n !== sg) { sg = n; setSeg(n); } } else if (sg !== -1) sg = -1;
            // 姿: 届いた数だけ 見える所が広がる。声が鳴っている間は 少しだけ明るくなる
            const cryOn = o.st === 'name' || (o.st === 'howl' && t - o.howl < 9000 && o.howl > 0 && rings.current.length > 0), want = !on ? 0 : cryOn ? 190 : o.st === 'howl' ? 60 : o.st === 'lost' ? 0 : [7, 25, 46, 62][Math.min(3, o.ok)] + v * 5;
            r += (want - r) * Math.min(1, dt * (cryOn ? 3.2 : 1.9));
            if (body.current) { const m = `radial-gradient(circle at ${HOLE.x * 100}% ${HOLE.y * 100}%, #000 ${Math.max(0, r - 6).toFixed(1)}%, rgba(0,0,0,.28) ${(r + 5).toFixed(1)}%, transparent ${(r + 17).toFixed(1)}%)`.replace(/^.*$/, x => r > 104 ? 'none' : x); body.current.style.maskImage = m; body.current.style.setProperty('-webkit-mask-image', m); }
            // 塵
            for (const q of P) { const x = q.x * W, y = q.y * H, dx = hx - x, dy = hy - y, l = Math.hypot(dx, dy) || 1, k = (on ? 10 + v * 210 : 4) * q.z * (cryOn ? -5 : 1); q.x += (dx / l * k + Math.sin(t / 1900 + q.f) * 5) * dt / W; q.y += (dy / l * k + Math.cos(t / 2300 + q.f) * 5) * dt / H; if (l < hr || q.x < -.05 || q.x > 1.05 || q.y < -.05 || q.y > 1.05) { q.x = Math.random(); q.y = Math.random(); } g.globalAlpha = .12 + q.z * .4 * (.6 + .4 * Math.sin(t / 600 + q.f)); g.fillStyle = q.z > .8 ? '#FFE9B8' : '#AFC0FF'; g.beginPath(); g.arc(x, y, q.z * 1.5, 0, 6.3); g.fill(); }
            // 声の光: 瓶の口から 日食へ
            if (p && jar.current) { const b = jar.current.getBoundingClientRect(); if (v > .1 && S.length < 70) for (let i = 0; i < 2; i++) S.push({ x: b.left + b.width / 2 + (Math.random() - .5) * 16, y: b.top + 6, a: (Math.random() - .5) * 2.2, t: 0 }); }
            g.globalCompositeOperation = 'lighter';
            for (let i = S.length - 1; i >= 0; i--) { const s = S[i]; s.t += dt / .95; if (s.t >= 1) { S.splice(i, 1); continue; } const e = s.t * s.t * (3 - 2 * s.t), x = s.x + (hx - s.x) * e + Math.sin(s.t * 3.14) * s.a * 70, y = s.y + (hy - s.y) * e; g.globalAlpha = Math.sin(s.t * 3.14); g.fillStyle = '#FFE2A0'; g.beginPath(); g.arc(x, y, 2.6 * (1.2 - s.t * .7), 0, 6.3); g.fill(); }
            // 日食のふち: 声の波形が そのまま輪になる
            if (on && o.st !== 'lost') { g.globalAlpha = Math.min(1, .35 + v); g.strokeStyle = '#DCE5FF'; g.lineWidth = 1.6 + v * 2; g.shadowColor = '#7F9BFF'; g.shadowBlur = 14 + v * 26; for (let m = 0; m < (v > .03 ? 3 : 1); m++) { g.beginPath(); for (let i = 0; i <= 128; i++) { const a = i / 128 * 6.2832, e = v > .02 ? (wave[(i % 128) * 4] - 128) / 128 : 0, R = hr * (1.12 + m * .5 * (1 + v)) + e * hr * 2.6; g.lineTo(hx + Math.cos(a) * R, hy + Math.sin(a) * R); } g.stroke(); g.globalAlpha *= .5; } g.shadowBlur = 0; }
            // 広がる輪
            for (let i = rings.current.length - 1; i >= 0; i--) { const q = rings.current[i], a = (t - q.t) / 1000; if (a < 0) continue; const R = hr + a * Math.max(W, H) * q.v * .8, al = 1 - a / 1.5; if (al <= 0) { rings.current.splice(i, 1); continue; } g.globalAlpha = al * .8; g.strokeStyle = `rgb(${q.c})`; g.lineWidth = Math.max(.6, q.w * 3 * al); g.beginPath(); g.arc(hx, hy, R, 0, 6.3); g.stroke(); }
            g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        };
        raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
    }, []);

    const line = useCallback((l: L) => {
        if (l.bg === 'grey' || l.gone) setQuiet(true);
        if (l.fx === 'ring') { snd('rumble', 0, { vol: .6, rate: .6 }); for (let k = 0; k < 6; k++) rings.current.push({ t: performance.now() + k * 330, c: '190,205,255', w: 2.4, v: .8 }); }
        if (l.fx === 'bolt') { snd('thunder-hit', .75, { vol: .9, rate: .8 }); snd('rumble', 1.1, { vol: .9, rate: .7 }); snd('shatter', 1.2, { vol: .6 }); }
        // 石を二度たたく音(KoeTale と同じ2打)。いまある台詞は knock を使っていないので、旅では鳴らない
        if (l.fx === 'knock') { snd('stomp', 0, { vol: .5, rate: 1.5 }); snd('stomp', 300, { vol: .5, rate: 1.5 }); }
    }, [setQuiet]);
    useEffect(() => { if (st !== 'title') return; snd('rumble', 0, { vol: .7, rate: .6 }); }, [st]);
    const toMeet = useCallback(() => { onSeen(); setSt('meet'); }, [onSeen]);
    const showWolf = ['trial', 'lost', 'howl', 'name'].includes(st), howling = st === 'howl' && cry === 3;

    return (
        <div ref={root} className="ko-root" data-koe={st} style={{ position: 'fixed', inset: 0, zIndex: 92, background: '#05050E', color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{CSS}</style>
            {st === 'name' && <div style={{ position: 'absolute', inset: 0, animation: 'ko-in 1.6s both' }}><img src="/quest/bg900.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', filter: 'saturate(.85)' }} /><Night /><div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(5,5,14,0) 50%, rgba(5,5,14,.85))' }} /></div>}
            {st === 'night' && lit && <Lines list={night} onLine={line} onEnd={() => setSt('title')} />}
            {st === 'meet' && <Lines list={MEET} onLine={line} onEnd={() => setSt('trial')} />}
            {st === 'back' && <Lines list={BACK} onLine={line} onEnd={() => onWin(ok)} />}
            {!auto && !solo?.noSkip && (st === 'trial' || st === 'lost') && <Skip on={pass} />}
            {st === 'after' && <Lines list={AFTER} onLine={line} onEnd={() => { snd('stomp', 0, { vol: .8 }); setSt('end'); }} />}

            {showWolf && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: st === 'trial' || st === 'lost' ? 'max(8px, env(safe-area-inset-top))' : st === 'howl' ? '19vh' : '11vh', display: 'flex', justifyContent: 'center', transition: 'top 1.6s', animation: howling ? 'ko-shake .42s linear 13' : undefined, pointerEvents: 'none' }}>
                    <div ref={wolf} data-koe-wolf={ok} style={{ position: 'relative', width: 'min(96vw, 49vh)', aspectRatio: '950 / 986', animation: 'ko-breath 5.5s ease-in-out infinite' }}>
                        {ok > 0 && st !== 'lost' && <img src={WOLF} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'brightness(0) drop-shadow(0 0 5px rgba(120,145,255,.75))', opacity: .3 + ok * .2, transition: 'opacity 1.5s', animation: 'ko-in 2s both' }} />}
                        <img ref={body} src={WOLF} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maskImage: 'linear-gradient(transparent, transparent)', WebkitMaskImage: 'linear-gradient(transparent, transparent)', filter: howling ? 'brightness(1.55) drop-shadow(0 0 22px #9DB4FF) drop-shadow(0 0 60px #4F6BFF)' : 'brightness(1.12)', transition: 'filter .5s' }} />
                        {st !== 'lost' && <img src={WOLF} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'brightness(2.6)', maskImage: `radial-gradient(circle at ${EYE.x * 100}% ${EYE.y * 100}%, #000 1.1%, transparent 2.7%)`, WebkitMaskImage: `radial-gradient(circle at ${EYE.x * 100}% ${EYE.y * 100}%, #000 1.1%, transparent 2.7%)`, animation: 'ko-eye 6s 1s infinite' }} />}
                    </div>
                </div>
            )}
            <canvas ref={cv} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />

            {st === 'title' && (
                <button data-koe-title onClick={toMeet} style={{ position: 'absolute', inset: 0, width: '100%', border: 0, background: 'none', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                    <span style={{ fontSize: 13, letterSpacing: 8, color: ICE, animation: 'ko-in 1.2s .9s both' }}>{solo?.part ?? '第二部'}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(52px, 15vw, 104px)', lineHeight: 1.1, paddingLeft: '.34em', whiteSpace: 'nowrap', textShadow: '0 0 40px rgba(140,165,255,.75)', animation: 'ko-title 3.2s cubic-bezier(.2,.7,.2,1) both' }}>声の国</span>
                    <span style={{ marginTop: 30, fontSize: 11, color: ICE, animation: 'ko-in 1s 3s both' }}>▼</span>
                </button>
            )}

            {st === 'trial' && (
                <div data-koe-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: pick === null ? '58%' : '78%', overflowY: 'auto', padding: '18px 18px calc(env(safe-area-inset-bottom) + 18px)', background: 'linear-gradient(180deg, rgba(5,5,14,0), rgba(5,5,14,.86) 12%, #05050E 48%)' }}>
                    <div style={{ maxWidth: 460, margin: '0 auto', textAlign: 'center' }}>
                        {!q && !err && <p data-koe-wait={carry ? (qs.length ? 'more' : 'first') : undefined} style={{ fontSize: 14, color: ICE, margin: '40px 0' }}>{carry && qs.length ? '待って。瓶なら、まだ集められる' : '瓶を取り出している'}</p>}
                        {err && <div style={{ margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>瓶の声が、うまく届かなかった。</p><button className="ko-go" onClick={() => void (carry && !q && qs.length ? more() : load())}>もう一度 取り出す</button></div>}
                        {q && !err && pick === null && (<>
                            <p data-koe-tell style={{ fontFamily: serif, fontSize: 16, fontWeight: 700, lineHeight: 1.7, minHeight: 27, margin: '0 0 8px', color: ICE, textWrap: 'balance', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'] }}>{open ? (seg === 0 ? '問いかけている' : seg > 0 ? 'どの返事が、つながる？' : 'つながる返事を選ぶ') : res.length === 0 ? '闇の中に、目がある。' : res[res.length - 1] ? TELL[ok - 1] : '声は、闇に溶けた。'}</p>
                            {!open ? (
                                <button data-koe-open onClick={uncork} aria-label="瓶を開ける" style={{ border: 0, background: 'none', color: PALE, cursor: 'pointer', padding: '4px 34px 8px', fontFamily: 'inherit' }}>
                                    <span ref={jar as unknown as React.Ref<HTMLSpanElement>} style={{ display: 'inline-block', animation: 'ko-bottle 2.6s ease-in-out infinite' }}><Bottle s={64} st="full" /></span>
                                    <span style={{ display: 'block', marginTop: 8, fontSize: 16, fontWeight: 900, letterSpacing: 2 }}>瓶を開ける</span>
                                </button>
                            ) : (<>
                                <div ref={jar} style={{ display: 'inline-block', margin: '2px 0 10px' }}><Bottle s={36} st="lit" /></div>
                                <div style={{ display: 'flex', gap: 10 }}>{['A', 'B', 'C'].map((c, i) => <button key={c} data-koe-abc={i} data-now={seg === i + 1 ? 1 : 0} className="ko-abc" onClick={() => answer(i)}>{c}</button>)}</div>
                                <button data-koe-again className="ko-sub" onClick={() => { again.current++; void play(q); }} style={{ marginTop: 6 }}>もう一度 聞く</button>
                            </>)}
                        </>)}
                        {q && pick !== null && (
                            <div data-koe-res={pick === q.a ? 'ok' : 'ng'} style={{ animation: 'ko-up .4s both', textAlign: 'left' }}>
                                <p style={{ textAlign: 'center', fontFamily: serif, fontSize: 21, fontWeight: 900, margin: '0 0 10px', color: pick === q.a ? '#FFF0C4' : ICE, textShadow: pick === q.a ? '0 0 18px rgba(255,217,138,.7)' : undefined }}>{pick === q.a ? '声が、届いた。' : '届かなかった。'}</p>
                                <p style={{ margin: '0 0 6px', fontSize: 15.5, lineHeight: 1.5, fontWeight: 700 }}>{q.p}</p>
                                {q.c.map((c, i) => <div key={i} style={{ display: 'flex', gap: 10, padding: '5px 0', fontSize: 14.5, lineHeight: 1.45, color: i === q.a ? '#FFE2A0' : i === pick ? '#FF9CA8' : 'rgba(210,216,245,.62)', fontWeight: i === q.a ? 800 : 500 }}><b style={{ fontFamily: num, width: 16, flex: 'none' }}>{'ABC'[i]}</b><span style={{ textDecoration: i === pick && i !== q.a ? 'line-through' : undefined }}>{c}</span></div>)}
                                <p style={{ margin: '8px 0 14px', fontSize: 12.5, lineHeight: 1.7, color: '#C3C9EA' }}>{q.n}</p>
                                <div style={{ textAlign: 'center' }}><button data-koe-next className="ko-go" onClick={next}>{ok >= need ? '……狼が、息を吸った' : !carry && ng > BOTTLES - need ? 'つづける' : 'つぎの瓶へ'}</button></div>
                            </div>
                        )}
                        {q && !err && <div data-koe-jars style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 14, flexWrap: carry ? 'wrap' : undefined }}>{qs.map((x, i) => <Bottle key={carry ? `${i}-${x.k}` : x.k} s={15} st={i < res.length ? (res[i] ? 'ok' : 'ng') : 'full'} />)}</div>}
                    </div>
                </div>
            )}
            {!auto && !solo?.noLeave && st === 'trial' && !open && <button data-koe-leave className="ko-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))' }}>← いったん離れる</button>}

            {st === 'lost' && (
                <div style={{ position: 'absolute', left: 24, right: 24, bottom: '16%', textAlign: 'center', animation: 'ko-up .8s .5s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 22, fontWeight: 900, lineHeight: 1.8, margin: '0 0 8px' }}>目が、闇に消えた。</p>
                    <p style={{ fontSize: 14.5, lineHeight: 1.8, color: ICE, margin: '0 0 22px' }}>「待って。瓶なら、まだ集められる」</p>
                    <button data-koe-retry className="ko-go" onClick={() => { setSt('trial'); setQs([]); void load(); }}>新しい瓶で、もう一度</button>
                    {!solo?.noLeave && <><br /><button className="ko-sub" onClick={onLeave} style={{ marginTop: 8 }}>いったん離れる</button></>}
                </div>
            )}

            {st === 'howl' && cry > 0 && cry < 3 && <p key={cry} data-koe-cry={cry} style={{ position: 'absolute', left: 24, right: 24, bottom: '15%', margin: 0, textAlign: 'center', fontFamily: serif, fontSize: 'clamp(21px, 5.6vw, 32px)', fontWeight: 900, animation: 'ko-up .9s both' }}>{cry === 1 ? '口は、閉じたままだった。' : '声は、胸の穴から出た。'}</p>}
            {howling && <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 78% 38%, #FFFFFF, #C9D6FF 22%, #5B77FF 60%, #1A2470)', animation: 'ko-burst 2.6s both', pointerEvents: 'none' }} />}
            {howling && flying.map((t, i) => { const a = -1.4 + i * 2.4;   /* 続けて出る2つが 重ならない向き */ return <b key={i} style={{ position: 'absolute', left: '50%', top: '43%', width: 'max-content', maxWidth: 'min(62vw, 520px)', textAlign: 'center', fontSize: 'clamp(16px, 4.6vw, 28px)', lineHeight: 1.3, color: i % 2 ? '#FFE9B8' : '#FFFFFF', textShadow: '0 0 18px #7F9BFF, 0 2px 4px #000', ['--x' as string]: `${Math.round(Math.cos(a) * 13)}vw`, ['--y' as string]: `${Math.round(Math.sin(a) * 34)}vh`, animation: `ko-word 2.7s ${(i * .42 + .1).toFixed(2)}s cubic-bezier(.15,.7,.3,1) both` }}>{t}</b>; })}

            {st === 'name' && (
                <button data-koe-name onClick={() => setSt('back')} style={{ position: 'absolute', inset: 0, width: '100%', border: 0, background: 'none', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '11vh', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 13.5, letterSpacing: 2, color: ICE, textShadow: '0 1px 6px #000', animation: 'ko-up .8s .5s both' }}>島じゅうの声を、抱えて黙っていた狼</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(54px, 17vw, 116px)', lineHeight: 1.25, letterSpacing: '.06em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(130,155,255,.95), 0 4px 0 #0A0C22', animation: 'ko-name .7s cubic-bezier(.2,1,.3,1) both' }}>ナカヌガ</span>
                    <span style={{ marginTop: 14, fontSize: 11, color: ICE, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}

            {st === 'end' && (
                <div data-koe-end style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 9vh', textAlign: 'center' }}>
                    <img src={BOLT} alt="" style={{ position: 'absolute', left: '50%', top: '9vh', width: 'min(94vw, 56vh)', marginLeft: 'calc(min(94vw, 56vh) / -2)', filter: 'brightness(.1) contrast(1.6) drop-shadow(0 0 10px rgba(255,226,150,.8))', animation: 'ko-in 2s both' }} />
                    <img src={BOLT} alt="" aria-hidden style={{ position: 'absolute', left: '50%', top: '9vh', width: 'min(94vw, 56vh)', marginLeft: 'calc(min(94vw, 56vh) / -2)', filter: 'brightness(1.5)', animation: 'ko-bolt 5s 1.6s linear infinite both' }} />
                    <p style={{ position: 'relative', fontFamily: serif, fontSize: 'clamp(20px, 5.4vw, 30px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both', textWrap: 'balance' }}><span style={{ display: 'inline-block' }}>千年黙っていた雷が、</span><span style={{ display: 'inline-block' }}>目をあけた。</span></p>
                    <p style={{ position: 'relative', fontSize: 14, letterSpacing: 6, color: ICE, margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    {onNext && <button data-koe-down className="ko-go" onClick={onNext} style={{ position: 'relative', marginBottom: 8, animation: 'ko-in 1s 2.6s both' }}>このまま、城の下へ</button>}
                    {!(solo?.noStay && onNext) && <button data-koe-close className={onNext ? 'ko-sub' : 'ko-go'} onClick={onAfter} style={{ position: 'relative', animation: 'ko-in 1s 2.6s both' }}>ナカヌガと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}
