'use client';
/**
 * 第2部「声の国」4つめの話「捨てられた声」(チクオンジ)
 * 2026-12-22 本人「物語をたのし」「それだけ それがいないなら おわり」→ 物語が主役。遊びが進むと 物語が進む。負けは無い(針が飛ぶだけ)。
 *
 * 傷だらけのレコードは、女王シジマが 島の放送係だったころの声。飛んだ言葉を 前後の流れから埋めると 溝が直り、
 * 1つ直るたびに、なぜ声を捨てたのかが分かる。前の話のオトヌキ(名付け親)とライゴク(鳴らなかった雷)が ここでつながる。
 * 最後の溝には 問いが残っている。「だれか、まだ聞いていますか」。答えるのは、遊んでいる本人。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Lines, Skip, type L } from './Koe';
import ChikuScene, { type Scene } from './ChikuScene';
import type { Solo } from './solo';

/** 溝1本。t = 傷の前・傷・傷の後 / at = 鳴らす所 / gap = 傷の所(秒) */
export type Groove = { at: [number, number]; gap: [number, number]; t: [string, string, string]; c: string[]; a: number; n: string };
export type Disc = { k: string; au: string; ja: string; g: Groove[] };
const OWL = '/monster/m155.webp', QUEEN = '/duel/koe/c02.webp', RAY = '/monster/m154.webp', ARMOR = '/duel/koe/s11.webp', CASTLE = '/quest/bg900.webp';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';
const AM = '#FFC98A', PALE = '#FFF5E6', DIM = '#CBB9B0';

