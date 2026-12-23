'use client';
/* eslint-disable @next/next/no-img-element -- 絵は webp に縮めてある。画面いっぱいに重ねて使う */

/**
 * 第0話「さめた茶碗」。旅の32年前、ホサクが 990番だけ言えなくなった夜の話(2026-12-24)。
 * 本編の行は1つも変えない。なぜ言えないのかは 文で説明しない(茶碗と戸と手つきだけで見せる)。990番が何の言葉かも ここでは言わない。
 * 登録も英語の問題も無しで、だれでも読める。読み終わったら 旅の入口(/word-duel/first)へ。
 * 絵は scripts/duel-chawan-art.mjs。c4b は c4 の戸から 影だけを消した絵。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { snd, sndForce, sndWarm } from '../../word-duel/quest/FxSound';
import { track } from '@/lib/duel-track';

type Who = 'narr' | 'ito' | 'haru' | 'shion';
type Fx = 'cup' | 'tray' | 'cough' | 'door' | 'water' | 'break' | 'wind' | 'steps' | 'fire' | 'paper';
/** a=絵(''は真っ暗) / x=絵のどこを見せるか(0左〜1右) / m=曲(1鳴らす 0消す) / still=書き終わってから 少しの間 先へ進めない(ms) / cold=湯気を出さない茶碗 */
type L = { a: string; k: Who; t: string; x?: number; fx?: Fx; m?: 0 | 1; still?: number; cold?: number[] };

