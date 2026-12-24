'use client';
/**
 * 第2部「声の国」3つめの話「音より速い子」(オトヌキ)
 *
 * 音より速いので、だれの声も届いたことがない子。遊びは「速い声に追いつく」:
 *   1文が飛んでくる → 聞こえた語を順につかむ → 追いつくたびに 声が速くなる(1.0 → 1.6倍)。
 *   つかんだあとに 同じ文を もとの速さで聞く。さっきまで速かった文が、ゆっくりに聞こえる。
 * 山場は、並んで名前を呼ぶところ。初めて止まった子に、置いてきた音が ぜんぶ追いつく。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Lines, Skip, type L } from './Koe';
import type { Solo } from './solo';

export type OtoQ = { k: string; au: string; at: [number, number]; t: string; ja: string; w: string[] };
const RAY = '/monster/m154.webp', HORN = '/duel/koe/s07.webp', CASTLE = '/quest/bg900.webp';
const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';
const CY = '#A9F0FF', PALE = '#F4FBFF', DIM = '#B7C4E6';
const NEED = 4, SPEED = [1, 1.15, 1.3, 1.4, 1.5, 1.6], MISS = 3;

const NIGHT: L[] = [
    { k: 'narr', t: '夜明け。空に、白い線が 1本 引かれた。', bg: 'dawn', fx: 'cut' },
    { k: 'kai', t: 'いま、なにか通ったか？', bg: 'dawn' },
    { k: 'narr', t: '……おくれて、城の窓が ぜんぶ割れた。', bg: 'dawn', fx: 'smash' },
    { k: 'kol', t: '音より速いんだ。聞こえたときには、もういない。', bg: 'dawn' },
    { k: 'isa', t: '灯台の古い記録にあるぞ。名は、オトヌキ。呼んだ者はいるが、届いた者はいない。', bg: 'dawn' },
    { k: 'kai', t: '名前より先に、行っちまうのか。', bg: 'dawn' },
    { k: 'kol', t: '……じゃあ あの子、だれの声も 聞いたことがないんだ。', bg: 'dawn' },
];
const UP: L[] = [
    { k: 'kol', t: 'ライゴクの光で、道を照らす。ナカヌガの声を、まっすぐ飛ばす。', bg: 'sky' },
    { k: 'isa', t: '速い声は、単語で追うな。かたまりで つかめ。', bg: 'sky' },
    { k: 'isa', t: '追いつけたら、名前を呼んでやれ。', bg: 'sky' },
];
const BACK: L[] = [
    { k: 'narr', t: '鳥の声。波の音。だれかの、おはよう。', bg: 'dawn' },
    { k: 'kol', t: 'ぜんぶ、あの子が はじめて聞く音だ。', bg: 'dawn' },
    { k: 'kai', t: 'おーい！　オトヌキー！', bg: 'dawn' },
    { k: 'narr', t: 'こんどは、すぐに振り返った。', bg: 'dawn' },
];
const AFTER: L[] = [
    { k: 'shi', t: '……あの子の名を、だれが教えたのです。', bg: 'dark' },
    { k: 'moz', t: '灯台の、古い記録だそうで。', bg: 'dark' },
    { k: 'moz', t: '書いたのは、あなただ。', bg: 'dark' },
    { k: 'narr', t: '女王は、答えなかった。', bg: 'dark', art: '/duel/koe/c02.webp' },
    { k: 'moz', t: 'あなたが捨てた声なら、まだ残ってますよ。あの音屋が、持ってる。', bg: 'dark' },
    { k: 'narr', t: '暗い部屋で、針が落ちた。', bg: 'dark', fx: 'needle' },
];
const TELL = ['', '尾が、見えた。', '翼が、見えた。', 'もう少しで、並ぶ。', ''];

const CSS = `
@keyframes ot-bob{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(5px,-11px) rotate(-1.6deg)}}
@keyframes ot-no{0%,100%{transform:none}25%{transform:translateX(-7px)}60%{transform:translateX(6px)}}
@keyframes ot-pass{0%{opacity:0;transform:translate(-130vw,46vh) scale(.6)}20%{opacity:1}100%{opacity:1;transform:translate(130vw,-46vh) scale(1.5)}}
@keyframes ot-call{0%{opacity:0;transform:translateY(40vh) scale(2.2)}30%{opacity:1}100%{opacity:0;transform:translateY(-14vh) scale(.3)}}
@keyframes ot-in{from{opacity:0;transform:translateY(60px) scale(.5)}to{opacity:1;transform:none}}
.ot-w{min-height:46px;padding:0 15px;border-radius:13px;border:1.5px solid rgba(169,240,255,.5);background:rgba(24,38,92,.86);color:${PALE};font-weight:700;font-size:17px;font-family:inherit;cursor:pointer;transition:opacity .15s,transform .1s}
.ot-w:active{transform:scale(.95)}
.ot-w[data-used="1"]{opacity:.12;pointer-events:none}
.ot-w[data-no="1"]{border-color:#FF9CA8;background:rgba(110,30,56,.9);animation:ot-no .32s}
.ot-w:focus-visible,.ot-go:focus-visible{outline:3px solid ${CY};outline-offset:2px}
.ot-go{min-height:52px;padding:0 28px;border-radius:99px;border:0;background:linear-gradient(180deg,#F2FDFF,#7FD9F5);color:#0A2342;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer;box-shadow:0 0 26px rgba(120,220,255,.45)}
.ot-sub{min-height:44px;padding:0 16px;border:0;background:none;color:${CY};font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer}
/* 低い画面(X の中のブラウザなど、高さ 600px より下)では 板を上まで伸ばす。% の上限のままだと「次へ」や選択肢が 板の下に隠れて、送らないと押せない */
@media (max-height:600px){[data-oto-panel]{max-height:97%!important}}
`;
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** 切り出した声を そのまま鳴らせる形(wav)にする。速さを変えても声の高さは変わらない(audio の preservesPitch) */
const wav = (b: AudioBuffer, from: number, to: number) => {
    const r = b.sampleRate, d = b.getChannelData(0).subarray(Math.max(0, Math.floor(from * r)), Math.min(b.length, Math.floor(to * r))), v = new DataView(new ArrayBuffer(44 + d.length * 2)), s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return URL.createObjectURL(new Blob([v], { type: 'audio/wav' }));
};

export default function Oto({ auto, act, skipNight, draw, onSeen, onUsed, onWin, onLeave, onAfter, onNext, setQuiet, solo }: {
    auto?: boolean; act: 'open' | 'after'; skipNight?: boolean;
    /** 文6つ(短い順)と、まぎれこむ語 */ draw: () => Promise<{ list: OtoQ[]; noise: string[] }>;
    onSeen: () => void; onUsed: (ks: string[]) => void; onWin: (ok: number) => void; onLeave: () => void; onAfter: () => void; /** このまま次の話(チクオンジ)へ */ onNext?: () => void; setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から開く時だけ渡す。渡さなければ いままでと同じ動き */ solo?: Solo;
}) {
    const [st, setSt] = useState<'night' | 'title' | 'up' | 'trial' | 'lost' | 'call' | 'name' | 'back' | 'after' | 'end'>(act === 'after' ? 'after' : skipNight ? 'trial' : 'night');
    const [ph, setPh] = useState<'wait' | 'run' | 'got' | 'miss'>('wait');
    const [qs, setQs] = useState<OtoQ[]>([]), [noise, setNoise] = useState<string[]>([]), [qi, setQi] = useState(0), [got, setGot] = useState<number[]>([]), [ng, setNg] = useState(0), [bad, setBad] = useState<number | null>(null), [ok, setOk] = useState(0), [err, setErr] = useState(false), [talk, setTalk] = useState(false), [step, setStep] = useState(0), [lit, setLit] = useState(false);
    const q = qs[qi], sp = SPEED[qi] ?? 1, lost = qi + (ph === 'got' || ph === 'miss' ? 1 : 0) - ok;
    const tiles = useMemo(() => { if (!q) return []; const has = new Set(q.w.map(x => x.toLowerCase())); return mix([...q.w, ...noise.filter(x => !has.has(x.toLowerCase())).slice(qi, qi + (qi < 2 ? 1 : 2))]); }, [q, noise, qi]);
    const cv = useRef<HTMLCanvasElement | null>(null), ray = useRef<HTMLDivElement | null>(null), au = useRef<HTMLAudioElement | null>(null), ac = useRef<AudioContext | null>(null), an = useRef<AnalyserNode | null>(null), urls = useRef<Record<string, string>>({}), caught = useRef<OtoQ[]>([]), extra = useRef<HTMLAudioElement[]>([]);
    const w = useRef({ st, ok, sp, rush: 0, rings: [] as { t: number; c: string }[] }); w.current.st = st; w.current.ok = ok; w.current.sp = sp;
    // 別の入口(solo)だけ: 負けが続いた人には、1文で まちがえられる数を1つずつ増やす(3 → 4 → 5)。渡さなければ 3 のまま
    const miss = MISS + Math.max(0, Math.min(2, Math.floor(solo?.ease || 0)));
    // 別の入口へ 当たり外れを知らせる。again = その文を つかむ前に聞き直した回数 / told = もう知らせた文(負けたあとに同じ文が出たら first を false にする)
    const again = useRef(0), told = useRef(new Set<string>());
    const report = (k: string, hit: boolean) => { const tell = solo?.onAnswer; if (!tell) return; const one = !told.current.has(k); told.current.add(k); tell({ k, ok: hit, first: one, replay: again.current }); };

    useEffect(() => {
        let on = true; const im = (x: string) => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = x; });
        void Promise.race([Promise.all([im(CASTLE), im(RAY)]), new Promise(r => window.setTimeout(r, 2500))]).then(() => { if (on) setLit(true); }); for (const x of [HORN, '/duel/koe/c01.webp', '/duel/koe/c02.webp', '/duel/koe/c03.webp', '/duel/koe/c04.webp']) new Image().src = x;
        sndWarm(['whoosh', 'whoosh-l', 'shatter', 'rumble', 'wind', 'sky-cast', 'sky-hit', 'chime', 'tick', 'weak', 'super', 'summon', 'stomp', 'vanish', 'click']);
        return () => { on = false; };
    }, []);
    useEffect(() => { setQuiet(st !== 'night' && st !== 'back'); }, [st, setQuiet]);
    useEffect(() => () => { setQuiet(false); au.current?.pause(); extra.current.forEach(a => a.pause()); Object.values(urls.current).forEach(u => URL.revokeObjectURL(u)); void ac.current?.close().catch(() => 0); }, [setQuiet]);

    const load = useCallback(async () => {
        setErr(false);
        try {
            const { list, noise: ns } = await draw(), dec = new OfflineAudioContext(1, 1, 44100), box: Record<string, string> = {};
            await Promise.all(list.map(async x => { const r = await fetch(x.au); if (!r.ok) throw new Error(x.au); const b = await dec.decodeAudioData(await r.arrayBuffer()); box[x.k] = wav(b, x.at[0] - .08, x.at[1] + .14); }));
            Object.values(urls.current).forEach(u => URL.revokeObjectURL(u)); urls.current = box; caught.current = [];
            setQs(list); setNoise(ns); setQi(0); setOk(0); setGot([]); setNg(0); setPh('wait');
        } catch { setErr(true); }
    }, [draw]);
    const first = useRef(false);
    useEffect(() => { if (act === 'open' && !first.current) { first.current = true; void load(); } }, [act, load]);

    const say = (x: OtoQ, rate: number) => {
        if (!au.current) {
            const a = new Audio(); a.onended = () => setTalk(false); au.current = a;
            try { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext, c = new C(), n = c.createAnalyser(); n.fftSize = 512; c.createMediaElementSource(a).connect(n); n.connect(c.destination); ac.current = c; an.current = n; } catch { /* 波は描けなくても 声は鳴る */ }
        }
        void ac.current?.resume(); const a = au.current; a.pause(); a.src = urls.current[x.k]; a.playbackRate = a.defaultPlaybackRate = rate; a.preservesPitch = true; setTalk(true); a.play().catch(() => setTalk(false));
    };
    /** つかむ前の聞き直し(もう一度・ゆっくり・スペース)。鳴らし方は say のまま。回数は solo へ知らせる時にだけ使う */
    const hear = (rate: number) => { if (!q) return; again.current++; say(q, rate); };
    const start = () => { if (!q) return; again.current = 0; setGot([]); setNg(0); setBad(null); setPh('run'); w.current.rush = 1; snd('whoosh', 0, { vol: .5 }); say(q, sp); };
    const end = (hit: boolean) => {
        setPh(hit ? 'got' : 'miss'); if (!q) return;
        report(q.k, hit);   // 1文が決まった時に1回(つかんだ = 当たり / 雲に消えた = 外れ)。物語だけ見る時の pass は ここを通らない
        if (hit) { caught.current.push(q); setOk(v => v + 1); w.current.rush = 1.6; snd('sky-hit', 0, { vol: .8 }); snd('chime', .12, { vol: .7 }); for (let i = 0; i < 3; i++) w.current.rings.push({ t: performance.now() + i * 130, c: '#CFF8FF' }); } else snd('vanish', 0, { vol: .7 });
        window.setTimeout(() => { if (w.current.st === 'trial') say(q, 1); }, hit ? 750 : 500);
    };
    const grab = (i: number) => {
        if (ph !== 'run' || !q || got.includes(i)) return;
        if (tiles[i] === q.w[got.length]) { const n = [...got, i]; setGot(n); setBad(null); snd('tick', 0, { vol: .7, rate: 1 + n.length * .05 }); if (n.length === q.w.length) end(true); return; }
        setBad(i); window.setTimeout(() => setBad(v => v === i ? null : v), 420); snd('weak', 0, { vol: .45 }); if (ng + 1 >= miss) end(false); setNg(ng + 1);
    };
    const next = () => {
        au.current?.pause(); setTalk(false); const done = ok >= NEED, dead = lost > SPEED.length - NEED;
        if (done || dead) { onUsed(qs.slice(0, qi + 1).map(x => x.k)); if (done) { setStep(0); setSt('call'); } else { snd('vanish'); setSt('lost'); } return; }
        setQi(qi + 1); setGot([]); setNg(0); setPh('wait');
    };
    const pass = () => { au.current?.pause(); setTalk(false); setStep(0); setSt('call'); };
    // 物語だけ見る時(/word-duel/story)は、英語の場面に入ったら すぐ続きへ
    const passNow = useRef(pass); passNow.current = pass;
    useEffect(() => { if (!auto || st !== 'trial') return; const t = window.setTimeout(() => passNow.current(), 0); return () => window.clearTimeout(t); }, [auto, st]);
    const key = useRef<(e: KeyboardEvent) => void>(() => 0);
    key.current = e => {
        if (e.repeat || e.target instanceof HTMLButtonElement && e.key === 'Enter') return;
        if (st === 'call' && step === 3 && e.key === 'Enter') { call(); return; }
        if (st !== 'trial' || !q) return; const i = +e.key - 1;
        if (e.key === 'Enter') { if (ph === 'wait') start(); else if (ph !== 'run') next(); } else if (e.key === ' ' && ph === 'run') { e.preventDefault(); hear(sp); } else if (i >= 0 && i < tiles.length) grab(i);
    };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    // ── 並ぶ → 名前を呼ぶ → 振り返る → 置いてきた音が追いつく ──
    const timers = useRef<number[]>([]), at = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
    useEffect(() => { if (st !== 'call') return; at(700, () => setStep(1)); at(2700, () => setStep(2)); at(4700, () => setStep(3)); return () => { timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; }; }, [st]);
    const call = () => {
        if (step !== 3) return; setStep(4); snd('sky-cast', 0, { vol: .6 });
        at(1500, () => setStep(5)); at(3900, () => setStep(6)); at(6100, () => {
            setStep(7); const now = performance.now(); for (let i = 0; i < 12; i++) w.current.rings.push({ t: now + i * 170, c: i % 2 ? '#FFFFFF' : '#FFD9B0' });
            for (const [n, t, r] of [['super', 0, .8], ['sky-hit', .05, .7], ['rumble', .1, .7], ['wind', .2, .8], ['shatter', .25, .7], ['wind', 1.2, 1], ['summon', .5, .9]] as const) snd(n, t, { vol: 1, rate: r });
            try { navigator.vibrate?.([200, 50, 300]); } catch { /* 震えない端末 */ }
            caught.current.forEach((x, i) => at(500 + i * 1050, () => { const a = new Audio(urls.current[x.k]); a.volume = .85; extra.current.push(a); a.play().catch(() => 0); }));
        });
        at(11600, () => { setSt('name'); snd('stomp', 0, { vol: .9 }); });
    };

    // ── 空: 朝焼け・流れる雲・風の線 ──
    useEffect(() => {
        const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return;
        let raf = 0, W = 0, H = 0, d = 1, last = performance.now(), v = 0, lv = 0; const wave = new Uint8Array(256);
        const puff = Array.from({ length: 4 }, () => { const s = document.createElement('canvas'); s.width = 420; s.height = 170; const k = s.getContext('2d')!; for (let i = 0; i < 46; i++) { const x = 60 + Math.random() * 300, y = 105 - Math.random() * 62 * Math.sin((x - 30) / 360 * 3.14), r = 18 + Math.random() * 38, e = k.createRadialGradient(x, y - r * .3, 0, x, y, r), top = y < 82; e.addColorStop(0, top ? 'rgba(255,240,226,.5)' : 'rgba(206,176,216,.42)'); e.addColorStop(1, 'rgba(255,220,214,0)'); k.fillStyle = e; k.fillRect(0, 0, 420, 170); } return s; });
        const C = Array.from({ length: 15 }, (_, i) => ({ x: Math.random() * 1.4 - .2, y: .1 + Math.random() * .75, z: .25 + (i / 15) * .95, i: i % 4 })), S = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), l: .05 + Math.random() * .2, z: .4 + Math.random() }));
        const fit = () => { d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; }; fit(); window.addEventListener('resize', fit);
        const tick = (t: number) => {
            raf = requestAnimationFrame(tick); const o = w.current, dt = Math.min(.05, (t - last) / 1000); last = t; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
            if (!['title', 'up', 'trial', 'lost', 'call', 'name'].includes(o.st)) return;
            let m = 0; if (an.current && au.current && !au.current.paused) { an.current.getByteTimeDomainData(wave); for (let i = 0; i < 256; i++) m += Math.abs(wave[i] - 128); m = Math.min(1, m / 256 / 20); } lv += (m - lv) * Math.min(1, dt * 14);
            o.rush = Math.max(0, o.rush - dt * .8); const still = o.st === 'call' || o.st === 'name', want = o.st === 'title' || o.st === 'up' ? .25 : still ? .05 : .5 + (o.sp - 1) * 1.5 + o.rush; v += (want - v) * Math.min(1, dt * 2.4);
            const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#111C52'); s.addColorStop(.26, '#3C4A9C'); s.addColorStop(.46, '#A483BE'); s.addColorStop(.6, '#F5AE98'); s.addColorStop(.7, '#FFDDB4'); s.addColorStop(1, '#8E7FC0'); g.fillStyle = s; g.fillRect(0, 0, W, H);
            const sun = g.createRadialGradient(W * .2, H * .64, 0, W * .2, H * .64, Math.max(W, H) * .42); sun.addColorStop(0, 'rgba(255,250,225,.95)'); sun.addColorStop(.12, 'rgba(255,228,176,.6)'); sun.addColorStop(1, 'rgba(255,200,160,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
            for (const q of C) { q.x -= dt * v * q.z * .9; if (q.x < -.75) { q.x = 1.1 + Math.random() * .4; q.y = .06 + Math.random() * .8; } const cw = Math.max(W, 520) * .62 * q.z * (1 + v * .5); g.globalAlpha = .3 + q.z * .4; g.drawImage(puff[q.i], q.x * W, q.y * H, cw, cw * .36 / (1 + v * .35)); }
            g.lineCap = 'round'; for (const q of S) { q.x -= dt * v * q.z * 3.4; if (q.x < -.3) { q.x = 1.1; q.y = Math.random(); } if (v < .3) continue; g.globalAlpha = Math.min(.55, (v - .25) * .5) * Math.min(1, q.z); g.strokeStyle = '#FFFFFF'; g.lineWidth = q.z * 1.3; g.beginPath(); g.moveTo(q.x * W, q.y * H); g.lineTo((q.x + q.l * v) * W, q.y * H - q.l * v * W * .12); g.stroke(); }
            const r = ray.current?.getBoundingClientRect(); g.globalAlpha = 1;
            if (r) {
                const flip = o.st === 'name', nx = r.left + r.width * (flip ? .06 : .94), ny = r.top + r.height * .3;
                if (o.st === 'trial') for (let i = 0; i < 4; i++) { const a = ((t / 520 * (o.sp) + i / 4) % 1); g.globalAlpha = (1 - a) * (.22 + lv * .7); g.strokeStyle = '#E9FDFF'; g.lineWidth = 1.4 + lv * 3; g.beginPath(); g.ellipse(nx - a * r.width * .95, ny + a * r.height * .42, r.width * (.05 + a * .2), r.height * (.12 + a * .5), .42, 0, 6.3); g.stroke(); }
                for (let i = o.rings.length - 1; i >= 0; i--) { const a = (t - o.rings[i].t) / 1200; if (a < 0) continue; if (a > 1) { o.rings.splice(i, 1); continue; } g.globalAlpha = (1 - a) * .85; g.strokeStyle = o.rings[i].c; g.lineWidth = 9 * (1 - a) + .5; g.beginPath(); g.arc(r.left + r.width / 2, r.top + r.height / 2, 20 + a * Math.max(W, H) * .95, 0, 6.3); g.stroke(); }
            } g.globalAlpha = 1;
        };
        raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
    }, []);

    const line = useCallback((l: L) => {
        if (l.fx === 'cut') snd('whoosh-l', .5, { vol: .5, rate: 1.4 });
        if (l.fx === 'smash') { snd('shatter', .3, { vol: 1 }); snd('rumble', .3, { vol: .9 }); snd('shatter', .6, { vol: .6, rate: .8 }); }
        if (l.fx === 'needle') { snd('click', .7, { vol: .9 }); snd('chime', 1.3, { vol: .4, rate: .5 }); }
    }, []);
    useEffect(() => { if (st === 'title') { snd('whoosh-l', 0, { vol: .9, rate: 1.2 }); snd('rumble', .7, { vol: .7 }); } }, [st]);
    const toUp = useCallback(() => { onSeen(); setSt('up'); }, [onSeen]);
    const box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const, sky = ['title', 'up', 'trial', 'lost', 'call', 'name'].includes(st), near = Math.min(NEED, ok);
    const said = ['', 'となりに、並んだ。', '風の音も、しない。', '', '', 'はじめて、振り返った。', '置いてきた音が、追いついてくる。', ''][step], flip = st === 'name' || (st === 'call' && step >= 5);
    const words = useMemo(() => caught.current.map(x => x.t), [st]);   // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="ko-root" data-oto={st} data-ph={ph} data-step={step} style={{ position: 'fixed', inset: 0, zIndex: 92, background: '#0B1030', color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            <canvas ref={cv} aria-hidden style={{ ...box, opacity: sky ? 1 : 0, pointerEvents: 'none' }} />
            {st === 'night' && lit && <Lines list={NIGHT} onLine={line} onEnd={() => setSt('title')} />}
            {st === 'up' && <Lines list={UP} onLine={line} onEnd={() => setSt('trial')} />}
            {st === 'back' && <Lines list={BACK} onLine={line} onEnd={() => onWin(ok)} />}
            {!auto && !solo?.noSkip && (st === 'trial' || st === 'lost') && <Skip on={pass} />}
            {st === 'after' && <Lines list={AFTER} onLine={line} onEnd={() => { snd('stomp', 0, { vol: .8 }); setSt('end'); }} />}

            {(st === 'trial' || st === 'lost' || st === 'call' || st === 'name') && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: st === 'trial' || st === 'lost' ? 'max(20px, env(safe-area-inset-top))' : '13vh', display: 'flex', justifyContent: 'center', pointerEvents: 'none', transition: 'top 1.4s', animation: st === 'call' && step === 7 ? 'ko-shake .42s linear 5' : undefined }}>
                    <div style={{ width: st === 'trial' ? 'min(88vw, 40vh)' : 'min(98vw, 54vh)', aspectRatio: '990 / 974', transition: 'transform 1.3s cubic-bezier(.2,.8,.2,1), opacity .8s', transform: st === 'lost' ? 'translate(70vw, -34vh) scale(.1)' : st === 'trial' ? `translate(${(NEED - near) * 5}vw, ${-(NEED - near) * .8}vh) scale(${.2 + near * .2})` : st === 'call' && step === 7 ? 'scale(1.16)' : 'none', opacity: st === 'lost' ? 0 : 1 }}>
                        <div ref={ray} data-oto-ok={ok} style={{ width: '100%', height: '100%', animation: `ot-bob ${st === 'trial' ? 1.5 : 5}s ease-in-out infinite` }}>
                            <img src={RAY} alt="" style={{ width: '100%', height: '100%', transform: flip ? 'scaleX(-1)' : 'none', transition: 'transform .9s cubic-bezier(.5,0,.2,1), filter .8s', filter: `brightness(${st === 'call' && step === 7 ? 1.5 : 1.12}) drop-shadow(0 0 ${st === 'trial' ? 10 : 22}px rgba(190,245,255,.85))` }} />
                        </div>
                    </div>
                </div>
            )}

            {st === 'call' && <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '48%', background: 'linear-gradient(180deg, rgba(13,18,56,0), rgba(13,18,56,.72) 46%, rgba(13,18,56,.9))', pointerEvents: 'none', animation: 'ko-in .8s both' }} />}
            {st === 'call' && step === 7 && <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 36%, #FFFFFF, #FFF0C8 24%, #FFB98A 58%, #6A5AC0)', mixBlendMode: 'screen', animation: 'ko-burst 4.2s both', pointerEvents: 'none' }} />}

            {st === 'title' && (
                <button data-oto-title onClick={toUp} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(14,20,64,.15), rgba(14,20,64,.5))', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, overflow: 'hidden' }}>
                    <img src={RAY} alt="" aria-hidden style={{ position: 'absolute', width: 'min(80vw, 60vh)', animation: 'ot-pass .7s linear both', filter: 'blur(3px) brightness(1.4)' }} />
                    <span style={{ fontSize: 13, letterSpacing: 8, animation: 'ko-in 1.2s 1.2s both', textShadow: '0 1px 8px #1A2466' }}>{solo?.part ?? '声の国'}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(40px, 11.4vw, 92px)', lineHeight: 1.1, letterSpacing: '.08em', paddingLeft: '.08em', whiteSpace: 'nowrap', textShadow: '0 0 34px #2C4BC0, 0 2px 14px rgba(16,26,90,.9)', animation: 'ko-name .5s .55s both' }}>音より速い子</span>
                    <span style={{ marginTop: 30, fontSize: 11, animation: 'ko-in 1s 1.9s both' }}>▼</span>
                </button>
            )}

            {st === 'trial' && (
                <div data-oto-panel data-fit-grow style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '72%', overflowY: 'auto', padding: '46px 18px calc(env(safe-area-inset-bottom) + 18px)', background: 'linear-gradient(180deg, rgba(13,18,56,0), rgba(13,18,56,.86) 18%, #0D1238 60%)' }}>
                    <div style={{ maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
                        {!q && !err && <p style={{ fontSize: 14, color: DIM, margin: '40px 0' }}>風を読んでいる</p>}
                        {err && <div style={{ margin: '24px 0' }}><p style={{ fontSize: 15, margin: '0 0 14px' }}>声が、うまく届かなかった。</p><button className="ot-go" onClick={() => void load()}>もう一度</button></div>}
                        {q && !err && ph === 'wait' && (
                            <div style={{ animation: 'ko-up .5s both' }}>
                                <p data-oto-tell style={{ fontFamily: serif, fontSize: 19, fontWeight: 900, lineHeight: 1.7, margin: '0 0 2px' }}>{qi === 0 ? '白い点が、空の先にいる。' : ok ? TELL[ok] : 'まだ、点のままだ。'}</p>
                                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: DIM, margin: '0 0 12px', textWrap: 'balance', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'] }}>{qi === 0 ? '飛んでくる声を聞いて、聞こえた順に 言葉をつかむ。' : `追いつくまで、あと${NEED - ok}文`}</p>
                                <p style={{ fontFamily: num, fontSize: 34, lineHeight: 1, margin: '0 0 18px', color: CY }}>{sp.toFixed(sp * 10 % 1 ? 2 : 1)}<span style={{ fontSize: 14, marginLeft: 4 }}>倍</span></p>
                                <button data-oto-go className="ot-go" onClick={start}>追いかける</button>
                            </div>
                        )}
                        {q && !err && ph !== 'wait' && (<>
                            {ph !== 'run' && <p data-oto-res={ph} style={{ fontFamily: serif, fontSize: 22, fontWeight: 900, margin: '0 0 8px', color: ph === 'got' ? CY : DIM, animation: 'ko-up .4s both' }}>{ph === 'got' ? 'つかまえた。' : '声は、雲に消えた。'}</p>}
                            <p data-oto-line style={{ minHeight: 58, margin: '0 0 12px', fontSize: 20, lineHeight: 1.45, fontWeight: 800, textWrap: 'balance' }}>
                                {ph === 'run' ? q.w.map((x, i) => i < got.length ? <span key={i} style={{ display: 'inline-block', margin: '0 4px', animation: 'ot-in .22s both' }}>{x}</span> : <span key={i} aria-hidden style={{ display: 'inline-block', width: 30, height: 22, margin: '0 4px', borderBottom: `2.5px solid ${i === got.length ? CY : 'rgba(169,240,255,.32)'}` }} />) : q.t}
                            </p>
                            {ph === 'run' ? (<>
                                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>{tiles.map((x, i) => <button key={i} data-oto-w={x} data-used={got.includes(i) ? 1 : 0} data-no={bad === i ? 1 : 0} className="ot-w" onClick={() => grab(i)}>{x}</button>)}</div>
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 8 }}>
                                    <button data-oto-again className="ot-sub" onClick={() => hear(sp)}>もう一度 {sp.toFixed(sp * 10 % 1 ? 2 : 1)}倍</button>
                                    {(ng > 0) && <button data-oto-slow className="ot-sub" onClick={() => hear(.8)}>ゆっくり</button>}
                                    <span aria-label={`あと${miss - ng}回まちがえられる`} style={{ display: 'flex', gap: 5, marginLeft: 8 }}>{Array.from({ length: miss }, (_, i) => <i key={i} style={{ width: 8, height: 8, borderRadius: 9, background: i < miss - ng ? CY : 'rgba(169,240,255,.2)' }} />)}</span>
                                </div>
                            </>) : (
                                <div style={{ animation: 'ko-up .4s .1s both' }}>
                                    <p style={{ fontSize: 14.5, lineHeight: 1.6, color: '#D8E2FA', margin: '0 0 12px', textWrap: 'balance', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'] }}>{q.ja}</p>
                                    <button data-oto-normal className="ot-sub" onClick={() => say(q, 1)}>{talk ? 'もとの速さで、鳴っている' : 'もとの速さで聞く'}</button><br />
                                    <button data-oto-next className="ot-go" style={{ marginTop: 6 }} onClick={next}>{ok >= NEED ? 'となりへ' : lost > SPEED.length - NEED ? 'つづける' : 'つぎの声へ'}</button>
                                </div>
                            )}
                        </>)}
                    </div>
                </div>
            )}
            {!auto && !solo?.noLeave && st === 'trial' && ph === 'wait' && <button data-oto-leave className="ot-sub" onClick={onLeave} style={{ position: 'absolute', left: 4, top: 'max(4px, env(safe-area-inset-top))', color: PALE, textShadow: '0 1px 6px #111C52' }}>← いったん離れる</button>}

            {st === 'lost' && (
                <div style={{ position: 'absolute', left: 24, right: 24, bottom: '14%', textAlign: 'center', textShadow: '0 1px 10px #1A2466, 0 0 3px #1A2466', animation: 'ko-up .8s .5s both' }}>
                    <p style={{ fontFamily: serif, fontSize: 22, fontWeight: 900, lineHeight: 1.8, margin: '0 0 8px' }}>白い線だけが、残った。</p>
                    <p style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.8, margin: '0 0 22px' }}>「だいじょうぶ。空は つながってる。また来るよ」</p>
                    <button data-oto-retry className="ot-go" onClick={() => { setSt('trial'); setQs([]); void load(); }}>もう一度、追いかける</button>
                    {!solo?.noLeave && <><br /><button className="ot-sub" onClick={onLeave} style={{ marginTop: 8, color: PALE }}>いったん離れる</button></>}
                </div>
            )}
            {st === 'call' && said && <p key={step} data-oto-said={step} style={{ position: 'absolute', left: 20, right: 20, bottom: '17%', margin: 0, textAlign: 'center', fontFamily: serif, fontSize: 'clamp(20px, 5.5vw, 34px)', lineHeight: 1.6, textWrap: 'balance', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'], fontWeight: 900, textShadow: '0 0 16px #1A2466, 0 2px 8px #1A2466', animation: 'ko-up .7s both' }}>{said}</p>}
            {st === 'call' && step === 3 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: '15%', textAlign: 'center', animation: 'ko-up .6s both' }}><button data-oto-call className="ot-go" onClick={call} style={{ minHeight: 64, padding: '0 40px', fontSize: 20, letterSpacing: 2 }}>名前を呼ぶ</button></div>}
            {st === 'call' && step === 4 && <b style={{ position: 'absolute', left: 0, right: 0, top: '44%', textAlign: 'center', fontFamily: serif, fontSize: 'clamp(54px, 17vw, 120px)', fontWeight: 900, whiteSpace: 'nowrap', textShadow: '0 0 30px #2C4BC0, 0 2px 12px #1A2466', animation: 'ot-call 1.5s cubic-bezier(.3,0,.6,1) both', pointerEvents: 'none' }}>オトヌキ</b>}
            {st === 'call' && step === 7 && words.map((t, i) => { const a = -1.5 + i * 2.5; return <b key={i} style={{ position: 'absolute', left: '50%', top: '42%', width: 'max-content', maxWidth: 'min(72vw, 560px)', textAlign: 'center', fontSize: 'clamp(18px, 5vw, 32px)', lineHeight: 1.3, textShadow: '0 0 16px #1E3AA8, 0 2px 6px #1A2466', ['--x' as string]: `${Math.round(Math.cos(a) * 10)}vw`, ['--y' as string]: `${Math.round(Math.sin(a) * 32)}vh`, animation: `ko-word 2.6s ${(i * 1.05 + .45).toFixed(2)}s cubic-bezier(.15,.7,.3,1) both` }}>{t}</b>; })}

            {st === 'name' && (
                <button data-oto-name onClick={() => setSt('back')} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(13,18,56,0) 52%, rgba(13,18,56,.86))', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '10vh', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: 1.5, textShadow: '0 1px 6px #0D1238', animation: 'ko-up .8s .5s both' }}>だれの声も、追いつけなかった子</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(54px, 17vw, 116px)', lineHeight: 1.25, letterSpacing: '.06em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(110,215,255,.95), 0 4px 0 #0D1238', animation: 'ko-name .6s cubic-bezier(.2,1,.3,1) both' }}>オトヌキ</span>
                    <span style={{ marginTop: 14, fontSize: 11, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {st === 'end' && (
                <div data-oto-end style={{ position: 'absolute', inset: 0, background: '#07060B', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px 9vh', textAlign: 'center' }}>
                    <img src={HORN} alt="" style={{ position: 'absolute', left: '50%', top: '9vh', width: 'min(92vw, 55vh)', marginLeft: 'calc(min(92vw, 55vh) / -2)', filter: 'brightness(.1) contrast(1.5) drop-shadow(0 0 9px rgba(255,176,84,.85))', animation: 'ko-in 2s both' }} />
                    <p style={{ position: 'relative', fontFamily: serif, fontSize: 'clamp(20px, 5.4vw, 30px)', fontWeight: 900, lineHeight: 1.8, margin: '0 0 6px', textShadow: '0 2px 12px #000', animation: 'ko-up 1s 1s both' }}><span style={{ display: 'inline-block' }}>女王の声が、</span><span style={{ display: 'inline-block' }}>回りはじめた。</span></p>
                    <p style={{ position: 'relative', fontSize: 14, letterSpacing: 6, color: '#FFC98A', margin: '0 0 24px', animation: 'ko-in 1s 2s both' }}>つづく</p>
                    {onNext && <button data-oto-seek className="ot-go" onClick={onNext} style={{ position: 'relative', marginBottom: 8, animation: 'ko-in 1s 2.6s both' }}>あの音屋を、さがす</button>}
                    {/* solo.noStay = 先へ進むボタン1つだけにする。onNext が無い時は 押す所が無くなるので、このボタンを残す */}
                    {!(solo?.noStay && onNext) && <button data-oto-close className={onNext ? 'ot-sub' : 'ot-go'} onClick={onAfter} style={{ position: 'relative', animation: 'ko-in 1s 2.6s both' }}>オトヌキと、旅を続ける</button>}
                </div>
            )}
        </div>
    );
}