const NIGHT: L[] = [
    { k: 'kai', t: 'おい。おれの寝言が、売られてた。', bg: 'castle' },
    { k: 'kol', t: '……は？', bg: 'castle' },
    { k: 'kai', t: '港の市場だよ。「少年の寝言 ひと声 銅貨3枚」。「かあちゃん、もう食えない」が 売り切れてた。', bg: 'castle' },
    { k: 'kol', t: 'モズだ。あいつ、拾った声を売ってるんだ。……で、いくつ売れたの？', bg: 'castle' },
    { k: 'kai', t: 'そこはいいだろ。', bg: 'castle' },
    { k: 'isa', t: '市場の裏に、捨てられた声の集まる部屋がある。主は 声どろぼうと呼ばれてる、ふくろうだ。', bg: 'castle' },
];
const DOWN: L[] = [
    { k: 'narr', t: '棚いっぱいに、声があった。言えなかった「ごめん」。飲みこんだ「好きだ」。切る前の「またね」。', bg: 'sky' },
    { k: 'kai', t: 'どろぼうの部屋ってわりに、ぜんぶ きれいに ほこりを払ってあるな。', bg: 'sky' },
    { k: 'kol', t: 'この1枚だけ、名前がない。傷だらけだ。', bg: 'sky' },
    { k: 'isa', t: '……この声、知ってるぞ。おれがガキのころ、毎朝 島に流れてた放送だ。', bg: 'sky' },
    { k: 'isa', t: '傷で言葉が飛んでも、あわてるな。前と後ろが、教えてくれる。', bg: 'sky' },
];
/** 溝が1本直るたびに 進む話 */
const MEM: L[][] = [
    [
        { k: 'narr', t: '朝の放送が鳴ると、島の窓に ひとつずつ 灯がともった。', bg: 'sky', sc: 'island' },
        { k: 'isa', t: '落とし物。工事の知らせ。迷子の犬。なんでもない放送だった。だから、みんな好きだった。', bg: 'sky', sc: 'island' },
        { k: 'kai', t: '犬は、見つかったのか？', bg: 'sky', sc: 'island' },
        { k: 'isa', t: 'つぎの朝の放送に、犬の声が入ってた。', bg: 'sky', sc: 'island' },
    ],
    [
        { k: 'narr', t: '放送室の窓を、毎朝 白い線が横切った。', bg: 'sky', sc: 'window' },
        { k: 'narr', t: '放送係は、それに名前をつけた。届かないと知っていて、毎朝 呼んだ。', bg: 'sky', sc: 'window' },
        { k: 'kol', t: '……オトヌキだ。じゃあ、この声は。', bg: 'dark' },
        { k: 'narr', t: 'シジマ。まだ、女王ではなかったころ。', bg: 'dark', art: QUEEN },
    ],
    [
        { k: 'narr', t: 'ある夜、沖で 嵐が育っていた。', bg: 'sky', sc: 'swell', fx: 'quake' },
        { k: 'narr', t: '知らせるはずの雷は、とっくに 鎖につながれていた。', bg: 'sky', sc: 'swell', art: '/monster/m153.webp' },
        { k: 'kai', t: 'うるさいって言って、つないだからだろ。……ばかじゃねえの。', bg: 'sky', sc: 'swell' },
    ],
    [
        { k: 'narr', t: '放送室の机に、原稿が 1枚 置かれていた。', bg: 'sky', sc: 'desk' },
        { k: 'narr', t: 'シジマは、いつものように読んだ。', bg: 'dark', art: QUEEN },
        { k: 'old', t: '「今夜の海は、静かです」', bg: 'sky', sc: 'sea' },
        { k: 'narr', t: '船が1せき、帰らなかった。', bg: 'sky', sc: 'lost', fx: 'quake' },
    ],
    [
        { k: 'narr', t: 'つぎの朝、シジマは 自分の声を ぜんぶ捨てた。', bg: 'sky', sc: 'scatter' },
        { k: 'narr', t: '拾った者が、一羽だけ いた。', bg: 'sky', sc: 'scatter', art: OWL },
        { k: 'kol', t: '盗んだんじゃない。……拾ってたんだ。ひとりで、ずっと。', bg: 'sky', sc: 'scatter' },
    ],
];
const LAST: L[] = [
    { k: 'narr', t: '針が、最後の溝に落ちた。', bg: 'sky' },
    { k: 'old', t: '……ごめんなさい。', bg: 'sky' },
    { k: 'old', t: 'わたしの声で、船を出してしまいました。もう、放送は しません。', bg: 'sky' },
    { k: 'old', t: '……だれか、まだ 聞いていますか。', bg: 'sky' },
    { k: 'narr', t: 'そのあと、長い 長い無音。だれも、答えなかった。きょうまで。', bg: 'sky' },
];
const FAR: L[] = [
    { k: 'kai', t: 'いまの、海の向こうまで どうやって届けるんだよ。', bg: 'dark' },
    { k: 'kol', t: 'いるでしょ。音より速いのが。', bg: 'dark', fx: 'ray' },
    { k: 'narr', t: '音のない国の、いちばん奥の部屋。', bg: 'dark', art: QUEEN },
    { k: 'shi', t: '……いま、だれか。', bg: 'dark' },
    { k: 'narr', t: '鈴が、手から落ちた。床で、ちいさく 鳴った。', bg: 'sky', sc: 'bell', fx: 'bell' },
];
const BACK: L[] = [
    { k: 'kai', t: 'なあ。おれの寝言も、ここにあんのか？', bg: 'castle' },
    { k: 'narr', t: 'ふくろうは、棚から1枚 取り出した。「少年の寝言 其の百八」', bg: 'sky', sc: 'label' },
    { k: 'kai', t: '多すぎだろ！', bg: 'castle' },
    { k: 'kol', t: '売り物じゃないって。お気に入りの棚だって。', bg: 'castle' },
];
const AFTER: L[] = [
    { k: 'isa', t: '帰らなかった、あの船な。……おれのおやじが、乗ってた。', bg: 'castle' },
    { k: 'kol', t: 'イサリ……。', bg: 'castle' },
    { k: 'isa', t: '恨んじゃいない。朝いちばんに あの放送をつけるのは、いつも おやじだった。', bg: 'castle' },
    { k: 'isa', t: 'だから、分からねえんだ。天気だけは まちがえない人だった。あの原稿は、だれが書いた？', bg: 'castle' },
    { k: 'narr', t: '同じころ。モズは 古い紙を1枚、火にくべていた。', bg: 'dark', art: '/duel/koe/c04.webp' },
    { k: 'narr', t: '「今夜の海は、静かです」。モズの、字だった。', bg: 'sky', sc: 'burn', fx: 'quake' },
];
const VOICES = ['ごめん', 'またね', '好きだ', 'ただいま', '待って', 'ありがとう', 'おやすみ', '行かないで', 'ほんとはね', 'おかえり'];

const CSS = `
@keyframes ch-ray{0%{opacity:0;transform:translate(-90vw,30vh) scale(.4)}18%{opacity:1}100%{opacity:1;transform:translate(120vw,-50vh) scale(1.1)}}
@keyframes ch-say{0%{opacity:0;transform:scale(1.5)}25%{opacity:1;transform:scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-26vh) scale(.4)}}
@keyframes ch-scr{0%,100%{transform:none}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}
.ch-c{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:7px 14px;border-radius:13px;border:1.5px solid rgba(255,201,138,.3);background:rgba(36,20,30,.82);color:${PALE};font-weight:600;font-size:16px;line-height:1.35;font-family:inherit;text-align:left;cursor:pointer;transition:transform .1s,opacity .2s}
.ch-c:active{transform:scale(.98)}
.ch-c[data-x="1"]{opacity:.35;text-decoration:line-through;pointer-events:none;animation:ch-scr .3s}
.ch-c:focus-visible,.ch-go:focus-visible{outline:3px solid ${AM};outline-offset:2px}
.ch-go{min-height:52px;padding:0 28px;border-radius:99px;border:0;background:linear-gradient(180deg,#FFF0D8,#F0A95C);color:#2B1408;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 26px rgba(255,170,90,.42)}
.ch-sub{min-height:44px;padding:0 14px;border:0;background:none;color:${AM};font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-chiku-panel]{max-height:97%!important}}
`;