const A: L[] = [
    { a: 'c1', k: 'narr', t: '三十二年前。森のはずれに、ろくろの音のする家があった。', x: .42, fx: 'fire', m: 1 },
    { a: 'c1', k: 'ito', t: 'ほら、焼けた。こっちが あんた。こっちが、わたし。', x: .3, fx: 'cup' },
    { a: 'c1', k: 'haru', t: 'おんなじじゃねえか。', x: .68 },
    { a: 'c1', k: 'ito', t: 'わたしのは、少し 小さいの。あんた、よく飲むから。', x: .36 },
];
const B: L[] = [
    { a: 'c2', k: 'narr', t: 'ホサクは、言葉を集めていた。島の 990 の言葉を、ぜんぶ 言えるように なりたかった。', x: .6, fx: 'paper' },
    { a: 'c2', k: 'narr', t: '夜、机に向かう。イトが 茶を二つ いれて、となりに 座る。', x: .36, fx: 'cup' },
    { a: 'c2', k: 'haru', t: 'あと一つ。あと一つ 言えたら、飲む。', x: .62 },
    { a: 'c2', k: 'ito', t: 'お茶が、さめますよ。', x: .3 },
    { a: 'c2', k: 'narr', t: '小さいほうの茶碗が、いつも 先に からになった。', x: .34, cold: [0] },

    { a: 'c3', k: 'narr', t: '八百を こえた年、ホサクは 戸を閉めるようになった。気が散る、と言って。', x: .7, fx: 'door' },
    { a: 'c3', k: 'narr', t: 'イトは 戸の外に 座った。盆を置いて、中の声を 聞いていた。', x: .5, fx: 'tray' },
    { a: 'c3', k: 'ito', t: '……きょうは、四つ。', x: .62 },
    { a: 'c3', k: 'narr', t: '中では、筆の先が 紙をこする音だけがした。', x: .66, fx: 'paper' },
    { a: 'c3', k: 'narr', t: 'その冬、イトは せきをするようになった。戸の前では、袖で 口をおさえた。', x: .52, fx: 'cough' },

    { a: 'c4a', k: 'narr', t: '雪の夜。988 が 言えた。ランプの油が、残り少なかった。', x: .74, fx: 'wind' },
    { a: 'c4s', k: 'narr', t: '戸のむこうで、せきが 一つ した。', x: .74, fx: 'cough' },
    { a: 'c4s', k: 'ito', t: 'あんた。……ちょっとだけ、いいかい。', x: .74 },
    { a: 'c4', k: 'haru', t: 'あとにしてくれ。', x: .74, m: 0 },
    { a: 'c4', k: 'narr', t: '戸のむこうで、盆を置く音がした。茶碗が 二つ、ことりと 鳴った。', x: .74, fx: 'tray' },
    { a: 'c4b', k: 'narr', t: 'それきり、静かになった。', x: .74, still: 900 },

    { a: '', k: 'narr', t: '夜明け。989 が、口から出た。' },
    { a: '', k: 'narr', t: 'ホサクは、すぐ 戸を開けた。' },
    { a: 'c5', k: 'haru', t: 'イト。言えたぞ。989 だ。', x: .2, fx: 'door' },
    { a: 'c5', k: 'narr', t: 'イトは 廊下の壁にもたれて、袖を 口にあてたまま、目を閉じていた。', x: .86 },
    { a: 'c5', k: 'narr', t: '茶は、二つとも いっぱいの ままだった。', x: .8, still: 1500 },
    { a: 'c5', k: 'haru', t: '……イト。', x: .5, still: 2200 },

    { a: 'c6', k: 'narr', t: '葬式に来た人は、口々に 同じことを言った。', x: .44, fx: 'water' },
    { a: 'c6', k: 'narr', t: '「眠っているうちに、だったんだろう。気がつかなくても、しかたないよ。」', x: .44 },
    { a: 'c6', k: 'haru', t: '……ああ。', x: .5, still: 1200 },
    { a: 'c6', k: 'narr', t: 'その晩、ホサクは 小さいほうの茶碗を洗った。洗ってあるのに、もう一度 洗った。', x: .44, fx: 'water' },
    { a: 'c6', k: 'narr', t: 'それから 机に向かって、1番から となえた。朝までかけて、989 まで。', x: .6 },
    { a: 'c6', k: 'narr', t: '次の一つで、口が 止まった。', x: .5, still: 1200 },

    { a: '', k: 'narr', t: '十八年が たった。王城の書庫。棚のあいだで、かたい音がした。', fx: 'break' },
    { a: 'c7', k: 'shion', t: 'ご、ごめんなさい。ごめんなさい。先生の茶碗を。', x: .2 },
    { a: 'c7', k: 'narr', t: '見習いの子ども、シオン。九つ。割れたのは、小さいほうだった。', x: .34 },
    { a: 'c7', k: 'narr', t: 'ホサクは 床に ひざをついた。かけらを 一つ、指で ひろった。長いあいだ、それを 見ていた。', x: .62, fx: 'cup', still: 900 },
    { a: 'c7', k: 'narr', t: 'となりで、小さな手が まだ ふるえている。', x: .22 },
    { a: 'c7', k: 'haru', t: '泣くな。割れたもんは、直しゃいい。', x: .64 },

    { a: 'c8', k: 'narr', t: 'ホサクは、金の線の入った その茶碗で 茶を飲むようになった。前の持ち主の話は、しなかった。', x: .66, m: 1 },
    { a: 'c8b', k: 'narr', t: 'ある夜、ホサクは 言葉の紙を めくっていた。となりで、小さな声がした。', x: .4, fx: 'paper' },
    { a: 'c8b', k: 'shion', t: '先生。お茶が、さめますよ。', x: .26 },
    { a: 'c8b', k: 'narr', t: '紙をめくる手が、止まった。', x: .5, still: 1500 },
    { a: 'c8', k: 'narr', t: 'ホサクは 紙を わきへ どけた。茶は 熱くて、舌が 焼けた。さいごまで 飲んだ。', x: .66 },

    { a: 'c9', k: 'narr', t: '森の入り口。老人がひとり、茶をいれている。', x: .3, fx: 'fire' },
    { a: 'c9', k: 'narr', t: '茶碗は 二つ。座っているのは、一人。', x: .5, fx: 'cup' },
    { a: 'c9', k: 'narr', t: '坂の むこうから、足音がした。子どもの 足音だ。', x: .86, fx: 'steps' },
    { a: 'c9', k: 'narr', t: '老人は、湯を わかしなおした。', x: .4, still: 900 },
];
const NAME: Record<Who, string> = { narr: '', ito: 'イト', haru: 'ホサク', shion: 'シオン' };
const INK = '#0A0810', PALE = '#FFF6EA', WARM = '#FFD9A0', serif = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif', DIR = '/duel/story/chawan/';

