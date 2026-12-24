'use client';
/**
 * 第2部「声の国」2つめの話「千年の雷」(2026-12-22 本人「ライゴクを作って」)
 *
 * 雷は、光が先で、音があと。TOEIC の Part 3・4 も、問いを先に読んで、声をあとから聞く。だから遊びも同じ順にした:
 *   稲妻が光った間だけ 問いが読める(3つ) → 遅れて会話が届く → 聞きながら答える → 当てた数だけ 虎の鎖が切れる。4本切れたら自由。
 * 山場は「光ったのに、音が来ない」。音を狩る網は音がしてから閉じるので、先に光った虎は もうそこにいない。
 *
 * act 'open' = 城が揺れる夜 → 鎖 → 吠える。終わったら onWin(呼ぶ側が仲間にする) / act 'after' = 仲間にしたあとの引き
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Lines, Skip, Night, type L } from './Koe';
import type { Solo } from './solo';

export type RaiSet = { k: string; kind: string; ctx: string; au: string; tr: string; qs: { q: string; c: string[]; a: number; n: string }[] };
const TIGER = '/monster/m153.webp', RAY = '/duel/koe/s08.webp', CASTLE = '/quest/bg900.webp';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';
const GOLD = '#FFE2A0', PALE = '#FFF8E8', DIM = '#C9BDA2';
const NEED = 4, SETS = 3, READ = 9000;

const NIGHT: L[] = [
    { k: 'narr', t: 'つぎの夜。城が、揺れた。', bg: 'castle', fx: 'quake' },
    { k: 'kai', t: '雷か？　……おい、光ったのに、音がしねえぞ。', bg: 'castle', fx: 'flash' },
    { k: 'unk', art: '/duel/koe/c03.webp', t: '数えてみろ。光ってから、音が来るまで。', bg: 'castle' },
    { k: 'isa', t: 'イサリだ。海ぎわの灯台で、無線の番をしてる。じいさんの、そのまたじいさんの代からな。', bg: 'castle' },
    { k: 'isa', t: '番の日誌は、千年 同じ一行だ。「今夜も光った。音は来ない」', bg: 'castle' },
    { k: 'kol', t: '……光ってるの、空じゃない。この城の、下だ。', bg: 'castle', fx: 'flash' },
];
const DOWN: L[] = [
    { k: 'narr', t: '階段を下りる。光るたびに 壁の文字が見えて、すぐに消えた。', bg: 'dark', fx: 'flash' },
    { k: 'isa', t: '昔、あいつの雷は 嵐の近さを船に教えてた。だが、声がでかすぎると言われて、鎖でつながれた。', bg: 'dark' },
    { k: 'isa', t: '雷は、光が先だ。光ったら、問いを読め。声は、あとから届く。', bg: 'dark' },
    { k: 'isa', t: '何を聞かれるか知ってる耳は、強いぞ。', bg: 'dark' },
];
const TRAP: L[] = [
    { k: 'moz', t: '鎖を切ってくれて、助かったよ。', bg: 'dark' },
    { k: 'moz', t: '千年ためこんだ雷だ。ひと声で、国がひとつ買える。', bg: 'dark' },
    { k: 'kol', t: '網だ！　音を立てたら、持っていかれる！', bg: 'dark' },
    { k: 'isa', t: '……かまうな。吠えろ。', bg: 'dark' },
    { k: 'isa', t: 'その網は、音がしてから閉じる。', bg: 'dark' },
];
const BACK: L[] = [
    { k: 'moz', t: '……光のほうが、先に来るのか。', bg: 'dark' },
    { k: 'narr', t: '灯台に、明かりがついた。イサリが 日誌を開く。', bg: 'castle' },
    { k: 'isa', t: '「今夜も光った」', bg: 'castle' },
    { k: 'isa', t: '「……音、来た」', bg: 'castle' },
];
const AFTER: L[] = [
    { k: 'narr', t: '海の向こう、音のない国。女王の鈴が、はじめて鳴った。', bg: 'dark', art: '/duel/koe/c02.webp', fx: 'ring' },
    { k: 'shi', t: '……うるさい。', bg: 'dark' },
    { k: 'shi', t: '音で追うから、逃げられるのです。音より速い子を、放ちなさい。', bg: 'dark' },
    { k: 'kai', t: '朝か。……なあ、いま 空、割れなかったか？', bg: 'castle', fx: 'cut' },
];
const TELL = ['', '虎の目が、ひらいた。', '縞が、光りはじめた。', 'あと1本。城が、きしんでいる。', ''];

const CSS = `
@keyframes ra-fade{0%{opacity:0}4%{opacity:1}45%{opacity:.95}100%{opacity:.1}}
@keyframes ra-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes ra-land{0%{opacity:0;transform:scale(1.5) translateY(-9%)}30%{opacity:1}60%{transform:scale(.97)}100%{opacity:1;transform:none}}
@keyframes ra-ray{0%{opacity:0;transform:translate(-120vw,60vh) scale(.5)}100%{opacity:1;transform:none}}
.ra-c{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:7px 14px;border-radius:13px;border:1.5px solid rgba(255,226,160,.26);background:rgba(28,22,12,.74);color:${PALE};font:600 15px/1.35 inherit;font-family:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s,transform .1s}
.ra-c:active{transform:scale(.98)}
.ra-c[data-on="1"]{border-color:${GOLD};background:rgba(112,80,18,.72);box-shadow:0 0 20px rgba(255,214,120,.35)}
.ra-c:focus-visible,.ra-go:focus-visible,.ra-tab:focus-visible{outline:3px solid ${GOLD};outline-offset:2px}
.ra-tab{width:52px;height:44px;border:0;background:none;color:${DIM};font:900 17px ${num};cursor:pointer;border-bottom:3px solid rgba(255,226,160,.2)}
.ra-tab[data-done="1"]{border-color:${GOLD}}
.ra-tab[data-on="1"]{color:#fff}
.ra-go{min-height:52px;padding:0 28px;border-radius:99px;border:0;background:linear-gradient(180deg,#FFF6DA,#F2C25C);color:#2A1C04;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 26px rgba(255,206,110,.42)}
.ra-go:disabled{opacity:.35;box-shadow:none;cursor:default}
.ra-sub{min-height:44px;padding:0 16px;border:0;background:none;color:${GOLD};font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-rai-panel]{max-height:97%!important}}
`;
/** 切れる前の鎖: 虎の枠に対する 左右の高さ と たるみ */
const CHAIN = [[.1, .6, .1], [.72, .2, .09], [.44, .94, .08], [.98, .5, .1]];
type Bolt = { p: [number, number][]; t: number; w: number };
type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; odd: boolean; t: number };
const calm = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 解説が引用している所を、会話の中から探す(答えの証拠の1行) */
const proof = (tr: string, n: string) => {
    const rows = tr.split('\n').filter(Boolean);
    // 引用の印は問題ごとに違う(" / 「 / 印なし)ので、英語が続いている所を そのまま探す。長いものから
    const said = [...n.matchAll(/[A-Za-z$0-9][A-Za-z0-9 ,.'’$%:-]{7,}/g)].map(m => m[0].trim().replace(/[.,:]+$/, '')).filter(x => x.includes(' ')).sort((a, b) => b.length - a.length);
    for (const s of said) { for (const r of rows) { const i = r.toLowerCase().indexOf(s.toLowerCase()); if (i < 0) continue; let a = r.lastIndexOf('. ', i), b = r.indexOf('. ', i + s.length); const c = r.lastIndexOf('? ', i); a = Math.max(a, c); b = b < 0 ? r.length : b + 1; const from = a < 0 ? r.indexOf(': ') > 0 && r.indexOf(': ') < 12 ? Math.min(i, r.indexOf(': ') + 2) : 0 : a + 2; return [r.slice(from, i), r.slice(i, i + s.length), r.slice(i + s.length, b)]; } }
    return null;
};

export default function Rai({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, solo }: {
    auto?: boolean; act: 'open' | 'after'; skipNight?: boolean;
    /** 会話3本(3問ずつ) */ draw: () => Promise<RaiSet[]>;
    onSeen: () => void; onUsed: (ks: string[]) => void; onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話(オトヌキ)へ */ onNext?: () => void; setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から 1本道で遊ぶ時だけ渡す。省くと いままでと同じ動き */ solo?: Solo;
}) {
    const [st, setSt] = useState<'night' | 'title' | 'down' | 'trial' | 'lost' | 'trap' | 'roar' | 'name' | 'back' | 'after' | 'end'>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [ph, setPh] = useState<'wait' | 'light' | 'hear' | 'rev'>('wait');
    const [sets, setSets] = useState<RaiSet[]>([]), [si, setSi] = useState(0), [qi, setQi] = useState(0), [pick, setPick] = useState<(number | null)[]>([null, null, null]);
    const [ok, setOk] = useState(0), [err, setErr] = useState(false), [talking, setTalking] = useState(false), [full, setFull] = useState(false), [cry, setCry] = useState(0), [lit, setLit] = useState(false);
    const s = sets[si], q = s?.qs[qi], hit = !!q && pick[qi] === q.a;
    // ── 別の入口(solo)から来た時だけ 効く物。solo が無ければ、鎖は いままでどおり 4本 ──
    /** 切る鎖の本数。負けが続いた人には 1本ずつ下げる(2本まで)。描く鎖も 同じ数にして、勝った時に 1本も残さない */
    const need = solo ? Math.max(2, NEED - Math.max(0, Math.floor(solo.ease || 0))) : NEED;
    /** その雷で「もう一度 聞く」を押した回数 / 問いごとの、選んだ時までの その回数 / もう答えた問いの鍵 */
    const again = useRef(0), rep = useRef([0, 0, 0]), asked = useRef(new Set<string>());
    const cv = useRef<HTMLCanvasElement | null>(null), beast = useRef<HTMLDivElement | null>(null), glow = useRef<HTMLImageElement | null>(null), sky = useRef<HTMLDivElement | null>(null), veins = useRef<HTMLImageElement | null>(null);
    const ac = useRef<AudioContext | null>(null), an = useRef<AnalyserNode | null>(null), raw = useRef<Record<string, ArrayBuffer>>({}), starts = useRef<Record<string, number>>({}), playing = useRef<AudioBufferSourceNode | null>(null), turn = useRef(0);
    const w = useRef({ st, ok, need, light: 0, hold: false, white: 0, bolts: [] as Bolt[], bits: [] as Bit[], net: 0, cut: 0, fall: [] as number[], rings: [] as number[] }); w.current.st = st; w.current.ok = ok; w.current.need = need;

    useEffect(() => { let on = true; const im = (x: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = x; }); void Promise.race([Promise.all([im(CASTLE), im('/duel/koe/c03.webp'), im(TIGER)]), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (on) setLit(true); }); for (const x of [RAY, '/duel/koe/c01.webp', '/duel/koe/c02.webp', '/duel/koe/c04.webp']) new Image().src = x; sndWarm(['thunder-hit', 'thunder-cast', 'rumble', 'shatter', 'zap', 'stomp', 'super', 'weak', 'vanish', 'whoosh-l', 'crit', 'tick']); return () => { on = false; }; }, []);
    useEffect(() => { setQuiet(st !== 'night' && st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); turn.current++; try { playing.current?.stop(); } catch { /* もう止まっている */ } void ac.current?.close().catch(() => 0); }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try {
            const [list, cut] = await Promise.all([draw(), fetch('/quest/rai-cut.json').then(r => r.json())]); starts.current = cut; raw.current = {};
            await Promise.all(list.map(async x => { const r = await fetch(x.au); if (!r.ok) throw new Error(x.au); raw.current[x.k] = await r.arrayBuffer(); }));
            setSets(list); setSi(0); setQi(0); setPick([null, null, null]); setOk(0); setPh('wait');
        } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !first.current) { first.current = true; void load(); } }, [act, load]);

    /** 稲妻を1本落とす。x は画面の割合 */
    const strike = useCallback((x = .3 + Math.random() * .4, big = 1) => {
        const W = window.innerWidth, H = window.innerHeight, pts: [number, number][] = [[W * x, -10]]; let px = W * x, y = -10; const end = H * (.34 + Math.random() * .14);
        while (y < end) { y += 14 + Math.random() * 26; px += (Math.random() - .5) * 62; pts.push([px, y]); }
        const now = performance.now(), v = w.current; v.bolts.push({ p: pts, t: now, w: 3.4 * big });
        for (let k = 0; k < 3; k++) { const i = 2 + Math.floor(Math.random() * (pts.length - 4)), b: [number, number][] = [pts[i]]; let bx = pts[i][0], by = pts[i][1]; const dir = Math.random() < .5 ? -1 : 1; for (let j = 0; j < 6; j++) { bx += dir * (8 + Math.random() * 26); by += 8 + Math.random() * 20; b.push([bx, by]); } v.bolts.push({ p: b, t: now, w: 1.5 * big }); }
        v.light = 1.25; v.white = calm() ? .12 : .5 * big;
    }, []);

    // ── 声 ──
    const engine = () => { if (!ac.current) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac.current = new C(); const a = ac.current.createAnalyser(); a.fftSize = 1024; a.smoothingTimeConstant = .7; a.connect(ac.current.destination); an.current = a; } void ac.current.resume(); return ac.current; };
    const stop = () => { turn.current++; const p = playing.current; playing.current = null; setTalking(false); if (p) try { p.stop(); } catch { /* 終わっている */ } };
    const play = async (x: RaiSet, wait = 0) => {
        stop(); const me = turn.current; setTalking(true);
        try { const c = engine(), b = await c.decodeAudioData(raw.current[x.k].slice(0)); if (turn.current !== me) return; const src = c.createBufferSource(); src.buffer = b; src.connect(an.current!); playing.current = src; src.onended = () => { if (playing.current === src) { playing.current = null; setTalking(false); } }; src.start(c.currentTime + wait, Math.max(0, (starts.current[x.k] ?? 0) - .1)); } catch { setTalking(false); setErr(true); }
    };

    // ── 光 → 声 → 答え ──
    const flash = (i: number) => { setQi(i); strike(.22 + i * .28); snd('zap', 0, { vol: .55 }); };
    const begin = () => { if (!s) return; again.current = 0; rep.current = [0, 0, 0]; engine(); setPick([null, null, null]); setFull(false); setPh('light'); flash(0); };
    const nextLight = useCallback(() => {
        if (!s) return;
        if (qi < 2) { flash(qi + 1); return; }
        setQi(0); setPh('hear'); snd('thunder-hit', 0, { vol: .7, rate: .75 }); snd('rumble', .15, { vol: .8, rate: .7 }); void play(s, 1.1);
    }, [s, qi]);   // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { if (ph !== 'light' || st !== 'trial') return; const t = window.setTimeout(nextLight, READ); return () => window.clearTimeout(t); }, [ph, qi, st, nextLight]);
    const choose = (i: number) => { if (ph !== 'hear' || !q || i >= q.c.length) return; rep.current[qi] = again.current; const p = pick.map((v, k) => k === qi ? i : v); setPick(p); snd('tick', 0, { vol: .7 }); const n = [1, 2].map(d => (qi + d) % 3).find(k => p[k] === null); if (n !== undefined) window.setTimeout(() => setQi(v => v === qi ? n : v), 260); };
    const show = (i: number) => {
        setQi(i); setFull(false); if (!s) return;
        if (pick[i] === s.qs[i].a) { const n = Math.min(need, ok + 1); if (n > ok) { w.current.fall.push(n - 1); setOk(n); } strike(.5, 1.2); snd('thunder-hit', .05, { vol: .85 }); snd('shatter', .18, { vol: .8 }); if (n > ok) snd('stomp', .5, { vol: .5 }); } else snd('weak', 0, { vol: .6 });
    };
    const decide = () => {
        if (pick.some(v => v === null)) return; stop(); setPh('rev'); show(0);
        // 別の入口: 3つの問いの当たり外れを、入口の側へ返す。鍵は「束の鍵#問いの番号」。聞き直しは、その問いを選んだ時までの回数
        const cb = solo?.onAnswer; if (cb && s) s.qs.slice(0, 3).forEach((x, i) => { const k = `${s.k}#${i}`, fresh = !asked.current.has(k); asked.current.add(k); cb({ k, ok: pick[i] === x.a, first: fresh, replay: rep.current[i] }); });
    };
    const go = () => {
        if (qi < 2) { show(qi + 1); return; }
        const last = si + 1 >= SETS;
        if (ok >= need || last) onUsed(sets.slice(0, si + 1).map(x => x.k));
        if (ok >= need) { setSt('trap'); return; }
        if (last) { snd('vanish'); setSt('lost'); return; }
        setSi(si + 1); setQi(0); setPick([null, null, null]); setPh('wait');
    };
    const pass = () => { stop(); for (let i = ok; i < NEED; i++) w.current.fall.push(i); setOk(NEED); setSt('trap'); };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 0); return () => window.clearTimeout(t); }, [auto, st]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (st !== 'trial' || e.repeat || !s) return;
        const i = Math.max('abcd'.indexOf(e.key.toLowerCase()), '1234'.indexOf(e.key));
        if (i >= 0 && e.key.length === 1) choose(i); else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) { if (ph === 'wait') begin(); else if (ph === 'light') nextLight(); else if (ph === 'hear') decide(); else go(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    // ── 吠える: 光る → 音が来ない → 網が閉じる時には もういない ──
    useEffect(() => {
        if (st !== 'roar') return;
        const T: number[] = [], at = (ms: number, f: () => void) => T.push(window.setTimeout(f, ms)), v = w.current;
        setCry(0);
        at(900, () => { setCry(1); strike(.5, 1.5); v.hold = true; });
        at(2900, () => setCry(2)); at(4500, () => setCry(3)); at(5400, () => setCry(4)); at(6300, () => setCry(5));
        at(7500, () => {
            setCry(6); try { navigator.vibrate?.([120, 40, 400, 60, 300]); } catch { /* 震えない端末 */ }
            for (const [n, t, r] of [['thunder-hit', 0, .7], ['super', .03, .7], ['crit', .1, .6], ['rumble', .1, .7], ['thunder-hit', .7, .6], ['rumble', .9, .6], ['thunder-cast', 1.4, .7], ['rumble', 1.8, .5]] as const) snd(n, t, { vol: 1, rate: r });
            strike(.5, 2); strike(.2, 1.4); for (let k = 0; k < 11; k++) v.rings.push(performance.now() + k * 190);
        });
        at(8250, () => { strike(.78, 1.5); strike(.35, 1.2); }); at(9000, () => { strike(.5, 1.8); strike(.12, 1.2); });
        at(9900, () => { setCry(7); v.hold = false; v.light = 0; v.net = performance.now(); snd('whoosh-l', 0, { vol: .9 }); });
        at(12100, () => setCry(8)); at(14300, () => { setSt('name'); strike(.5, 1.6); v.hold = true; snd('stomp', .1, { vol: 1 }); snd('thunder-hit', .05, { vol: .8 }); });
        return () => { T.forEach(t => window.clearTimeout(t)); };
    }, [st, strike]);

    // ── 描く: 塵・鎖・稲妻・網 ──
    useEffect(() => {
        const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return;
        let raf = 0, W = 0, H = 0, d = 1, last = performance.now(), lv = 0; const wave = new Uint8Array(512), dead = new Set<number>();
        const P = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, f: Math.random() * 6.28 }));
        const fit = () => { d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; }; fit(); window.addEventListener('resize', fit);
        const link = (x: number, y: number, a: number, z: number, odd: boolean, l: number) => {
            g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
            const path = () => { g.beginPath(); if (odd) { g.moveTo(-z * .5, 0); g.lineTo(z * .5, 0); } else g.ellipse(0, 0, z * .66, z * .36, 0, 0, 6.3); };
            path(); g.strokeStyle = '#0B0806'; g.lineWidth = z * .34; g.stroke(); path(); g.strokeStyle = `rgb(${62 + l * 120},${52 + l * 100},${42 + l * 62})`; g.lineWidth = z * .23; g.stroke();
            g.translate(0, -z * .05); path(); g.strokeStyle = `rgba(255,232,180,${.16 + l * .6})`; g.lineWidth = z * .06; g.stroke(); g.restore();
        };
        const tick = (t: number) => {
            raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t; const o = w.current;
            g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
            let v = 0; if (an.current && playing.current) { an.current.getByteTimeDomainData(wave); for (let i = 0; i < 512; i++) v += Math.abs(wave[i] - 128); v = Math.min(1, v / 512 / 22); } lv += (v - lv) * Math.min(1, dt * 14);
            o.light = o.hold ? Math.max(o.light - dt * .6, .92) : Math.max(0, o.light - dt * (o.st === 'trial' ? .55 : .8)); o.white = Math.max(0, o.white - dt * 1.5);
            const l = Math.min(1, o.light); if (glow.current) glow.current.style.opacity = String(Math.min(1, l + lv * .16)); if (veins.current) veins.current.style.opacity = String(Math.min(1, .16 + o.ok * .15 + lv * .8 + l * .3));
            for (const q of P) { q.y -= dt * .012 * q.z; q.x += Math.sin(t / 2100 + q.f) * dt * .006; if (q.y < -.02) { q.y = 1.02; q.x = Math.random(); } g.globalAlpha = (.1 + q.z * .3) * (.6 + .4 * Math.sin(t / 700 + q.f)) + l * .25; g.fillStyle = '#FFE0A0'; g.beginPath(); g.arc(q.x * W, q.y * H, q.z * 1.5, 0, 6.3); g.fill(); } g.globalAlpha = 1;
            const r = beast.current?.getBoundingClientRect();
            if (o.st === 'trial' && !o.ok && !o.fall.length) dead.clear();
            if (r && (o.st === 'trial' || o.st === 'lost')) CHAIN.forEach(([a, b, sag], i) => {
                const z = Math.max(20, r.width / 15), x0 = -z, x1 = W + z, n = Math.ceil((x1 - x0) / (z * .92)), falls = o.fall.includes(i);
                if (dead.has(i) || i >= o.need) return;   // 別の入口で 鎖を減らした時は、その数だけ描く(いつもは 4本ぜんぶ)
                const at = (k: number) => { const u = k / n, m = .5 + Math.tanh((x0 + (x1 - x0) * u - r.left) / r.width - .5) * 1.08; return [x0 + (x1 - x0) * u, r.top + r.height * (a + (b - a) * m + sag * (1 - (2 * m - 1) ** 2)) + (lv * 3 + (l > .8 ? 1.5 : 0)) * Math.sin(k * 1.7 + t / 24)]; };
                for (let k = 0; k < n; k++) { const [x, y] = at(k), [nx, ny] = at(k + 1), an2 = Math.atan2(ny - y, nx - x); if (falls) o.bits.push({ x, y, vx: (x - W / 2) * (.5 + Math.random()) + (Math.random() - .5) * 160, vy: -120 - Math.random() * 300, a: an2, va: (Math.random() - .5) * 12, s: z, odd: k % 2 === 1, t: 0 }); else link(x, y, an2, z, k % 2 === 1, l); }
                if (falls) dead.add(i);
            });
            if (o.st === 'trial') o.fall = []; 
            for (let i = o.bits.length - 1; i >= 0; i--) { const q = o.bits[i]; q.t += dt; if (q.t > 2.4 || q.y > H + 60) { o.bits.splice(i, 1); continue; } q.vy += 980 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; link(q.x, q.y, q.a, q.s, q.odd, l); }
            g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
            for (let i = o.bolts.length - 1; i >= 0; i--) { const b = o.bolts[i], a = 1 - (t - b.t) / 520; if (a <= 0) { o.bolts.splice(i, 1); continue; } g.beginPath(); b.p.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.globalAlpha = a; g.shadowColor = '#FFC94D'; g.shadowBlur = 26; g.strokeStyle = 'rgba(255,205,100,.75)'; g.lineWidth = b.w * 2.6 * a; g.stroke(); g.shadowBlur = 0; g.strokeStyle = '#FFFDF2'; g.lineWidth = b.w * a; g.stroke(); }
            // 声は、虎の足もとから 雷の輪になって広がる
            if (lv > .03 && r) { g.globalAlpha = Math.min(.8, lv); g.strokeStyle = GOLD; g.lineWidth = 1.6; const cy = r.top + r.height * .93; g.beginPath(); for (let i = 0; i <= 160; i++) { const u = i / 160, e = (wave[(i * 3) % 512] - 128) / 128 * Math.sin(u * 3.14) * 60; g.lineTo(u * W, cy + e); } g.stroke(); }
            g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
            // 吠え声の輪: 口から広がる
            if (r) for (let i = o.rings.length - 1; i >= 0; i--) { const a = (t - o.rings[i]) / 1000; if (a < 0) continue; if (a > 1.1) { o.rings.splice(i, 1); continue; } g.globalAlpha = (1 - a / 1.1) * .8; g.strokeStyle = i % 2 ? '#FFFBEA' : '#FFCB5C'; g.lineWidth = 11 * (1 - a / 1.1) + .6; g.beginPath(); g.arc(r.left + r.width * .85, r.top + r.height * .3, 12 + a * Math.max(W, H) * 1.1, 0, 6.3); g.stroke(); } g.globalAlpha = 1;
            if (o.net) { const e = Math.min(1, (t - o.net) / 620), R = Math.max(W, H) * (1 - e * e) * .75 + Math.min(W, H) * .2, sw = 1 + Math.sin(Math.min(1, (t - o.net) / 1500) * 9) * .03; g.save(); g.translate(W / 2, H * .4); g.scale(sw, 1 / sw); g.globalAlpha = Math.min(1, e * 2) * Math.max(0, Math.min(1, (4200 - (t - o.net)) / 700)); g.strokeStyle = '#FF6B7C'; g.shadowColor = '#FF2D48'; g.shadowBlur = 12; g.lineWidth = 1.6; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); } for (let m = 1; m <= 5; m++) { g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * 6.283, q = R * m / 5, h = a - 6.283 / 28; if (!k) g.moveTo(q, 0); else g.quadraticCurveTo(Math.cos(h) * q * .84, Math.sin(h) * q * .84, Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } g.restore(); }
            if (o.cut) { const e = (t - o.cut) / 900; if (e < 1) { g.globalAlpha = 1 - e; g.strokeStyle = '#D8F6FF'; g.shadowColor = '#5AC8FF'; g.shadowBlur = 30; g.lineWidth = 7 * (1 - e); g.beginPath(); g.moveTo(-20, H * .34); g.lineTo(-20 + (W + 40) * Math.min(1, e * 6), H * .34 - H * .26 * Math.min(1, e * 6)); g.stroke(); g.shadowBlur = 0; } }
            g.globalAlpha = 1; if (sky.current) sky.current.style.opacity = String(Math.min(1, o.white));
        };
        raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
    }, []);

    const line = useCallback((l: L) => {
        if (l.fx === 'quake') { snd('rumble', 0, { vol: .8, rate: .6 }); }
        if (l.fx === 'flash') strike(.2 + Math.random() * .6);
        if (l.fx === 'ring') snd('chime', .4, { vol: .8 });
        if (l.fx === 'cut') { w.current.cut = performance.now() + 500; snd('whoosh-l', .45, { vol: .9, rate: 1.3 }); }
    }, [strike]);
    useEffect(() => { if (st === 'title') { strike(.5, 1.3); snd('rumble', .9, { vol: .7, rate: .6 }); } if (st === 'back') { w.current.hold = false; w.current.net = 0; } }, [st, strike]);
    const toDown = useCallback(() => { onSeen(); setSt('down'); }, [onSeen]);
    const showBeast = ['trial', 'lost', 'roar', 'name'].includes(st), gone = st === 'roar' && cry >= 7, ev = ph === 'rev' && s && q ? proof(s.tr, q.n) : null;
    const box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
    const cryT = ['', '光った。', '音は、来ない。', '「……一」', '「二」', '「三」', '', '網が、閉じた。', 'そこにはもう、だれもいない。'][cry];

    return (
        <div className="ko-root" data-rai={st} data-ph={ph} style={{ position: 'fixed', inset: 0, zIndex: 92, background: 'radial-gradient(ellipse at 50% 38%, #17120C, #070605 70%)', color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            {st === 'name' && <div style={{ ...box, animation: 'ko-in .9s both' }}><img src={CASTLE} alt="" style={{ ...box, objectFit: 'cover', objectPosition: '50% 30%', filter: 'saturate(.85)' }} /><Night /><div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(5,5,14,0) 46%, rgba(5,5,14,.9))' }} /></div>}
            {st === 'night' && lit && <Lines list={NIGHT} onLine={line} onEnd={() => setSt('title')} />}
            {st === 'down' && <Lines list={DOWN} onLine={line} onEnd={() => setSt('trial')} />}
            {st === 'trap' && <Lines list={TRAP} onLine={line} onEnd={() => setSt('roar')} />}
            {st === 'back' && <Lines list={BACK} onLine={line} onEnd={() => onWin(ok)} />}
            {!auto && !solo?.noSkip && (st === 'trial' || st === 'lost') && <Skip on={pass} />}
            {st === 'after' && <Lines list={AFTER} onLine={line} onEnd={() => { snd('stomp', 0, { vol: .8 }); setSt('end'); }} />}

            {showBeast && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: st === 'trial' || st === 'lost' ? 'max(14px, env(safe-area-inset-top))' : st === 'roar' ? '17vh' : '10vh', display: 'flex', justifyContent: 'center', transition: 'top 1.2s', animation: st === 'roar' && cry === 6 ? 'ko-shake .4s linear 6' : undefined, pointerEvents: 'none' }}>
                    <div key={st === 'name' ? 'n' : 't'} ref={beast} data-rai-ok={ok} style={{ position: 'relative', width: st === 'trial' ? 'min(92vw, 44vh)' : 'min(96vw, 52vh)', aspectRatio: '918 / 985', opacity: gone ? 0 : st === 'lost' ? .25 : 1, scale: st === 'roar' && cry === 6 ? '1.3' : '1', transformOrigin: '70% 45%', transition: 'opacity .12s, scale .22s cubic-bezier(.1,1.4,.3,1)', animation: st === 'name' ? 'ra-land .6s cubic-bezier(.2,1,.3,1) both' : 'ko-breath 5s ease-in-out infinite' }}>
                        <img src={TIGER} alt="" style={{ ...box, filter: `brightness(${(.13 + ok * .05).toFixed(2)}) saturate(.6) drop-shadow(0 0 5px rgba(255,205,110,.55))`, transition: 'filter 1s' }} />
                        <img ref={glow} src={TIGER} alt="" style={{ ...box, opacity: 0, filter: `brightness(1.2) drop-shadow(0 0 ${st === 'roar' || st === 'name' ? 34 : 14}px rgba(255,205,100,.75))` }} />
                        <img ref={veins} src={TIGER} alt="" style={{ ...box, opacity: .16, mixBlendMode: 'screen', filter: 'brightness(.62) contrast(3.4) saturate(1.5)' }} />
                    </div>
                </div>
            )}
            <div ref={sky} aria-hidden style={{ ...box, opacity: 0, mixBlendMode: 'screen', background: 'radial-gradient(ellipse at 50% 24%, #FFFDF2, #FFD983 34%, #A8701C 72%, #3A2408)', pointerEvents: 'none' }} />
            <canvas ref={cv} aria-hidden style={{ ...box, pointerEvents: 'none' }} />

            {st === 'title' && (
                <button data-rai-title onClick={toDown} style={{ ...box, border: 0, background: 'none', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                    <span style={{ fontSize: 13, letterSpacing: 8, color: GOLD, animation: 'ko-in 1.2s .9s both' }}>{solo?.part ?? '声の国'}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(48px, 14vw, 100px)', lineHeight: 1.1, paddingLeft: '.2em', letterSpacing: '.2em', whiteSpace: 'nowrap', textShadow: '0 0 40px rgba(255,205,100,.8)', animation: 'ko-name .5s .1s both' }}>千年の雷</span>
                    <span style={{ marginTop: 30, fontSize: 11, color: GOLD, animation: 'ko-in 1s 1.6s both' }}>▼</span>
                </button>
            )}

            {st === 'trial' && (
                <div data-rai-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: ph === 'rev' ? '78%' : '70%', overflowY: 'auto', padding: '26px 18px calc(env(safe-area-inset-bottom) + 16px)', background: 'linear-gradient(180deg, rgba(7,6,5,0), rgba(7,6,5,.88) 11%, #070605 46%)' }}>
                    <div style={{ maxWidth: 480, margin: '0 auto' }}>
                        {!s && !err && <p style={{ textAlign: 'center', fontSize: 14, color: DIM, margin: '40px 0' }}>闇に、目を慣らしている</p>}
                        {err && <div style={{ textAlign: 'center', margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>声が、うまく届かなかった。</p><button className="ra-go" onClick={() => void load()}>もう一度</button></div>}
                        {s && !err && ph === 'wait' && (
                            <div style={{ textAlign: 'center', animation: 'ko-up .6s both' }}>
                                <p data-rai-tell style={{ fontFamily: serif, fontSize: 19, fontWeight: 900, lineHeight: 1.7, margin: '0 0 4px' }}>{si === 0 ? (need === NEED ? '鎖は、あと4本。' : `鎖は、あと${need}本。`) : ok ? TELL[ok] : '虎は、まだ動かない。'}</p>
                                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: DIM, margin: '0 0 18px', textWrap: 'balance', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'] }}>{si === 0 ? '光っている間に、問いを3つ読む。声は、そのあと来る。' : `鎖は あと${need - ok}本。${si + 1 === SETS ? '雷は、これが最後。' : ''}`}</p>
                                <button data-rai-begin className="ra-go" onClick={begin}>光を待つ</button>
                            </div>
                        )}
                        {s && q && !err && ph === 'light' && (<>
                            <div key={`${si}-${qi}`} data-rai-light={qi} style={{ animation: `ra-fade ${READ}ms linear both` }}>
                                <p style={{ margin: '0 0 10px', fontSize: 18, lineHeight: 1.4, fontWeight: 800, color: '#fff', textShadow: '0 0 16px rgba(255,214,120,.9)' }}>{q.q}</p>
                                {q.c.map((c, i) => <div key={i} style={{ display: 'flex', gap: 12, padding: '6px 0', fontSize: 15, lineHeight: 1.35, fontWeight: 600, color: GOLD }}><b style={{ fontFamily: num, width: 15, flex: 'none' }}>{'ABCD'[i]}</b>{c}</div>)}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14 }}>
                                <div style={{ flex: 1, height: 3, borderRadius: 3, background: 'rgba(255,226,160,.16)', overflow: 'hidden' }}><div key={qi} style={{ height: '100%', background: GOLD, transformOrigin: '0 50%', animation: `ra-bar ${READ}ms linear both` }} /></div>
                                <button data-rai-read className="ra-go" onClick={nextLight}>{qi < 2 ? 'つぎの光' : '声を待つ'}</button>
                            </div>
                        </>)}
                        {s && q && !err && ph === 'hear' && (<>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>{[0, 1, 2].map(i => <button key={i} className="ra-tab" data-rai-tab={i} data-on={i === qi ? 1 : 0} data-done={pick[i] !== null ? 1 : 0} aria-label={`問い${i + 1}`} onClick={() => setQi(i)}>{i + 1}</button>)}<button data-rai-again className="ra-sub" disabled={talking} onClick={() => { again.current++; void play(s); }} style={{ marginLeft: 'auto', paddingRight: 0, opacity: talking ? .5 : 1 }}>{talking ? '声が、届いている' : 'もう一度 聞く'}</button></div>
                            <p style={{ margin: '0 0 9px', fontSize: 16.5, lineHeight: 1.4, fontWeight: 800 }}>{q.q}</p>
                            <div style={{ display: 'grid', gap: 7 }}>{q.c.map((c, i) => <button key={i} className="ra-c" data-rai-c={i} data-on={pick[qi] === i ? 1 : 0} onClick={() => choose(i)}><b style={{ fontFamily: num, color: GOLD, width: 14, flex: 'none' }}>{'ABCD'[i]}</b>{c}</button>)}</div>
                            <div style={{ textAlign: 'center', marginTop: 12 }}><button data-rai-decide className="ra-go" disabled={pick.some(v => v === null)} onClick={decide}>これで決める</button></div>
                        </>)}
                        {s && q && !err && ph === 'rev' && (
                            <div key={qi} data-rai-res={hit ? 'ok' : 'ng'} style={{ animation: 'ko-up .4s both' }}>
                                <p style={{ textAlign: 'center', fontFamily: serif, fontSize: 22, fontWeight: 900, margin: '0 0 10px', color: hit ? GOLD : DIM, textShadow: hit ? '0 0 18px rgba(255,205,100,.8)' : undefined }}>{hit ? '鎖が、切れた。' : '鎖は、びくともしない。'}</p>
                                <p style={{ margin: '0 0 6px', fontSize: 15.5, lineHeight: 1.45, fontWeight: 800 }}>{q.q}</p>
                                {!hit && pick[qi] !== null && <p style={{ margin: '0 0 3px', fontSize: 14, color: '#FF9C94', textDecoration: 'line-through' }}>{q.c[pick[qi]!]}</p>}
                                <p style={{ margin: '0 0 10px', fontSize: 15.5, fontWeight: 800, color: GOLD }}>{q.c[q.a]}</p>
                                {ev && !full && <p data-rai-proof style={{ margin: '0 0 10px', padding: '9px 12px', borderRadius: 11, background: 'rgba(255,226,160,.09)', fontSize: 14, lineHeight: 1.55, color: '#E9DEC6' }}>{ev[0]}<b style={{ color: '#fff', background: 'rgba(255,196,70,.32)', borderRadius: 4, padding: '1px 3px' }}>{ev[1]}</b>{ev[2]}</p>}
                                {full && <div style={{ margin: '0 0 10px', padding: '9px 12px', borderRadius: 11, background: 'rgba(255,226,160,.09)', fontSize: 14, lineHeight: 1.6 }}>{s.tr.split('\n').map((r, i) => <p key={i} style={{ margin: '0 0 6px' }}>{r}</p>)}</div>}
                                <p style={{ margin: '0 0 4px', fontSize: 12.5, lineHeight: 1.7, color: '#CFC5B0' }}>{q.n}</p>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}><button className="ra-sub" style={{ paddingLeft: 0 }} onClick={() => setFull(!full)}>{full ? 'たたむ' : s.kind === 'conversation' ? '会話を全部読む' : '話を全部読む'}</button><button data-rai-next className="ra-go" onClick={go}>{qi < 2 ? 'つぎの答え' : ok >= need ? '鎖が、ぜんぶ落ちた' : si + 1 >= SETS ? 'つづける' : 'つぎの雷へ'}</button></div>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {!auto && !solo?.noLeave && st === 'trial' && ph === 'wait' && <button data-rai-leave className="ra-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))' }}>← いったん離れる</button>}

            {st === 'lost' && (
                <div style={{ position: 'absolute', left: 24, right: 24, bottom: '14%', textAlign: 'center', animation: 'ko-up .8s .5s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 22, fontWeight: 900, lineHeight: 1.8, margin: '0 0 8px' }}>光が、消えた。</p>
                    <p style={{ fontSize: 14.5, lineHeight: 1.8, color: DIM, margin: '0 0 22px' }}>「千年 待ったんだ。もう一晩くらい、待てる」</p>
                    <button data-rai-retry className="ra-go" onClick={() => { setSt('trial'); setSets([]); setOk(0); void load(); }}>新しい雷で、もう一度</button>
                    {!solo?.noLeave && <><br /><button className="ra-sub" onClick={onLeave} style={{ marginTop: 8 }}>いったん離れる</button></>}
                </div>
            )}
            {st === 'roar' && cryT && <p key={cry} data-rai-cry={cry} style={{ position: 'absolute', left: 24, right: 24, bottom: gone ? '24%' : '13%', margin: 0, textAlign: 'center', fontFamily: serif, fontSize: 'clamp(23px, 6.2vw, 36px)', fontWeight: 900, textShadow: '0 2px 14px #000', animation: 'ko-up .5s both' }}>{cryT}</p>}

            {st === 'name' && (
                <button data-rai-name onClick={() => setSt('back')} style={{ ...box, border: 0, background: 'none', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '10vh', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 13.5, letterSpacing: 1.5, color: GOLD, textShadow: '0 1px 6px #000', animation: 'ko-up .8s .5s both' }}>声がでかすぎて、千年つながれていた雷</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(54px, 17vw, 116px)', lineHeight: 1.25, letterSpacing: '.06em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(255,200,90,.95), 0 4px 0 #1A1004', animation: 'ko-name .6s cubic-bezier(.2,1,.3,1) both' }}>ライゴク</span>
                    <span style={{ marginTop: 14, fontSize: 11, color: GOLD, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {st === 'end' && (
                <div data-rai-end style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 9vh', textAlign: 'center' }}>
                    <img src={RAY} alt="" style={{ position: 'absolute', left: '50%', top: '16vh', width: 'min(96vw, 62vh)', marginLeft: 'calc(min(96vw, 62vh) / -2)', filter: 'brightness(.12) contrast(1.5) drop-shadow(0 0 9px rgba(140,225,255,.95))', animation: 'ra-ray .35s .3s cubic-bezier(.1,.8,.2,1) both' }} />
                    <p style={{ position: 'relative', fontFamily: serif, fontSize: 'clamp(20px, 5.4vw, 30px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both' }}><span style={{ display: 'inline-block' }}>音より速いものが、</span><span style={{ display: 'inline-block' }}>空を切った。</span></p>
                    <p style={{ position: 'relative', fontSize: 14, letterSpacing: 6, color: GOLD, margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    {onNext && <button data-rai-chase className="ra-go" onClick={onNext} style={{ position: 'relative', marginBottom: 8, animation: 'ko-in 1s 2.6s both' }}>白い線を、追いかける</button>}
                    {!(solo?.noStay && onNext) && <button data-rai-close className={onNext ? 'ra-sub' : 'ra-go'} onClick={onAfter} style={{ position: 'relative', animation: 'ko-in 1s 2.6s both' }}>ライゴクと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}