export default function Chiku({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, solo }: {
    auto?: boolean; act: 'open' | 'after'; skipNight?: boolean; draw: () => Promise<Disc>;
    onSeen: () => void; onUsed: (ks: string[]) => void; onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話へ */ onNext?: () => void; setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から開く時だけ渡す。渡さなければ いままでと同じ動き。この話に負けは無いので、ease は使わない */ solo?: Solo;
}) {
    const [st, setSt] = useState<'night' | 'title' | 'down' | 'trial' | 'mem' | 'last' | 'reply' | 'far' | 'name' | 'back' | 'after' | 'end'>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [ph, setPh] = useState<'wait' | 'run' | 'done'>('wait'), [disc, setDisc] = useState<Disc | null>(null), [gi, setGi] = useState(0), [out, setOut] = useState<number[]>([]), [card, setCard] = useState(false), [once, setOnce] = useState(0), [err, setErr] = useState(false), [talk, setTalk] = useState(false), [said, setSaid] = useState(false), [lit, setLit] = useState(false), [sc, setSc] = useState<Scene | undefined>();
    const g = disc?.g[gi], healed = gi + (ph === 'done' || st === 'mem' ? 1 : 0);
    const cv = useRef<HTMLCanvasElement | null>(null), owl = useRef<HTMLDivElement | null>(null), ac = useRef<AudioContext | null>(null), an = useRef<AnalyserNode | null>(null), buf = useRef<AudioBuffer | null>(null), src = useRef<AudioBufferSourceNode | null>(null), skip = useRef(0);
    const w = useRef({ st, healed, talk, flash: 0, gapOn: false }); w.current.st = st; w.current.healed = ['last', 'reply', 'name'].includes(st) ? 5 : healed; w.current.talk = talk;
    // 別の入口(solo)へ 当たり外れを知らせる。again = その溝で 答える前に聞き直した回数 / told = もう答えた溝(外したあとの選び直しは first を false にする)
    const again = useRef(0), told = useRef(new Set<string>());
    /** 溝の鍵 = 盤の鍵 + '#' + 何本めか(0〜4)。例 disc-83-85#0 */
    const report = (hit: boolean) => { const tell = solo?.onAnswer; if (!tell || !disc) return; const k = `${disc.k}#${gi}`, one = !told.current.has(k); told.current.add(k); tell({ k, ok: hit, first: one, replay: again.current }); };

    useEffect(() => {
        let on = true; const im = (x: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = x; });
        void Promise.race([Promise.all([im(CASTLE), im(OWL)]), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (on) setLit(true); }); for (const x of [QUEEN, RAY, ARMOR, '/monster/m153.webp', '/quest/kai.webp', '/duel/koe/c01.webp', '/duel/koe/c03.webp', '/duel/koe/c04.webp']) new Image().src = x;
        sndWarm(['tick', 'click', 'chime', 'weak', 'rumble', 'whoosh-l', 'stomp', 'level', 'sky-cast', 'pop']);
        return () => { on = false; };
    }, []);
    useEffect(() => { setQuiet(st !== 'night' && st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); window.clearTimeout(skip.current); try { src.current?.stop(); } catch { /* もう止まっている */ } void ac.current?.close().catch(() => 0); }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try { const d = await draw(), r = await fetch(d.au); if (!r.ok) throw new Error(d.au); buf.current = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer()); setDisc(d); } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !first.current) { first.current = true; void load(); } }, [act, load]);

    const stop = () => { window.clearTimeout(skip.current); w.current.gapOn = false; const s = src.current; src.current = null; setTalk(false); if (s) try { s.stop(); } catch { /* 終わっている */ } };
    /** 傷あり = 古いレコードの音で、傷の所だけ無音 / 直ったあと = 澄んだ声で ぜんぶ */
    const play = (x: Groove, clear: boolean, wait = 0) => {
        stop(); if (!buf.current) return;
        if (!ac.current) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac.current = new C(); const a = ac.current.createAnalyser(); a.fftSize = 512; a.connect(ac.current.destination); an.current = a; }
        const c = ac.current; void c.resume(); const s = c.createBufferSource(), v = c.createGain(), t = c.currentTime + wait + .05; s.buffer = buf.current; s.connect(v);
        if (clear) v.connect(an.current!); else {
            const lo = c.createBiquadFilter(), hi = c.createBiquadFilter(); lo.type = 'highpass'; lo.frequency.value = 260; hi.type = 'lowpass'; hi.frequency.value = 4200; v.connect(lo); lo.connect(hi); hi.connect(an.current!);
            const a = t + x.gap[0] - x.at[0], b = t + x.gap[1] - x.at[0]; v.gain.setValueAtTime(1, t); v.gain.setValueAtTime(1, a - .015); v.gain.linearRampToValueAtTime(0, a + .005); v.gain.setValueAtTime(0, b - .015); v.gain.linearRampToValueAtTime(1, b + .01);
            skip.current = window.setTimeout(() => { w.current.gapOn = true; snd('tick', 0, { vol: .8, rate: .7 }); snd('tick', .14, { vol: .6, rate: .9 }); skip.current = window.setTimeout(() => { w.current.gapOn = false; }, (x.gap[1] - x.gap[0]) * 1000); }, (a - c.currentTime) * 1000);
        }
        s.onended = () => { if (src.current === s) { src.current = null; setTalk(false); } }; src.current = s; setTalk(true); s.start(t, x.at[0], x.at[1] - x.at[0]);
    };
    const drop = () => { if (!g) return; again.current = 0; setOut([]); setCard(false); setPh('run'); snd('click', 0, { vol: .8 }); play(g, false, .35); };
    const choose = (i: number) => {
        if (ph !== 'run' || !g || out.includes(i) || i >= g.c.length) return;
        report(i === g.a);   // 選ぶたびに1回。物語だけ見る時の pass は ここを通らない
        if (i !== g.a) { stop(); setOut([...out, i]); setCard(true); snd('weak', 0, { vol: .5 }); return; }   // 外したら 歌詞カードを開く
        if (!out.length) setOnce(v => v + 1); w.current.flash = 1; snd('chime', 0, { vol: .8 }); setPh('done'); play(g, true, .5);
    };
    const toMem = () => { stop(); setSt('mem'); };
    const memEnd = useCallback(() => { if (gi + 1 < 5) { setGi(gi + 1); setPh('wait'); setSt('trial'); } else { if (disc) onUsed([disc.k]); setSt('last'); } }, [disc, gi, onUsed]);
    const reply = () => { if (said) return; setSaid(true); w.current.flash = 1.4; snd('sky-cast', .5, { vol: .7 }); window.setTimeout(() => setSt('far'), 2100); };
    const pass = () => { w.current.flash = 1; snd('chime', 0, { vol: .6 }); setPh('done'); toMem(); };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 1100); return () => window.clearTimeout(t); }, [auto, st, gi]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (e.repeat || (e.key === 'Enter' && e.target instanceof HTMLButtonElement)) return;
        if (st === 'reply' && e.key === 'Enter') { reply(); return; } if (st !== 'trial' || !g) return;
        const i = Math.max('abcd'.indexOf(e.key.toLowerCase()), '1234'.indexOf(e.key));
        if (i >= 0 && e.key.length === 1) choose(i); else if (e.key === 'Enter') { if (ph === 'wait') drop(); else if (ph === 'done') toMem(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    // ── 描く: 棚・漂う声・回るレコード(傷は直ると金の溝になる) ──
    useEffect(() => {
        const c = cv.current, x = c?.getContext('2d'); if (!c || !x) return;
        let raf = 0, W = 0, H = 0, d = 1, last = performance.now(), rot = 0, sp = .3, lv = 0, heal = 0; const wave = new Uint8Array(256);
        const V = Array.from({ length: 13 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .5 + Math.random() * .7, t: VOICES[i % VOICES.length], f: Math.random() * 6 })), B = Array.from({ length: 260 }, () => Math.random());
        const fit = () => { d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; }; fit(); window.addEventListener('resize', fit);
        const tick = (t: number) => {
            raf = requestAnimationFrame(tick); const o = w.current, dt = Math.min(.05, (t - last) / 1000); last = t; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
            if (!['title', 'down', 'trial', 'last', 'reply', 'name'].includes(o.st)) return;
            let m = 0; if (an.current && src.current) { an.current.getByteTimeDomainData(wave); for (let i = 0; i < 256; i++) m += Math.abs(wave[i] - 128); m = Math.min(1, m / 256 / 18); } lv += (m - lv) * Math.min(1, dt * 14); o.flash = Math.max(0, o.flash - dt * .9); heal += (o.healed - heal) * Math.min(1, dt * 2.5);
            const cx = W / 2, cy = H * .425, R = Math.min(W * .43, H * .27), k = .3;
            const bg = x.createRadialGradient(cx, H * .22, 0, cx, H * .3, Math.max(W, H) * .75); bg.addColorStop(0, `rgba(${118 + lv * 50},${64 + lv * 26},44,1)`); bg.addColorStop(.35, '#3B1C2A'); bg.addColorStop(1, '#0B060E'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
            // 棚に並ぶ、声の背表紙
            const bw = 13, rows = 5, rh = H * .5 / rows; for (let r = 0; r < rows; r++) { const y = r * rh; x.fillStyle = 'rgba(12,5,10,.55)'; x.fillRect(0, y + rh - 7, W, 7); for (let i = 0; i * bw < W; i++) { const q = B[(r * 61 + i * 7) % 260], h = rh * (.62 + q * .22); x.fillStyle = `rgba(${90 + q * 90},${44 + q * 50},${38 + ((i * 5 + r) % 7) * 9},.3)`; x.fillRect(i * bw + 1, y + rh - 7 - h, bw - 3, h); } }
            const sh = x.createLinearGradient(0, 0, 0, H * .62); sh.addColorStop(0, 'rgba(11,6,14,.7)'); sh.addColorStop(.4, 'rgba(11,6,14,.25)'); sh.addColorStop(1, 'rgba(11,6,14,.95)'); x.fillStyle = sh; x.fillRect(0, 0, W, H * .62); x.fillStyle = '#0B060E'; x.fillRect(0, H * .62, W, H);
            x.textAlign = 'center'; for (const v of V) { v.y -= dt * .016 * v.z; if (v.y < -.04) { v.y = .64; v.x = Math.random(); } const a = Math.sin(Math.min(1, Math.max(0, v.y / .62)) * 3.14); x.globalAlpha = a * (.24 + .16 * Math.sin(t / 900 + v.f)); x.fillStyle = '#FFD7A0'; x.font = `600 ${11 + v.z * 5}px ${serif}`; x.fillText(`「${v.t}」`, v.x * W + Math.sin(t / 2400 + v.f) * 12, v.y * H); } x.globalAlpha = 1;
            if (o.st !== 'name' && o.st !== 'title') {
                sp += ((o.talk ? 2.6 : .35) - sp) * Math.min(1, dt * 2); rot += dt * sp * (o.gapOn ? -.6 : 1); const j = o.gapOn ? Math.sin(t / 16) * 3 : 0;
                x.save(); x.translate(cx + j, cy); x.scale(1, k); x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(0, 34, R * 1.04, 0, 6.3); x.fill(); x.fillStyle = '#24161E'; x.beginPath(); x.arc(0, 20, R, 0, 6.3); x.fill(); x.fillStyle = '#0C080D'; x.beginPath(); x.arc(0, 0, R, 0, 6.3); x.fill();
                for (let i = 0; i < 24; i++) { const r = R * (.36 + i * .026), n = Math.floor(i / 24 * 5), on = Math.max(0, Math.min(1, heal - n)); x.strokeStyle = on > .02 ? `rgba(255,196,110,${.12 + on * (.32 + lv * .5)})` : 'rgba(190,160,175,.13)'; x.lineWidth = 1 + on * .8; x.beginPath(); x.arc(0, 0, r + (on ? Math.sin(t / 60 + i) * lv * 2.4 : 0), 0, 6.3); x.stroke(); }
                for (const a0 of [-.75, 2.4]) { const e = x.createLinearGradient(0, 0, Math.cos(a0) * R, Math.sin(a0) * R); e.addColorStop(.25, 'rgba(255,226,196,0)'); e.addColorStop(1, 'rgba(255,226,196,.2)'); x.fillStyle = e; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0 - .24, a0 + .24); x.fill(); }
                x.rotate(rot); for (let i = 0; i < 5; i++) { const al = Math.max(0, Math.min(1, i + 1 - heal)); if (al < .02) continue; const a = i * 1.257 + .3, r0 = R * (.36 + i * .125); x.globalAlpha = al; x.strokeStyle = i === o.healed ? '#FF8A6E' : '#D9C8CC'; x.lineWidth = i === o.healed ? 4 : 2.6; x.shadowColor = '#FF6A4A'; x.shadowBlur = i === o.healed ? 12 : 0; x.beginPath(); for (let s = 0; s <= 5; s++) { const r = r0 + s * R * .024, q = a + (s % 2 ? .07 : -.05); x.lineTo(Math.cos(q) * r, Math.sin(q) * r); } x.stroke(); } x.shadowBlur = 0; x.globalAlpha = 1;
                x.fillStyle = '#B4552F'; x.beginPath(); x.arc(0, 0, R * .3, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(255,220,170,.7)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, R * .25, .3, 2.5); x.stroke(); x.beginPath(); x.arc(0, 0, R * .25, 3.5, 5.6); x.stroke(); x.fillStyle = '#0B060E'; x.beginPath(); x.arc(0, 0, R * .035, 0, 6.3); x.fill(); x.restore();
                // 針
                const nr = R * (.42 + Math.min(4, o.healed) * .125), nx = cx + nr * .8, ny = cy + nr * .6 * k; x.strokeStyle = '#D9A766'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + R * 1.06, cy - R * .34); x.quadraticCurveTo(cx + R * 1.1, cy - 6, nx, ny - 9); x.stroke(); x.fillStyle = '#FFE3B0'; x.beginPath(); x.arc(nx, ny - 6, 5, 0, 6.3); x.fill();
            }
            const r = owl.current?.getBoundingClientRect();
            if (r && lv > .02) { const hx = r.left + r.width * .66, hy = r.top + r.height * .11; x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = (t / 900 + i / 4) % 1; x.globalAlpha = (1 - a) * lv * .8; x.strokeStyle = o.gapOn ? '#FF7A5C' : '#FFCB85'; x.lineWidth = 3 * (1 - a) + .5; x.beginPath(); x.arc(hx, hy, r.width * (.12 + a * .8), 0, 6.3); x.stroke(); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
            if (o.flash > 0) { const f = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .6); f.addColorStop(0, `rgba(255,226,170,${Math.min(.75, o.flash * .7)})`); f.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = f; x.fillRect(0, 0, W, H); }
        };
        raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
    }, []);

    const line = useCallback((l: L) => {
        setSc(l.sc as Scene | undefined);
        if (l.fx === 'quake') snd('rumble', .1, { vol: .8, rate: .6 });
        if (l.fx === 'ray') { snd('whoosh-l', .6, { vol: 1, rate: 1.3 }); }
        if (l.fx === 'bell') { snd('chime', .9, { vol: 1 }); }
    }, []);
    useEffect(() => { if (st === 'title') { snd('click', .1, { vol: .9 }); snd('rumble', .3, { vol: .4, rate: .6 }); } if (st === 'name') { snd('stomp', 0, { vol: .9 }); snd('level', .2, { vol: .7 }); } }, [st]);
    const toDown = useCallback(() => { onSeen(); setSt('down'); }, [onSeen]);
    const box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const, room = ['title', 'down', 'trial', 'last', 'reply', 'name'].includes(st), see = st === 'name' ? 1.12 : st === 'last' || st === 'reply' ? 1 : .3 + healed * .14;

    return (
        <div className="ko-root" data-chiku={st} data-ph={ph} data-groove={gi} style={{ position: 'fixed', inset: 0, zIndex: 92, background: '#0B060E', color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            {(st === 'trial' || st === 'last' || st === 'reply' || st === 'name') && (
                <div style={{ position: 'absolute', zIndex: st === 'name' ? 1 : 0, left: 0, right: 0, top: st === 'name' ? '9vh' : 'max(8px, env(safe-area-inset-top))', display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
                    <div ref={owl} data-chiku-owl style={{ width: st === 'name' ? 'min(94vw, 56vh)' : 'min(76vw, 38vh)', aspectRatio: '896 / 959', animation: 'ko-breath 5s ease-in-out infinite' }}><img src={OWL} alt="" style={{ width: '100%', height: '100%', transition: 'filter 1.6s', filter: `brightness(${see.toFixed(2)}) drop-shadow(0 0 ${st === 'name' ? 24 : 9}px rgba(255,170,90,.6))` }} /></div>
                </div>
            )}
            <canvas ref={cv} aria-hidden style={{ ...box, zIndex: -1, opacity: room ? 1 : 0, pointerEvents: 'none' }} />
            {sc && ['mem', 'far', 'back', 'after'].includes(st) && <ChikuScene key={sc} sc={sc} />}
            {st === 'night' && lit && <Lines list={NIGHT} onLine={line} onEnd={() => setSt('title')} />}
            {st === 'down' && <Lines list={DOWN} onLine={line} onEnd={() => setSt('trial')} />}
            {st === 'mem' && <Lines key={gi} list={MEM[gi]} onLine={line} onEnd={memEnd} />}
            {st === 'last' && <Lines list={LAST} onLine={line} onEnd={() => setSt('reply')} />}
            {st === 'far' && <Lines list={FAR} onLine={line} onEnd={() => setSt('name')} />}
            {st === 'back' && <Lines list={BACK} onLine={line} onEnd={() => onWin(once)} />}
            {st === 'after' && <Lines list={AFTER} onLine={line} onEnd={() => { snd('stomp', 0, { vol: .8 }); setSt('end'); }} />}

            {st === 'title' && (
                <button data-chiku-title onClick={toDown} style={{ ...box, border: 0, background: 'rgba(11,6,14,.42)', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                    <span style={{ fontSize: 13, letterSpacing: 8, color: AM, animation: 'ko-in 1.2s 1s both' }}>{solo?.part ?? '声の国'}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(38px, 10.8vw, 90px)', lineHeight: 1.1, letterSpacing: '.08em', paddingLeft: '.08em', whiteSpace: 'nowrap', textShadow: '0 0 36px rgba(255,160,80,.8), 0 2px 10px #0B060E', animation: 'ko-in 1.8s .3s both' }}>捨てられた声</span>
                    <span style={{ marginTop: 30, fontSize: 11, color: AM, animation: 'ko-in 1s 2s both' }}>▼</span>
                </button>
            )}

            {!auto && !solo?.noSkip && st === 'trial' && <Skip on={pass} />}
            {st === 'trial' && !auto && (
                <div data-chiku-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '62%', overflowY: 'auto', padding: '38px 18px calc(env(safe-area-inset-bottom) + 16px)', background: 'linear-gradient(180deg, rgba(11,6,14,0), rgba(11,6,14,.9) 15%, #0B060E 50%)' }}>
                    <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
                        {!g && !err && <p style={{ fontSize: 14, color: DIM, margin: '40px 0' }}>レコードを、そっと持ち上げている</p>}
                        {err && <div style={{ margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>レコードを、うまく置けなかった。</p><button className="ch-go" onClick={() => { first.current = true; void load(); }}>もう一度</button></div>}
                        {g && disc && !err && ph === 'wait' && (
                            <div style={{ animation: 'ko-up .5s both' }}>
                                <p style={{ fontFamily: serif, fontSize: 19, fontWeight: 900, lineHeight: 1.7, margin: '0 0 2px' }}>{gi === 0 ? '5つの傷が、声を飛ばしている。' : gi === 4 ? '傷は、あと1つ。' : `傷は、あと${5 - gi}つ。`}</p>
                                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: DIM, margin: '0 0 16px', textWrap: 'balance', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'] }}>{gi === 0 ? '飛んだ所に入る言葉を選ぶと、溝が直る。' : '針は、つづきの溝にある。'}</p>
                                <button data-chiku-drop className="ch-go" onClick={drop}>針を落とす</button>
                            </div>
                        )}
                        {g && !err && ph === 'run' && (<>
                            {card ? <p data-chiku-card style={{ margin: '0 0 10px', fontSize: 15.5, lineHeight: 1.55, fontWeight: 600, textAlign: 'left', animation: 'ko-up .3s both' }}>{g.t[0]}<span style={{ display: 'inline-block', width: 78, height: 15, margin: '0 4px', borderBottom: `2.5px solid ${AM}` }} />{g.t[2]}</p>
                                : <p style={{ margin: '0 0 10px', fontFamily: serif, fontSize: 17, fontWeight: 700, color: AM }}>飛んだ所に、入る言葉は？</p>}
                            <div style={{ display: 'grid', gap: 7 }}>{g.c.map((v, i) => <button key={i} data-chiku-c={v} data-x={out.includes(i) ? 1 : 0} className="ch-c" onClick={() => choose(i)}><b style={{ fontFamily: num, color: AM, width: 14, flex: 'none' }}>{'ABCD'[i]}</b>{v}</button>)}</div>
                            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}><button data-chiku-again className="ch-sub" onClick={() => { again.current++; play(g, false); }}>もう一度 聞く</button>{!card && <button data-chiku-open className="ch-sub" onClick={() => setCard(true)}>歌詞カードを見る</button>}</div>
                        </>)}
                        {g && !err && ph === 'done' && (
                            <div data-chiku-res={out.length} style={{ animation: 'ko-up .4s both' }}>
                                <p style={{ fontFamily: serif, fontSize: 21, fontWeight: 900, margin: '0 0 8px', color: AM, textShadow: '0 0 18px rgba(255,170,90,.7)' }}>声が、もどった。</p>
                                <p style={{ margin: '0 0 8px', fontSize: 15.5, lineHeight: 1.55, fontWeight: 600, textAlign: 'left' }}>{g.t[0]}<b style={{ color: '#fff', background: 'rgba(255,160,70,.36)', borderRadius: 4, padding: '1px 4px' }}>{g.t[1]}</b>{g.t[2]}</p>
                                <p style={{ margin: '0 0 6px', fontSize: 13, lineHeight: 1.7, color: '#DCCBC2', textAlign: 'left' }}>{g.n}</p>
                                <button className="ch-sub" onClick={() => play(g, true)}>{talk ? '澄んだ声で、鳴っている' : 'もう一度 聞く'}</button><br />
                                <button data-chiku-next className="ch-go" style={{ marginTop: 4 }} onClick={toMem}>声の、つづき</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {!auto && !solo?.noLeave && st === 'trial' && ph === 'wait' && <button data-chiku-leave className="ch-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))' }}>← いったん離れる</button>}

            {st === 'reply' && !said && (
                <div style={{ position: 'absolute', left: 20, right: 20, bottom: '13%', textAlign: 'center', animation: 'ko-up .9s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 'clamp(19px, 5.2vw, 28px)', fontWeight: 900, lineHeight: 1.7, margin: '0 0 24px', color: AM }}>「だれか、まだ 聞いていますか」</p>
                    <button data-chiku-reply className="ch-go" onClick={reply} style={{ minHeight: 64, padding: '0 40px', fontSize: 20, letterSpacing: 2 }}>聞いている</button>
                </div>
            )}
            {st === 'reply' && said && <b style={{ position: 'absolute', left: 0, right: 0, top: '52%', textAlign: 'center', fontFamily: serif, fontSize: 'clamp(38px, 12vw, 88px)', fontWeight: 900, whiteSpace: 'nowrap', textShadow: '0 0 30px #FF9A4A, 0 2px 12px #0B060E', animation: 'ch-say 2.1s both' }}>聞いている</b>}
            {st === 'far' && <FarRay />}

            {st === 'name' && (
                <button data-chiku-name onClick={() => setSt('back')} style={{ ...box, zIndex: 2, border: 0, background: 'linear-gradient(180deg, rgba(11,6,14,0) 50%, rgba(11,6,14,.92))', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '9vh', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 13, letterSpacing: 1, color: AM, textShadow: '0 1px 6px #000', animation: 'ko-up .8s .5s both' }}>捨てられた声を、ひとつも捨てられなかった</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(46px, 14.4vw, 108px)', lineHeight: 1.3, letterSpacing: '.04em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(255,160,80,.95), 0 4px 0 #1D0C08', animation: 'ko-name .6s cubic-bezier(.2,1,.3,1) both' }}>チクオンジ</span>
                    <span style={{ marginTop: 14, fontSize: 11, color: AM, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {st === 'end' && (
                <div data-chiku-end style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 9vh', textAlign: 'center' }}>
                    <div style={{ position: 'absolute', left: '50%', top: '9vh', width: 'min(92vw, 55vh)', marginLeft: 'calc(min(92vw, 55vh) / -2)', animation: 'ko-in 2s both' }}>
                        <img src={ARMOR} alt="" style={{ display: 'block', width: '100%', filter: 'brightness(.1) contrast(1.5) drop-shadow(0 0 9px rgba(255,150,170,.7))' }} />
                        <img src={ARMOR} alt="" aria-hidden style={{ ...box, height: 'auto', maskImage: 'radial-gradient(ellipse 7% 12% at 57.8% 34%, #000 55%, transparent)', WebkitMaskImage: 'radial-gradient(ellipse 7% 12% at 57.8% 34%, #000 55%, transparent)', animation: 'ko-in 1.6s 2s both' }} />
                    </div>
                    <p style={{ position: 'relative', fontFamily: serif, fontSize: 'clamp(19px, 5.1vw, 29px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both' }}><span style={{ display: 'inline-block' }}>あの船から、ひとりだけ</span><span style={{ display: 'inline-block' }}>帰ってきた子がいる。</span></p>
                    <p style={{ position: 'relative', fontSize: 14, letterSpacing: 6, color: AM, margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    {onNext && <button data-chiku-on className="ch-go" onClick={onNext} style={{ position: 'relative', marginBottom: 10, animation: 'ko-in 1s 2.6s both' }}>このまま、港へ</button>}
                    {/* solo.noStay = 先へ進むボタン1つだけにする。onNext が無い時は 押す所が無くなるので、このボタンを残す */}
                    {!(solo?.noStay && onNext) && <button data-chiku-close className={onNext ? 'ch-sub' : 'ch-go'} onClick={onAfter} style={{ position: 'relative', animation: 'ko-in 1s 2.6s both' }}>チクオンジと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}

/** 「音より速いのが」の行で、オトヌキが画面を横切る */
function FarRay() {
    const [on, setOn] = useState(false);
    useEffect(() => { const t = window.setInterval(() => { if (document.querySelector('[data-chiku="far"] [data-koe-line="1"]')) { setOn(true); window.clearInterval(t); } }, 120); return () => window.clearInterval(t); }, []);
    return on ? <img src={RAY} alt="" aria-hidden style={{ position: 'absolute', left: 0, top: '30%', width: 'min(70vw, 46vh)', animation: 'ch-ray 1s .55s cubic-bezier(.5,0,.8,.6) both', filter: 'drop-shadow(0 0 20px #9FEAFF)', pointerEvents: 'none' }} /> : null;
}