/** 絵の中の動く所(絵の幅・高さに対する割合)。steam=湯気の立つ茶碗 / lamp=ゆれる火 / snow=雪の見える窓 */
const LIVE: Record<string, { steam?: [number, number, number][]; lamp?: [number, number, number][]; snow?: [number, number, number, number][] }> = {
    c1: { steam: [[.36, .345, 1.1], [.515, .362, .8]], lamp: [[.63, .575, .16]] },
    c2: { steam: [[.255, .34, .7], [.4, .505, 1]], lamp: [[.94, .41, .2]] },
    c3: { steam: [[.187, .622, 1], [.325, .636, .8]], lamp: [[.86, .5, .2]] },
    c4a: { lamp: [[.08, .565, .2]], snow: [[0, .02, .24, .26]] },
    c4s: { lamp: [[.08, .565, .2]], snow: [[0, .02, .24, .26]] },
    c4: { lamp: [[.08, .565, .2]], snow: [[0, .02, .24, .26]] },
    c4b: { lamp: [[.08, .565, .2]], snow: [[0, .02, .24, .26]] },
    c5: { snow: [[.71, 0, .2, .11]] },
    c6: { lamp: [[.705, .125, .2]] },
    c7: { lamp: [[.42, .325, .2]] },
    c8b: { lamp: [[.05, .46, .22]] },
    c8: { steam: [[.625, .3, .9]], lamp: [[.05, .46, .22]] },
    c9: { steam: [[.438, .5, .8], [.68, .49, 1.1]], lamp: [[.425, .12, .14]] },
};

/** 湯気と雪。絵と同じ大きさの canvas に描くので、画面の形が変わっても ずれない */
function Air({ a, cold }: { a: string; cold?: number[] }) {
    const cv = useRef<HTMLCanvasElement | null>(null), off = useRef(cold); off.current = cold;
    useEffect(() => {
        const c = cv.current, g = c?.getContext('2d'), v = LIVE[a]; if (!c || !g || !v || (!v.steam && !v.snow) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const W = c.width = 512, H = c.height = 768, r = (p: number, q: number) => p + Math.random() * (q - p);
        type P = { i: number; x: number; y: number; t: number; l: number; s: number; v: number; f: number };
        const puff = (i: number, t = 0): P => { const [x, y, s] = v.steam![i]; return { i, x: x * W + r(-9, 9) * s, y: y * H, t, l: r(2.6, 4.4), s, v: r(15, 25), f: r(0, 7) }; };
        const st: P[] = (v.steam || []).flatMap((_, i) => Array.from({ length: 9 }, () => puff(i, r(0, 4))));
        const sn = (v.snow || []).flatMap(b => Array.from({ length: 34 }, () => ({ b, x: Math.random(), y: Math.random(), s: r(.7, 1.9), v: r(.1, .26), f: r(0, 7) })));
        let id = 0, last = performance.now();
        const step = (now: number) => {
            const d = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H);
            st.forEach((p, n) => {
                p.t += d; if (p.t > p.l) { st[n] = puff(p.i); return; }
                if (off.current?.includes(p.i)) return;
                const k = p.t / p.l, x = p.x + Math.sin(p.t * 1.5 + p.f) * 7 * k * p.s, y = p.y - p.v * p.t * p.s, R = (4 + 15 * k) * p.s, o = Math.sin(Math.PI * k) * .15;
                const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(255,244,226,${o})`); q.addColorStop(1, 'rgba(255,244,226,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2);
            });
            for (const p of sn) { p.y += p.v * d; if (p.y > 1) { p.y = 0; p.x = Math.random(); } const x = (p.b[0] + p.b[2] * (p.x + Math.sin(now / 1400 + p.f) * .03)) * W, y = (p.b[1] + p.b[3] * p.y) * H; g.fillStyle = `rgba(230,240,255,${.75 * Math.sin(Math.PI * p.y)})`; g.beginPath(); g.arc(x, y, p.s, 0, 7); g.fill(); }
            id = requestAnimationFrame(step);
        };
        id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
    }, [a]);
    return <canvas ref={cv} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
}

const CSS = `
@keyframes cw-in{from{opacity:0}to{opacity:1}}
@keyframes cw-door{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@keyframes cw-fire{0%,100%{opacity:.5}18%{opacity:.85}36%{opacity:.58}57%{opacity:.95}74%{opacity:.66}88%{opacity:.8}}
@keyframes cw-hint{0%,100%{transform:none;opacity:.9}50%{transform:translateY(4px);opacity:.4}}
.cw{position:fixed;inset:0;background:${INK};color:${PALE};overflow:hidden;user-select:none;-webkit-tap-highlight-color:transparent;font-family:${serif}}
.cw-shot{position:absolute;inset:0;overflow:hidden;animation:cw-in 1.1s both}
.cw-shot[data-cut="door"]{animation:cw-door .75s cubic-bezier(.3,.1,.2,1) both}
.cw-shot[data-cut="hit"]{animation:cw-in .12s both}
.cw-shot[data-cut="slow"]{animation:cw-in 2.6s both}
.cw-blur{position:absolute;inset:-40px;width:calc(100% + 80px);height:calc(100% + 80px);object-fit:cover;filter:blur(26px) brightness(.4)}
.cw-st{position:absolute;top:0;height:100%;aspect-ratio:2/3;left:50%;transition:transform 1.9s cubic-bezier(.35,0,.2,1)}
.cw-st>img{position:absolute;inset:0;width:100%;height:100%;display:block}
.cw-go{display:inline-flex;align-items:center;justify-content:center;min-height:56px;padding:0 30px;border-radius:99px;border:0;background:linear-gradient(180deg,#FFF1DE,#F2B98C);color:#2E1A10;font-weight:900;font-size:17px;letter-spacing:.06em;text-decoration:none;font-family:inherit;cursor:pointer;box-shadow:0 10px 34px rgba(0,0,0,.5)}
.cw-sub{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:0;background:none;color:${WARM};font-size:14px;font-weight:700;font-family:inherit;text-decoration:none;cursor:pointer}
.cw-go:focus-visible,.cw-sub:focus-visible{outline:3px solid ${WARM};outline-offset:2px}
@media (min-aspect-ratio:3/4){.cw-st>img{-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}}
@media (prefers-reduced-motion:reduce){.cw-shot,.cw-st{animation:none!important;transition:none}}
`;

function Shot({ a, x, cut, cold }: { a: string; x: number; cut?: string; cold?: number[] }) {
    const [w, setW] = useState(0), [first] = useState(cut);   // 出かたは 出た時のまま(次の行で変えると もう一度 暗い所から出てしまう)
    // 縦の画面では 絵の横が切れる。話している人のほうへ 絵を寄せる。横長の画面では 丸ごと見せて 両側を ぼかした同じ絵で埋める
    useEffect(() => { const f = () => setW(Math.max(0, 1 - window.innerWidth / (window.innerHeight * 2 / 3))); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    return (
        <div className="cw-shot" data-cut={first}>
            <img className="cw-blur" src={`${DIR}${a}.webp`} alt="" />
            <div className="cw-st" style={{ transform: `translateX(${-50 + (.5 - x) * w * 100}%)` }}>
                <img src={`${DIR}${a}.webp`} alt="" />
                {(LIVE[a]?.lamp || []).map(([lx, ly, r], i) => <span key={i} aria-hidden style={{ position: 'absolute', left: `${(lx - r * 1.5) * 100}%`, top: `${(ly - r) * 100}%`, width: `${r * 300}%`, height: `${r * 200}%`, background: 'radial-gradient(closest-side, rgba(255,176,84,.34), rgba(255,150,60,.1) 55%, transparent)', mixBlendMode: 'screen', animation: `cw-fire ${2.6 + i * .7}s ease-in-out infinite` }} />)}
                <Air a={a} cold={cold} />
            </div>
        </div>
    );
}

type St = 'top' | 'open' | 'title' | 'main' | 'end';
export default function Chawan() {
    const [st, setSt] = useState<St>('top'), [i, setI] = useState(0), [n, setN] = useState(0), [hold, setHold] = useState(false), [mute, setMute] = useState(false);
    const bgm = useRef<HTMLAudioElement | null>(null), vol = useRef(0), quiet = useRef(false);
    const list = st === 'main' || st === 'end' ? B : A, l = list[Math.min(i, list.length - 1)], talk = st === 'open' || st === 'main';

    useEffect(() => { track('quest', 'chawan_open'); for (const a of ['c1', 'c2', 'c3']) new Image().src = `${DIR}${a}.webp`; return () => { sndForce(false); bgm.current?.pause(); }; }, []);
    // 曲は少しずつ上げ下げする。「あとにしてくれ」で消えて、書庫の茶まで 音のないまま
    useEffect(() => { const t = window.setInterval(() => { const b = bgm.current; if (!b) return; const to = mute || document.hidden ? 0 : vol.current; b.volume = Math.max(0, Math.min(1, b.volume + Math.sign(to - b.volume) * Math.min(.012, Math.abs(to - b.volume)))); }, 60); return () => window.clearInterval(t); }, [mute]);

    const play = useCallback((f?: Fx) => {
        if (!f || quiet.current) return;
        if (f === 'cup') snd('click', 250, { vol: .5, rate: .8 });
        if (f === 'tray') { snd('stomp', 200, { vol: .28, rate: 1.4 }); snd('click', 620, { vol: .5, rate: .72 }); snd('click', 900, { vol: .4, rate: .86 }); }
        if (f === 'cough') { snd('stomp', 200, { vol: .2, rate: 1.9 }); snd('stomp', 480, { vol: .14, rate: 2.1 }); }
        if (f === 'door') { snd('whoosh-l', 0, { vol: .32, rate: .6 }); snd('stomp', 620, { vol: .4, rate: 1.1 }); }
        if (f === 'water') snd('splash', 200, { vol: .16, rate: 1.3 });
        if (f === 'break') snd('shatter', 900, { vol: .6, rate: 1.05 });
        if (f === 'wind') snd('wind', 0, { vol: .45, rate: .7 });
        if (f === 'steps') for (let k = 0; k < 4; k++) snd('stomp', 200 + k * 420, { vol: .12 + k * .05, rate: 1.7 });
        if (f === 'fire') snd('fire-cast', 0, { vol: .1, rate: .6 });
        if (f === 'paper') snd('whoosh', 200, { vol: .14, rate: 1.4 });
    }, []);
    useEffect(() => {
        if (!talk) return; setN(0); setHold(!!l.still); play(l.fx); if (l.m !== undefined) vol.current = l.m ? .3 : 0;
        const len = l.t.length, slow = !!l.still; let k = 0, h = 0;
        const t = window.setInterval(() => { k++; setN(v => Math.max(v, k)); if (k >= len) { window.clearInterval(t); if (slow) h = window.setTimeout(() => setHold(false), l.still); } }, slow ? 76 : l.k === 'narr' ? 40 : 52);
        if (st === 'main' && list[i + 4]?.a) new Image().src = `${DIR}${list[i + 4].a}.webp`;
        return () => { window.clearInterval(t); window.clearTimeout(h); };
    }, [talk, l, i, st, list, play]);

    const tap = useCallback(() => {
        if (st === 'title') { setI(0); setSt('main'); return; }
        if (!talk || hold) return;
        if (n < l.t.length) { setN(l.t.length); return; }
        if (i + 1 < list.length) { setN(0); setI(i + 1); return; }
        if (st === 'open') setSt('title'); else { setSt('end'); track('quest', 'chawan_done'); }
    }, [st, talk, hold, n, l, i, list]);
    // 書いている途中で押すと 字が全部出る。1行ごとの刻みは止めなくても、出しきった数より下には戻らない
    const shown = Math.min(l.t.length, n);
    useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLAnchorElement)) { e.preventDefault(); if (!e.repeat) tap(); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [tap]);

    const begin = () => {
        quiet.current = mute; if (!mute) { sndForce(true); sndWarm(['click', 'stomp', 'whoosh', 'whoosh-l', 'splash', 'shatter', 'wind', 'fire-cast']); }
        const b = new Audio('/duel/bgm/r-open.mp3'); b.loop = true; b.volume = 0; bgm.current = b; void b.play().catch(() => { /* 鳴らせなくても読める */ });
        track('quest', 'chawan_start'); setI(0); setSt('open');
    };
    const again = () => { setI(0); setN(0); vol.current = 0; setSt('open'); };
    const sound = () => setMute(m => { quiet.current = !m; sndForce(m); if (m) sndWarm(['click', 'stomp', 'whoosh-l', 'shatter']); return !m; });

    const prev = i > 0 ? list[i - 1] : null, a = st === 'top' ? 'c9' : st === 'title' ? 'c2' : st === 'end' ? 'c9' : l.a, cut = l.a === 'c5' && prev?.a === '' ? 'door' : l.a === 'c7' && prev?.a === '' ? 'hit' : l.a === 'c4b' || l.a === 'c4s' ? 'slow' : undefined;
    // 絵が替わる時は 前の絵を下に残す(黒をはさまない)
    const [was, setWas] = useState(''), cur = useRef(a); useEffect(() => { if (cur.current !== a) { const o = cur.current; cur.current = a; setWas(o); const t = window.setTimeout(() => setWas(''), 2700); return () => window.clearTimeout(t); } }, [a]);
    const under = cur.current !== a ? cur.current : was, x = talk ? l.x ?? .5 : .5;

    return (
        <main className="cw" data-chawan={st} data-line={talk ? i : undefined} onClick={tap}>
            <style>{CSS}</style>
            {under && under !== a && a && <Shot key={`u${under}`} a={under} x={prev?.a === under ? prev.x ?? .5 : .5} cut="hit" />}
            {a && <Shot key={a} a={a} x={x} cut={cut} cold={l.cold} />}

            {st === 'top' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 12, padding: '0 24px calc(env(safe-area-inset-bottom) + 34px)', textAlign: 'center', background: 'linear-gradient(180deg, rgba(10,8,16,0) 52%, rgba(10,8,16,.9) 78%)' }}>
                    <span style={{ fontSize: 13, letterSpacing: '.3em', color: WARM }}>WORD MONSTERS　第0話</span>
                    <h1 style={{ margin: 0, fontSize: 'clamp(38px, 11vw, 64px)', fontWeight: 900, letterSpacing: '.06em', lineHeight: 1.2, textShadow: '0 2px 20px #000' }}>さめた茶碗</h1>
                    <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.9 }}>三分で読める話。<br />音を出して、一人のときに。</p>
                    <button className="cw-go" data-chawan-start onClick={e => { e.stopPropagation(); begin(); }}>読む</button>
                    <button className="cw-sub" onClick={e => { e.stopPropagation(); sound(); }}>{mute ? '音なしで読む' : '音あり'}</button>
                </div>
            )}

            {st === 'title' && (
                <div data-chawan-title style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingBottom: 'calc(env(safe-area-inset-bottom) + 13vh)', cursor: 'pointer', background: 'linear-gradient(180deg, rgba(10,8,16,0) 50%, rgba(10,8,16,.86) 80%)' }}>
                    <span style={{ fontSize: 13, letterSpacing: '.5em', color: WARM, animation: 'cw-in 1.2s .8s both' }}>第0話</span>
                    <span style={{ fontSize: 'clamp(40px, 12vw, 84px)', fontWeight: 900, letterSpacing: '.06em', textShadow: '0 0 30px rgba(255,190,110,.5), 0 2px 12px #000', animation: 'cw-in 1.8s 1.1s both' }}>さめた茶碗</span>
                    <span style={{ fontSize: 11, color: WARM, animation: 'cw-in 1s 2.6s both' }}>▼</span>
                </div>
            )}

            {talk && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '110px 24px calc(env(safe-area-inset-bottom) + 30px)', cursor: 'pointer', background: a ? 'linear-gradient(180deg, rgba(10,8,16,0), rgba(10,8,16,.82) 44%, rgba(10,8,16,.96))' : undefined }}>
                    <div style={{ maxWidth: 620, margin: '0 auto', minHeight: 134 }}>
                        <div style={{ height: 24, fontSize: 13, fontWeight: 900, letterSpacing: 2, color: WARM }}>{NAME[l.k]}</div>
                        <div data-chawan-text style={{ fontSize: 'clamp(18px, 1.4vw + 12px, 25px)', lineHeight: 1.85, fontWeight: 700, textShadow: '0 2px 10px #000', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'], textWrap: 'pretty' }}>{l.t.slice(0, shown)}<span style={{ opacity: 0 }}>{l.t.slice(shown)}</span></div>
                    </div>
                    <div aria-hidden style={{ height: 14, textAlign: 'center', fontSize: 11, color: WARM, opacity: shown >= l.t.length && !hold ? 1 : 0, animation: 'cw-hint 1.4s ease-in-out infinite' }}>▼</div>
                </div>
            )}

            {talk && <button className="cw-sub" data-chawan-sound onClick={e => { e.stopPropagation(); sound(); }} style={{ position: 'absolute', right: 4, top: 'max(4px, env(safe-area-inset-top))', textShadow: '0 1px 6px #000' }}>{mute ? '音を出す' : '音を消す'}</button>}

            {st === 'end' && (
                <div data-chawan-end style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 6, padding: '0 24px calc(env(safe-area-inset-bottom) + 26px)', textAlign: 'center', background: 'linear-gradient(180deg, rgba(10,8,16,0) 50%, rgba(10,8,16,.92) 76%)', animation: 'cw-in 1.4s both' }}>
                    <p style={{ margin: '0 0 12px', fontSize: 16, lineHeight: 1.95, fontWeight: 700, textShadow: '0 2px 10px #000' }}>その足音は、きみだ。</p>
                    <a className="cw-go" data-chawan-go href="/word-duel/first?ref=chawan" onClick={e => { e.stopPropagation(); track('quest', 'chawan_go'); }}>あの老人に、会いに行く</a>
                    <span style={{ fontSize: 12.5, color: '#D9C8B0', marginTop: 6 }}>この先は、英語で進む物語。無料・登録なし</span>
                    <button className="cw-sub" onClick={e => { e.stopPropagation(); again(); }}>もう一度 読む</button>
                </div>
            )}
        </main>
    );
}
