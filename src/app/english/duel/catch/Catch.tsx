'use client';

/**
 * WORD DUEL つかまえる(試作)の画面。決まりは page.tsx の頭に。
 * 2026-12-01 第1版(緑の四角に「?」)は本人に「カードが雑すぎる。演出もなにもかも0点」と言われて、見た目と演出を全部作り直した。
 *   - 街に出る札: 本物の札(絵が見える表。点数帯ごとの金属の縁は本体の札と同じ)。光の柱の中で浮いて揺れる。めずらしい札は星が回る
 *   - 出会い: 白く光って舞台(本体の対戦の絵。点数帯ごと)に切り替わる → 札が裏から表へ返りながら降りる → 言葉が1字ずつ出る → 意味を選ぶ(500〜700 は3択、800・900 は4択)
 *   - つかまえる: 金の糸が札を巻く → 3回ゆれる → 光がはじけて「つかまえた」の判 → 戻るとき、札が図鑑へ飛んでいく
 *   - 逃げる: 赤い線が走って、札が裏返って飛び去る。逃げた言葉は、次の入れ替わりで先頭に出る
 *   - 入れ替わりは1時間ごと。待てないときは「もっと探す」(1日3回)
 *   - 図鑑: 990枚。会っていない言葉は裏向きの札。つかまえた言葉は表で、押すと英文と訳
 *   - 記録: つかまえた言葉は duel:progress:v1:<箱> の words に書く(本体の図鑑・対戦と同じ)。この画面だけの記録は duel:catch:v1:<箱>
 *   - solo(1本のアプリとして出すとき。本人 2026-12-01「英単語GO みたいなテーマで、すごくシンプルにカードを獲得するアプリはいいと思う」):
 *     対戦や物語への入口を出さない。開いたらすぐ札。最初の1枚をつかまえるまで「光っている札を押す」と出す
 *   - 場所: 「場所で札を変える」を押して許すと、いる場所(約700m四方のます)で出る札が変わる。別の場所で開けば別の札が出る。
 *     場所は端末の中で、札を決める種に使うだけ(どこにも送らない・緯度経度は保存しない。保存するのは、ますの番号から作った数だけ)
 *   - 動くのは transform と opacity だけ(端末を熱くしない)。動きが止まる環境でも、札は見える(透明から始めない)
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type CatchWord = { id: string; w: string; ja: string; b: number; p: string; l: string; lj: string };
type Stat = { seen: number; ok: string[]; miss: number; k?: boolean };
type Prog = { words: Record<string, Stat>; [k: string]: unknown };
type Side = { fled: string[]; day: string; more: number; done: string[]; slot: string; key: string; ids: string[]; geo?: boolean; cell?: number };   // geo = 場所を使う / cell = いまいる「ます」から作った数(緯度経度そのものは持たない)   // key・ids = いま出ている6つ(つかまえても、残りが入れ替わらないように覚えておく)
type Phase = 'intro' | 'ask' | 'throw' | 'shake' | 'caught' | 'fled' | 'fly';

const BANDS = [500, 600, 700, 800, 900];
const WEIGHT = [40, 27, 18, 10, 5];                      // 出やすさ。上の点数帯ほど、めったに出ない
const GLOW = ['#CBD5E1', '#F6C85F', '#C084FC', '#F472B6', '#FB7185'];
// 札の縁。本体の札(DuelGame.tsx の RANK_STYLE)と同じ金属の色: 500=銀 / 600=金 / 700=虹 / 800・900=黒金
const EDGE = [
    'linear-gradient(135deg, #e2e8f0 0%, #ffffff 40%, #cbd5e1 60%, #94a3b8 100%)',
    'linear-gradient(135deg, #D4AF37 0%, #FFF2A8 25%, #F6C85F 50%, #D4AF37 75%, #B8941E 100%)',
    'linear-gradient(135deg, #E879F9 0%, #A855F7 25%, #6366F1 50%, #3B82F6 75%, #06B6D4 100%)',
    'linear-gradient(135deg, #18181B 0%, #A855F7 40%, #D4AF37 60%, #18181B 100%)',
    'linear-gradient(135deg, #18181B 0%, #F43F5E 35%, #FFF2A8 55%, #D4AF37 70%, #18181B 100%)',
];
const RARE = ['', '', '', 'めずらしい', 'とてもめずらしい'];
const STAGE = ['board', 'board-shrine', 'board-moon', 'board-ice', 'board-volcano'];   // 出会いの舞台(本体の対戦の絵)
const PER = 6, MORE_MAX = 3;
// 言葉が出る場所(街の絵のドット。1536×1024)。札の足元の位置
const SPOTS: [number, number][] = [[765, 720], [585, 560], [945, 560], [765, 430], [395, 470], [1135, 470], [925, 800], [1115, 905], [600, 960], [440, 985], [300, 440], [1235, 440], [660, 650], [875, 650], [765, 985]];
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.92), rgba(20,14,4,0.96))', border: '1.5px solid #D4AF37', borderRadius: 14 };
const CARD = '240 / 340';
// 縦長の画面では、街の絵のまん中だけを 4:5 で映す。映る横の範囲(絵のドット)
const TALL_W = 1024 * 4 / 5, TALL_X0 = (1536 - TALL_W) / 2;

const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pad = (n: number) => String(n).padStart(2, '0');
const dayOf = (d = new Date()) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const slotOf = (d = new Date()) => `${dayOf(d)}${pad(d.getHours())}`;
const readJson = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const writeJson = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できない端末 */ } };

const CSS = `
@keyframes ct-drop { 0% { transform: translateY(-140%) scale(.6); } 62% { transform: translateY(6%) scale(1.06); } 80% { transform: translateY(-3%) scale(.98); } 100% { transform: none; } }
@keyframes ct-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9%); } }
@keyframes ct-sway { 0%, 100% { transform: rotateY(-16deg) rotateZ(-2deg); } 50% { transform: rotateY(16deg) rotateZ(2deg); } }
@keyframes ct-shine { 0%, 55% { transform: translateX(-160%) skewX(-18deg); } 100% { transform: translateX(260%) skewX(-18deg); } }
@keyframes ct-beam { 0%, 100% { opacity: .55; transform: scaleX(1); } 50% { opacity: .95; transform: scaleX(1.18); } }
@keyframes ct-ground { 0% { opacity: .9; transform: scale(.5); } 100% { opacity: 0; transform: scale(1.7); } }
@keyframes ct-orbit { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
@keyframes ct-twinkle { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.15); } }
@keyframes ct-flash { 0% { opacity: .95; } 100% { opacity: 0; } }
@keyframes ct-stage { 0% { transform: scale(1.25); } 100% { transform: scale(1.06); } }
@keyframes ct-circle { 0% { transform: translate(-50%, -50%) rotateX(68deg) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotateX(68deg) rotate(360deg); } }
@keyframes ct-enter { 0% { transform: translateY(-120vh) rotateY(180deg) scale(.7); } 70% { transform: translateY(3%) rotateY(0deg) scale(1.05); } 100% { transform: none; } }
@keyframes ct-letter { 0% { opacity: 0; transform: translateY(18px) scale(1.5); } 100% { opacity: 1; transform: none; } }
@keyframes ct-banner { 0% { transform: translateX(-120%); } 18%, 78% { transform: none; } 100% { transform: translateX(120%); } }
@keyframes ct-rise { 0% { transform: translateY(24px); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes ct-thread { 0% { stroke-dashoffset: 1000; } 100% { stroke-dashoffset: 0; } }
@keyframes ct-wobble { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-9deg) translateX(-4%); } 75% { transform: rotate(9deg) translateX(4%); } }
@keyframes ct-burst { 0% { transform: translate(-50%, -50%) rotate(var(--a)) translateY(0) scale(1); opacity: 1; } 100% { transform: translate(-50%, -50%) rotate(var(--a)) translateY(var(--d)) scale(.2); opacity: 0; } }
@keyframes ct-shock { 0% { transform: translate(-50%, -50%) scale(.2); opacity: 1; } 100% { transform: translate(-50%, -50%) scale(2.6); opacity: 0; } }
@keyframes ct-stamp { 0% { transform: scale(3.2) rotate(-14deg); opacity: 0; } 55% { transform: scale(.92) rotate(-6deg); opacity: 1; } 75% { transform: scale(1.06) rotate(-6deg); } 100% { transform: scale(1) rotate(-6deg); opacity: 1; } }
@keyframes ct-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes ct-slash { 0% { transform: translate(-50%, -50%) rotate(-24deg) scaleX(0); opacity: 1; } 40% { transform: translate(-50%, -50%) rotate(-24deg) scaleX(1); opacity: 1; } 100% { transform: translate(-50%, -50%) rotate(-24deg) scaleX(1.1); opacity: 0; } }
@keyframes ct-flee { 0% { transform: none; } 22% { transform: translateX(-6%) rotate(-8deg); } 40% { transform: translateX(4%) rotateY(180deg) rotate(6deg); } 100% { transform: translate(160%, -140%) rotateY(180deg) rotate(40deg) scale(.4); } }
@keyframes ct-mote { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translate3d(var(--dx), -105vh, 0); opacity: 0; } }
@keyframes ct-bump { 0% { transform: scale(1); } 40% { transform: scale(1.35); } 100% { transform: scale(1); } }
.ct-spawn { transition: transform .15s ease; }
.ct-spawn:hover { transform: translate(-50%, -100%) scale(1.14); }
.ct-opt { transition: transform .08s ease, border-color .15s ease; }
.ct-opt:hover { transform: translateY(-2px); border-color: #FFF6C8; }
.ct-opt:active { transform: translateY(2px) scale(.985); }
`;

/** 札の表。絵が全面、点数帯の金属の縁、下に言葉(word=false なら言葉は出さない) */
function Face({ w, bi, word = true, small }: { w: CatchWord; bi: number; word?: boolean; small?: boolean }) {
    return (
        <div style={{ position: 'absolute', inset: 0, borderRadius: small ? 6 : '5%', padding: small ? 2 : '3.4%', background: EDGE[bi], boxSizing: 'border-box' }}>
            <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: small ? 4 : '3.5%', overflow: 'hidden', background: `#14101F center / cover no-repeat url(/duel/art-s/card-${w.id}.webp)` }}>
                {/* つやの帯 */}
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '34%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)', animation: 'ct-shine 3.4s ease-in-out infinite', pointerEvents: 'none' }} />
                {word && (
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22% 4% 6%', background: 'linear-gradient(180deg, transparent, rgba(8,6,2,0.92))', textAlign: 'center' }}>
                        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #FFF2A8, transparent)', marginBottom: '4%' }} />
                        <div style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 900, fontSize: small ? 10 : 'clamp(15px, 4.4vw, 24px)', lineHeight: 1.1, color: '#FFF6C8', textShadow: '0 0 12px rgba(246,200,95,0.9), 0 2px 3px #000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.w}</div>
                    </div>
                )}
                {!small && <span style={{ position: 'absolute', right: '4%', top: '3%', fontSize: 'clamp(9px, 2.2vw, 12px)', fontWeight: 900, letterSpacing: 1, color: '#fff', background: 'rgba(10,8,30,0.7)', border: `1px solid ${GLOW[bi]}`, borderRadius: 4, padding: '1px 6px' }}>TOEIC {w.b}</span>}
            </div>
        </div>
    );
}
/** 札の裏(本体の札の裏の絵) */
const Back = ({ bi, dim }: { bi: number; dim?: boolean }) => (
    <div style={{ position: 'absolute', inset: 0, borderRadius: '5%', padding: '3.4%', background: EDGE[bi], boxSizing: 'border-box', filter: dim ? 'brightness(.42) saturate(.6)' : undefined }}>
        <div style={{ width: '100%', height: '100%', borderRadius: '3.5%', background: '#0d2a22 center / cover no-repeat url(/duel/art-s/card-back.webp)' }} />
    </div>
);

export default function Catch({ pack, words, solo }: { pack: string; words: CatchWord[]; solo?: boolean }) {
    const [on, setOn] = useState(false);
    const [prog, setProg] = useState<Prog>({ words: {} });
    const [side, setSide] = useState<Side>({ fled: [], day: '', more: 0, done: [], slot: '', key: '', ids: [] });
    const [now, setNow] = useState(() => new Date());
    const [meet, setMeet] = useState<{ w: CatchWord; opts: string[]; pick?: string } | null>(null);
    const [phase, setPhase] = useState<Phase>('intro');
    const [shake, setShake] = useState(0);
    const [fly, setFly] = useState<{ x: number; y: number; s: number } | null>(null);
    const [bump, setBump] = useState(0);
    const [zukan, setZukan] = useState(false);
    const [band, setBand] = useState(0);
    const [detail, setDetail] = useState<CatchWord | null>(null);
    const [sound, setSound] = useState(true);
    const [geoMsg, setGeoMsg] = useState('');
    const [tall, setTall] = useState(false);
    useEffect(() => { const read = () => setTall(window.innerWidth < 640); read(); window.addEventListener('resize', read); return () => window.removeEventListener('resize', read); }, []);
    const voice = useRef<HTMLAudioElement | null>(null);
    const timers = useRef<number[]>([]);
    const cardRef = useRef<HTMLDivElement>(null), bookRef = useRef<HTMLButtonElement>(null);
    const pk = `duel:progress:v1:${pack}`, sk = `duel:catch:v1:${pack}`;
    const byId = useMemo(() => new Map(words.map(w => [w.id, w])), [words]);

    useEffect(() => {
        setOn(true);
        setProg(readJson<Prog>(pk, { words: {} }));
        setSide({ fled: [], day: '', more: 0, done: [], slot: '', key: '', ids: [], ...readJson<Partial<Side>>(sk, {}) });
        try { setSound(localStorage.getItem('duel:catch:sound') !== '0'); } catch { /* 保存できない端末 */ }
        const iv = window.setInterval(() => setNow(new Date()), 1000);
        const tm = timers.current;
        return () => { window.clearInterval(iv); tm.forEach(t => window.clearTimeout(t)); voice.current?.pause(); };
    }, [pk, sk]);

    /** いる場所を「ます」にして、札を決める種にする。緯度経度は保存しない */
    const locate = useCallback((quiet = false) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) { if (!quiet) setGeoMsg('この端末では、場所を使えない。'); return; }
        if (!quiet) setGeoMsg('場所を確かめている…');
        navigator.geolocation.getCurrentPosition(pos => {
            const a = Math.round(pos.coords.latitude * 150), b = Math.round(pos.coords.longitude * 150);
            let h = 7; for (const ch of `${a}:${b}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
            const cell = (h % 90000) + 1;
            setSide(s0 => { if (s0.geo && s0.cell === cell) return s0; const n0 = { ...s0, geo: true, cell }; writeJson(sk, n0); return n0; });
            setGeoMsg(quiet ? '' : 'この場所の札に変わった。');
        }, () => { if (!quiet) setGeoMsg('場所が取れなかった。端末の設定で、場所を許してから押す。'); }, { maximumAge: 120000, timeout: 9000 });
    }, [sk]);
    // 場所を使うと決めた人は、開くたびに確かめ直す(移動していたら札が変わる)
    useEffect(() => { if (on && side.geo) locate(true); }, [on, side.geo, locate]);

    const has = useCallback((id: string) => { const s = prog.words?.[id]; return !!s && ((s.ok?.length || 0) >= 1 || !!s.k); }, [prog]);
    const gotN = useMemo(() => words.filter(w => has(w.id)).length, [words, has]);
    const slot = slotOf(now), day = dayOf(now);
    const more = side.day === day ? side.more : 0;
    const doneNow = side.slot === slot ? side.done : [];
    const bandIdx = (w: CatchWord) => Math.max(0, BANDS.indexOf(w.b));

    // いま出ている言葉。入れ替わり(日付・時刻・探した回数)ごとに1回だけ決めて、覚えておく。逃げた言葉が先、あとは点数帯の出やすさで引く
    const cell = side.geo ? side.cell || 0 : 0;
    const key = `${slot}-${more}-${cell}`;
    useEffect(() => {
        if (!on || side.key === key) return;
        const r = rngOf(Number(slot) * 7 + more * 131 + cell * 3);
        const free = words.filter(w => !has(w.id));
        const out: CatchWord[] = [];
        for (const id of side.fled) { const w = byId.get(id); if (w && !has(id) && out.length < 2) out.push(w); }
        let guard = 0;
        while (out.length < PER && out.length < free.length && guard++ < 400) {
            let x = r() * 100, bi = 0; for (; bi < 4; bi++) { x -= WEIGHT[bi]; if (x < 0) break; }
            const pool = free.filter(w => w.b === BANDS[bi] && !out.includes(w));
            const from = pool.length ? pool : free.filter(w => !out.includes(w));
            if (!from.length) break;
            out.push(from[Math.floor(r() * from.length)]);
        }
        setSide(s0 => { const n0: Side = { ...s0, key, ids: out.map(w => w.id), day, more, slot, done: [] }; writeJson(sk, n0); return n0; });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [on, key]);
    const spawns = useMemo(() => {
        if (side.key !== key) return [] as { w: CatchWord; at: [number, number] }[];
        const r = rngOf(Number(slot) * 13 + more * 17 + cell);
        // 札どうしが重ならないように、近すぎる場所は使わない
        const spots: [number, number][] = [];
        const usable = tall ? SPOTS.filter(q => q[0] > TALL_X0 + 70 && q[0] < TALL_X0 + TALL_W - 70) : SPOTS;
        for (const sp of [...usable].map(q => ({ q, k: r() })).sort((x, y) => x.k - y.k).map(x => x.q)) if (spots.every(o => Math.hypot(o[0] - sp[0], o[1] - sp[1]) > (tall ? 170 : 215))) spots.push(sp);
        return side.ids.map(id => byId.get(id)).filter((w): w is CatchWord => !!w).map((w, i) => ({ w, at: spots[i % spots.length] })).sort((a, b) => a.at[1] - b.at[1]);
    }, [side.key, side.ids, key, slot, more, cell, byId, tall]);
    const live = spawns.filter(s => !doneNow.includes(s.w.id) && !has(s.w.id) && meet?.w.id !== s.w.id);

    const sfx = (name: string, vol = 0.5) => { if (!sound) return; try { const a = new Audio(`/duel/sfx/${name}.mp3`); a.volume = vol; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } };
    const say = (id: string) => { if (!sound) return; try { voice.current?.pause(); const a = new Audio(`/duel/voice/w-${id}.mp3?v=2`); voice.current = a; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } };
    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
    const saveSide = (fn: (s: Side) => Side) => setSide(s => { const base: Side = { ...s, day, more: s.day === day ? s.more : 0, slot, done: s.slot === slot ? s.done : [] }; const n = fn(base); writeJson(sk, n); return n; });

    const open = (w: CatchWord) => {
        const r = rngOf(Number(slot) + w.id.length * 97 + w.b), n = w.b >= 800 ? 3 : 2;
        const same = words.filter(x => x.id !== w.id && x.ja !== w.ja && x.b === w.b && x.p === w.p);
        const pool = same.length >= n ? same : words.filter(x => x.id !== w.id && x.ja !== w.ja);
        const others: string[] = []; let guard = 0;
        while (others.length < n && guard++ < 200) { const c = pool[Math.floor(r() * pool.length)].ja; if (!others.includes(c)) others.push(c); }
        const opts = [w.ja, ...others].map(x => ({ x, k: r() })).sort((a, b) => a.k - b.k).map(o => o.x);
        setFly(null); setShake(0); setPhase('intro'); setMeet({ w, opts });
        sfx('play', 0.55);
        later(() => { say(w.id); setPhase(p => p === 'intro' ? 'ask' : p); }, 950);
    };
    const answer = (pick: string) => {
        if (!meet || phase !== 'ask') return;
        const ok = pick === meet.w.ja, id = meet.w.id;
        setMeet({ ...meet, pick });
        if (ok) {
            // 本体と同じ記録に書く(読み直してから足す。ほかの値は触らない)
            const fresh = readJson<Prog>(pk, { words: {} }); const old = fresh.words?.[id];
            const next: Prog = { ...fresh, words: { ...(fresh.words || {}), [id]: { seen: (old?.seen || 0) + 1, ok: ['c1'], miss: old?.miss || 0, ...(old?.k ? { k: true } : {}) } } };
            writeJson(pk, next);
            saveSide(s => ({ ...s, fled: s.fled.filter(x => x !== id), done: [...s.done, id] }));
            // 金の糸が巻く → 3回ゆれる → つかまえた
            setPhase('throw'); sfx('swing', 0.5);
            later(() => { setPhase('shake'); setShake(1); sfx('click', 0.6); }, 620);
            later(() => { setShake(2); sfx('click', 0.6); }, 620 + 480);
            later(() => { setShake(3); sfx('click', 0.6); }, 620 + 960);
            later(() => { setProg(next); setPhase('caught'); sfx('strike', 0.6); sfx('win', 0.45); }, 620 + 1500);
        } else {
            saveSide(s => ({ ...s, fled: [...s.fled.filter(x => x !== id), id].slice(-12), done: [...s.done, id] }));
            setPhase('fled'); sfx('hit', 0.6); later(() => sfx('end', 0.45), 350);
        }
    };
    /** 出会いを閉じる。つかまえたあとは、札が図鑑へ飛んでいく */
    const close = () => {
        if (phase === 'caught' && cardRef.current && bookRef.current) {
            const a = cardRef.current.getBoundingClientRect(), b = bookRef.current.getBoundingClientRect();
            setFly({ x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), s: Math.max(0.08, b.height / a.height) });
            setPhase('fly'); sfx('draw', 0.5);
            later(() => { setMeet(null); setBump(n => n + 1); }, 520);
        } else setMeet(null);
    };
    const toggleSound = () => { const v = !sound; setSound(v); try { localStorage.setItem('duel:catch:sound', v ? '1' : '0'); } catch { /* 同上 */ } if (!v) voice.current?.pause(); };

    if (!on) return null;
    const left = 3600 - (now.getMinutes() * 60 + now.getSeconds());
    const big: React.CSSProperties = { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontFamily: serif, fontWeight: 900, borderRadius: 14, cursor: 'pointer', boxShadow: '0 10px 28px rgba(0,0,0,0.55)' };
    const mb = meet ? bandIdx(meet.w) : 0;
    const asked = phase !== 'intro';
    const result = phase === 'caught' || phase === 'fled';

    return createPortal(
        <div id="duel-catch" style={{ position: 'fixed', inset: 0, zIndex: 99999, overflowY: 'auto', overflowX: 'hidden', color: '#fff', background: 'radial-gradient(ellipse at 50% 0%, #4a3812 0%, #1c1407 50%, #0c0803 100%)' }}>
            <style>{CSS}</style>
            <div style={{ maxWidth: 1040, margin: '0 auto', padding: '10px 12px 60px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {solo ? (
                        <div data-catch-brand style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, letterSpacing: 2, lineHeight: 1, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.5))' }}>英単語GO</div>
                    ) : (
                        <>
                            <a href="/english/duel" style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 12, padding: '6px 12px', textDecoration: 'none' }}>‹ WORD DUEL</a>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>つかまえる</div>
                            <span style={{ fontSize: 10, fontWeight: 900, color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '1px 8px' }}>試作</span>
                        </>
                    )}
                    <button onClick={toggleSound} style={{ ...plate, marginLeft: 'auto', color: sound ? '#A7F3D0' : 'rgba(255,242,168,0.7)', fontWeight: 800, fontSize: 12, padding: '6px 12px', cursor: 'pointer' }}>{sound ? '音 入' : '音 切'}</button>
                    <button ref={bookRef} key={`b${bump}`} data-catch-zukan onClick={() => setZukan(true)} style={{ ...plate, color: '#FFF6C8', fontWeight: 900, fontSize: 13, padding: '6px 14px', cursor: 'pointer', animation: bump ? 'ct-bump .45s ease-out' : undefined }}>図鑑 <b style={{ fontFamily: serif, fontSize: 17 }}>{gotN}</b> / {words.length}</button>
                </div>

                {/* 街。言葉が出ている */}
                <div data-catch-map style={{ position: 'relative', marginTop: 10, width: '100%', aspectRatio: tall ? '4 / 5' : '1536 / 1024', borderRadius: 14, overflow: 'hidden', border: '3px solid #D4AF37', boxShadow: '0 16px 40px rgba(0,0,0,0.6)', background: '#17110d center / cover no-repeat url(/duel/town/town.webp)' }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(8,6,2,0.5) 100%)', pointerEvents: 'none' }} />
                    {live.map((s, i) => { const bi = bandIdx(s.w), g = GLOW[bi], rare = bi >= 3;
                        return (
                            <button key={`${key}-${s.w.id}`} className="ct-spawn" data-catch-spawn={s.w.id} data-band={s.w.b} onClick={() => open(s.w)} aria-label="言葉の札"
                                style={{ position: 'absolute', left: tall ? `${((s.at[0] - TALL_X0) / TALL_W) * 100}%` : `${(s.at[0] / 1536) * 100}%`, top: `${(s.at[1] / 1024) * 100}%`, width: tall ? 'clamp(52px, 15.5%, 92px)' : 'clamp(46px, 7.6%, 86px)', aspectRatio: CARD, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', transform: 'translate(-50%, -100%)', zIndex: 2 }}>
                                {/* 足元の影と輪 */}
                                <span style={{ position: 'absolute', left: '-10%', right: '-10%', bottom: '-9%', height: '16%', borderRadius: '50%', background: 'rgba(0,0,0,0.5)', filter: 'blur(3px)' }} />
                                <span style={{ position: 'absolute', left: '-35%', right: '-35%', bottom: '-16%', height: '30%', borderRadius: '50%', border: `2px solid ${g}`, animation: `ct-ground ${rare ? 1.3 : 2}s ease-out ${i * 0.3}s infinite` }} />
                                {/* 光の柱 */}
                                <span style={{ position: 'absolute', left: '8%', right: '8%', bottom: 0, height: rare ? '260%' : '190%', background: `linear-gradient(0deg, ${g}cc, ${g}44 45%, transparent)`, filter: 'blur(5px)', transformOrigin: '50% 100%', animation: `ct-beam ${rare ? 1.4 : 2.4}s ease-in-out infinite` }} />
                                {/* 札 */}
                                <span style={{ position: 'absolute', inset: 0, animation: `ct-drop .6s cubic-bezier(.2,.9,.3,1.1) ${i * 0.09}s backwards` }}>
                                    <span style={{ position: 'absolute', inset: 0, animation: `ct-bob ${2.4 + (i % 3) * 0.35}s ease-in-out ${i * 0.2}s infinite` }}>
                                        <span style={{ position: 'absolute', inset: 0, perspective: 300 }}>
                                            <span style={{ position: 'absolute', inset: 0, borderRadius: 7, boxShadow: `0 0 18px 3px ${g}, 0 8px 12px rgba(0,0,0,0.55)`, animation: `ct-sway ${3.6 + (i % 2) * 0.8}s ease-in-out ${i * 0.25}s infinite` }}>
                                                <Face w={s.w} bi={bi} word={false} small />
                                            </span>
                                        </span>
                                    </span>
                                </span>
                                {/* めずらしい札は、星が回る */}
                                {rare && <span style={{ position: 'absolute', inset: '-28%', animation: 'ct-orbit 3.2s linear infinite', pointerEvents: 'none' }}>
                                    {[0, 1, 2].map(k => <span key={k} style={{ position: 'absolute', left: `${[50, 4, 92][k]}%`, top: `${[0, 78, 70][k]}%`, width: 8, height: 8, marginLeft: -4, background: '#fff', clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)', animation: `ct-twinkle ${0.9 + k * 0.3}s ease-in-out infinite` }} />)}
                                </span>}
                            </button>
                        ); })}
                    {solo && gotN === 0 && live.length > 0 && !meet && (
                        <div data-catch-hint style={{ position: 'absolute', left: '50%', top: '4%', transform: 'translateX(-50%)', zIndex: 3, pointerEvents: 'none', whiteSpace: 'nowrap', fontWeight: 900, fontSize: 'clamp(13px, 2.4vw, 18px)', color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '4px 16px', boxShadow: '0 6px 16px rgba(0,0,0,0.5)' }}>光っている札を押す</div>
                    )}
                    {!live.length && !meet && (
                        <div data-catch-empty style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,6,2,0.55)' }}>
                            <div style={{ ...plate, padding: '14px 22px', textAlign: 'center' }}>
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, color: '#FFF6C8' }}>いまは、もういない</div>
                                <div style={{ fontSize: 13, color: '#D8CBA0', marginTop: 4 }}>次の言葉が出るまで、あと {pad(Math.floor(left / 60))}:{pad(left % 60)}</div>
                            </div>
                        </div>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                    <div style={{ fontSize: 13, color: '#D8CBA0' }}>{solo ? <>いま <b style={{ color: '#FFF6C8' }}>{live.length}</b> 枚。次の札まで {pad(Math.floor(left / 60))}:{pad(left % 60)}</> : <>街に <b style={{ color: '#FFF6C8' }}>{live.length}</b> 枚出ている。押して、意味が分かればつかまる。入れ替わりまで {pad(Math.floor(left / 60))}:{pad(left % 60)}。</>}</div>
                    <button data-catch-more disabled={more >= MORE_MAX} onClick={() => { saveSide(s => ({ ...s, more: s.more + 1 })); sfx('draw', 0.5); }} style={{ ...plate, marginLeft: 'auto', color: more >= MORE_MAX ? 'rgba(255,255,255,0.35)' : '#FFF2A8', fontWeight: 900, fontSize: 14, padding: '8px 16px', cursor: more >= MORE_MAX ? 'default' : 'pointer' }}>もっと探す（きょう あと {MORE_MAX - more} 回）</button>
                </div>
                {/* 場所で札が変わる(選んだ人だけ) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                    <button data-catch-geo onClick={() => locate(false)} style={{ ...plate, color: side.geo ? '#A7F3D0' : '#FFF2A8', borderColor: side.geo ? '#34D399' : '#D4AF37', fontWeight: 900, fontSize: 13, padding: '7px 14px', cursor: 'pointer' }}>{side.geo ? 'この場所の札が出ている（確かめ直す）' : '場所で札を変える'}</button>
                    <span data-catch-geo-msg style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{geoMsg || (side.geo ? '別の場所で開くと、別の札が出る。' : 'いる場所で、出る札が変わる。場所は端末の中で使うだけで、送らない。')}</span>
                </div>
                <div style={{ display: solo ? 'none' : 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                    {BANDS.map((b, i) => <span key={b}><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 3, background: EDGE[i], marginRight: 4, verticalAlign: 'middle' }} />{b}{RARE[i] ? `（${RARE[i]}）` : ''}</span>)}
                </div>
            </div>

            {/* 出会い */}
            {meet && (
                <div data-catch-meet={meet.w.id} data-phase={phase} style={{ position: 'fixed', inset: 0, zIndex: 20, overflow: 'hidden', background: '#07050a' }}>
                    {/* 舞台 */}
                    <div style={{ position: 'absolute', inset: 0, background: `center / cover no-repeat url(/duel/art-s/${STAGE[mb]}.webp)`, animation: 'ct-stage 1.4s ease-out both' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 42%, rgba(8,6,2,0.25) 0%, rgba(8,6,2,0.82) 78%)' }} />
                    {/* 上下の帯 */}
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '7%', background: '#000' }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '7%', background: '#000' }} />
                    {/* 舞う光 */}
                    {Array.from({ length: 14 }, (_, k) => <span key={k} style={{ position: 'absolute', left: `${(k * 37) % 100}%`, bottom: -10, width: 4 + (k % 3) * 2, height: 4 + (k % 3) * 2, borderRadius: '50%', background: GLOW[mb], ['--dx' as string]: `${((k * 53) % 60) - 30}px`, animation: `ct-mote ${5 + (k % 5)}s linear ${k * 0.45}s infinite`, opacity: 0 }} />)}
                    {/* 入るときの白い光 */}
                    <div key={`f${meet.w.id}`} style={{ position: 'absolute', inset: 0, background: '#fff', animation: 'ct-flash .7s ease-out forwards', pointerEvents: 'none' }} />

                    <div style={{ position: 'absolute', inset: '7% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8px 14px', overflowY: 'auto' }}>
                        {/* あらわれた、の帯 */}
                        <div style={{ height: 30, width: '100%', overflow: 'hidden', flexShrink: 0 }}>
                            {phase === 'intro' && <div style={{ textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(15px, 4vw, 22px)', letterSpacing: 4, color: GLOW[mb], textShadow: '0 2px 8px #000', animation: 'ct-banner 1s ease-in-out both' }}>{RARE[mb] ? `${RARE[mb]}言葉が あらわれた` : '言葉が あらわれた'}</div>}
                            {asked && RARE[mb] && <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 900, letterSpacing: 3, color: GLOW[mb] }}>{RARE[mb]}言葉</div>}
                        </div>
                        {/* 札 */}
                        <div style={{ position: 'relative', width: 'min(50vw, 230px, 30vh)', aspectRatio: CARD, flexShrink: 0, marginTop: 4, perspective: 900 }}>
                            {/* 足元の魔法陣 */}
                            <div style={{ position: 'absolute', left: '50%', top: '96%', width: '170%', aspectRatio: '1 / 1', borderRadius: '50%', border: `2px solid ${GLOW[mb]}`, background: `repeating-conic-gradient(${GLOW[mb]}33 0 8deg, transparent 8deg 30deg)`, transform: 'translate(-50%, -50%) rotateX(68deg)', animation: 'ct-circle 9s linear infinite' }} />
                            <div ref={cardRef} style={{ position: 'absolute', inset: 0, transition: phase === 'fly' ? 'transform .5s cubic-bezier(.5,0,.3,1), opacity .5s ease' : undefined, transform: fly ? `translate(${fly.x}px, ${fly.y}px) scale(${fly.s})` : undefined, opacity: fly ? 0.2 : 1, zIndex: 3 }}>
                                <div key={`sh${shake}`} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', animation: phase === 'shake' ? 'ct-wobble .4s ease-in-out' : undefined }}>
                                    <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', animation: phase === 'fled' ? 'ct-flee .9s ease-in .25s forwards' : 'ct-enter .9s cubic-bezier(.2,.8,.3,1) backwards' }}>
                                        {/* つかまえたあとの光(札のうしろで明滅する) */}
                                        {phase === 'caught' && <div style={{ position: 'absolute', inset: '-8%', borderRadius: '8%', background: `radial-gradient(ellipse, ${GLOW[mb]} 0%, transparent 70%)`, animation: 'ct-pulse 1.4s ease-in-out infinite' }} />}
                                        <div style={{ position: 'absolute', inset: 0, borderRadius: '5%', backfaceVisibility: 'hidden', boxShadow: `0 0 30px 6px ${GLOW[mb]}, 0 18px 40px rgba(0,0,0,.6)` }}><Face w={meet.w} bi={mb} word={false} /></div>
                                        <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}><Back bi={mb} /></div>
                                    </div>
                                </div>
                                {/* 金の糸が巻く */}
                                {(phase === 'throw' || phase === 'shake' || phase === 'caught') && (
                                    <svg viewBox="0 0 240 340" style={{ position: 'absolute', inset: '-6%', width: '112%', height: '112%', overflow: 'visible', pointerEvents: 'none' }}>
                                        <defs><linearGradient id="ct-gold" x1="0" x2="1"><stop offset="0" stopColor="#B8941E" /><stop offset=".5" stopColor="#FFF6C8" /><stop offset="1" stopColor="#F6C85F" /></linearGradient></defs>
                                        {[60, 130, 200, 270].map((y, k) => <ellipse key={y} cx="120" cy={y} rx="132" ry="26" fill="none" stroke="url(#ct-gold)" strokeWidth="5" strokeLinecap="round" strokeDasharray="1000" transform={`rotate(${k % 2 ? 9 : -9} 120 ${y})`} style={{ animation: `ct-thread .5s ease-out ${k * 0.08}s backwards` }} />)}
                                    </svg>
                                )}
                            </div>
                            {/* つかまえた: 光がはじける */}
                            {phase === 'caught' && <>
                                <div style={{ position: 'absolute', left: '50%', top: '50%', width: '120%', aspectRatio: '1 / 1', borderRadius: '50%', border: '6px solid #FFF6C8', animation: 'ct-shock .7s ease-out forwards', pointerEvents: 'none', zIndex: 4 }} />
                                {Array.from({ length: 26 }, (_, k) => <span key={k} style={{ position: 'absolute', left: '50%', top: '50%', width: k % 3 ? 7 : 11, height: k % 3 ? 7 : 11, background: k % 2 ? '#FFF6C8' : GLOW[mb], clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)', ['--a' as string]: `${k * 13.85}deg`, ['--d' as string]: `${-(130 + (k % 5) * 34)}px`, animation: `ct-burst ${0.8 + (k % 4) * 0.12}s ease-out forwards`, pointerEvents: 'none', zIndex: 4 }} />)}
                                <div style={{ position: 'absolute', left: '-30%', right: '-30%', top: '34%', textAlign: 'center', zIndex: 5, pointerEvents: 'none' }}>
                                    <span data-catch-stamp style={{ display: 'inline-block', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(26px, 8vw, 42px)', letterSpacing: 4, color: '#FFF6C8', border: '4px solid #FFF6C8', borderRadius: 12, padding: '2px 16px', background: 'rgba(120,20,30,0.82)', textShadow: '0 2px 0 #5B0F1F', boxShadow: '0 0 30px rgba(246,200,95,0.9)', animation: 'ct-stamp .5s cubic-bezier(.2,.9,.3,1.2) both' }}>つかまえた</span>
                                </div>
                            </>}
                            {/* 逃げた: 赤い線 */}
                            {phase === 'fled' && <div style={{ position: 'absolute', left: '50%', top: '50%', width: '190%', height: 7, borderRadius: 4, background: 'linear-gradient(90deg, transparent, #FB7185, #fff, #E11D48, transparent)', animation: 'ct-slash .4s ease-out forwards', pointerEvents: 'none', zIndex: 4 }} />}
                        </div>

                        {/* 言葉 */}
                        <div data-catch-word style={{ marginTop: 12, minHeight: 50, fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 9vw, 46px)', lineHeight: 1.1, letterSpacing: 1, color: '#FFF6C8', textShadow: '0 3px 0 rgba(0,0,0,0.6), 0 0 22px rgba(246,200,95,0.5)', flexShrink: 0 }}>
                            {asked && [...meet.w.w].map((ch, k) => <span key={k} style={{ display: 'inline-block', whiteSpace: 'pre', animation: `ct-letter .28s ease-out ${k * 0.045}s backwards` }}>{ch}</span>)}
                        </div>

                        {phase === 'ask' && (
                            <div style={{ width: '100%', maxWidth: 460, animation: 'ct-rise .35s ease-out .15s backwards' }}>
                                <div style={{ textAlign: 'center' }}><button onClick={() => say(meet.w.id)} style={{ border: '1.5px solid #D4AF37', background: 'rgba(8,6,2,0.6)', color: '#FFF2A8', fontWeight: 800, fontSize: 13, borderRadius: 999, padding: '4px 16px', cursor: 'pointer' }}>もう1回聞く</button></div>
                                <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                                    {meet.opts.map((o, k) => <button key={o} className="ct-opt" data-catch-opt={o === meet.w.ja ? 'right' : 'wrong'} onClick={() => answer(o)} style={{ minHeight: 54, padding: '9px 14px', borderRadius: 14, cursor: 'pointer', color: '#FFFDF2', fontSize: 17, fontWeight: 900, border: '2px solid #D4AF37', background: 'linear-gradient(180deg, rgba(60,44,12,0.96), rgba(24,17,5,0.98))', boxShadow: '0 8px 18px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,242,168,0.16)', animation: `ct-rise .3s ease-out ${0.2 + k * 0.07}s backwards` }}>{o}</button>)}
                                </div>
                                <div style={{ textAlign: 'center' }}><button data-catch-leave onClick={() => setMeet(null)} style={{ marginTop: 10, border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.6)', textDecoration: 'underline', fontSize: 13, cursor: 'pointer' }}>やめて戻る</button></div>
                            </div>
                        )}
                        {(phase === 'throw' || phase === 'shake') && <div style={{ height: 60, display: 'flex', alignItems: 'center', gap: 10 }}>{[1, 2, 3].map(k => <span key={k} style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #F6C85F', background: shake >= k ? '#F6C85F' : 'transparent' }} />)}</div>}
                        {result && (
                            <div data-catch-result={phase} style={{ width: '100%', maxWidth: 480, textAlign: 'center', animation: `ct-rise .35s ease-out ${phase === 'caught' ? 0.55 : 0.9}s backwards` }}>
                                {phase === 'fled' && <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: '#FB7185' }}>逃げた</div>}
                                <div style={{ fontSize: 19, fontWeight: 900, color: '#6EE7B7', marginTop: 2 }}>＝ {meet.w.ja}</div>
                                <div style={{ ...plate, marginTop: 8, padding: '9px 14px', textAlign: 'left' }}>
                                    <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 15, lineHeight: 1.55, color: '#FFFDF2' }}>{meet.w.l}</div>
                                    <div style={{ fontSize: 13, lineHeight: 1.55, color: '#D8CBA0', marginTop: 3 }}>{meet.w.lj}</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#D8CBA0', marginTop: 6 }}>{phase === 'caught' ? `図鑑 ${gotN} / ${words.length}` : '次の入れ替わりで、また出てくる。'}</div>
                                <button data-catch-next className="ct-opt" onClick={close} style={{ ...big, marginTop: 8, width: '100%', fontSize: 21, padding: '12px 0', letterSpacing: 3 }}>{phase === 'caught' ? '図鑑に入れる' : '街へ戻る'}</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 図鑑 */}
            {zukan && (
                <div data-catch-book style={{ position: 'fixed', inset: 0, zIndex: 30, background: 'radial-gradient(ellipse at 50% 0%, #2a1f0a 0%, #0c0803 60%)', overflowY: 'auto' }}>
                    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '12px 12px 60px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <button data-catch-book-close onClick={() => { setZukan(false); setDetail(null); }} style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 13, padding: '6px 14px', cursor: 'pointer' }}>‹ 街へ</button>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 3, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>図鑑</div>
                            <div style={{ marginLeft: 'auto', fontFamily: serif, fontWeight: 900, fontSize: 22, color: '#fff' }}>{gotN} <span style={{ fontSize: 13, color: '#F6C85F' }}>/ {words.length}</span></div>
                        </div>
                        <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.14)', overflow: 'hidden', marginTop: 8 }}><div style={{ width: `${(gotN / words.length) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #F6C85F, #FFF6C8)' }} /></div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                            {BANDS.map((b, i) => { const all = words.filter(w => w.b === b), n = all.filter(w => has(w.id)).length;
                                return <button key={b} onClick={() => setBand(i)} style={{ border: `1.5px solid ${GLOW[i]}`, background: band === i ? GLOW[i] : 'rgba(8,6,2,0.6)', color: band === i ? '#14101F' : GLOW[i], fontWeight: 900, fontSize: 13, borderRadius: 999, padding: '5px 12px', cursor: 'pointer' }}>{b}　{n} / {all.length}</button>; })}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(78px, 1fr))', gap: 8, marginTop: 12 }}>
                            {words.filter(w => w.b === BANDS[band]).map((w, i) => has(w.id) ? (
                                <button key={w.id} data-book-got={w.id} onClick={() => { setDetail(w); say(w.id); }} style={{ position: 'relative', aspectRatio: CARD, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 6, boxShadow: `0 0 12px 1px ${GLOW[band]}99, 0 6px 10px rgba(0,0,0,0.5)` }}><Face w={w} bi={band} small /></button>
                            ) : (
                                <div key={w.id} style={{ position: 'relative', aspectRatio: CARD }}>
                                    <Back bi={band} dim />
                                    <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontWeight: 900, fontSize: 13, color: 'rgba(255,246,200,0.55)', textShadow: '0 1px 3px #000' }}>{i + 1}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    {detail && (
                        <div data-book-detail onClick={() => setDetail(null)} style={{ position: 'fixed', inset: 0, zIndex: 31, background: 'rgba(6,4,2,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
                            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
                                <div style={{ position: 'relative', width: 'min(56vw, 240px)', aspectRatio: CARD, margin: '0 auto', borderRadius: '5%', boxShadow: `0 0 30px 6px ${GLOW[bandIdx(detail)]}, 0 18px 40px rgba(0,0,0,.6)` }}><Face w={detail} bi={bandIdx(detail)} /></div>
                                <div style={{ fontSize: 18, fontWeight: 900, color: '#6EE7B7', marginTop: 10 }}>{detail.ja}</div>
                                <div style={{ ...plate, marginTop: 8, padding: '10px 14px', textAlign: 'left' }}>
                                    <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 15.5, lineHeight: 1.6, color: '#FFFDF2' }}>{detail.l}</div>
                                    <div style={{ fontSize: 13.5, lineHeight: 1.6, color: '#D8CBA0', marginTop: 4 }}>{detail.lj}</div>
                                </div>
                                <button onClick={() => setDetail(null)} style={{ ...plate, marginTop: 12, color: '#FFF2A8', fontWeight: 900, fontSize: 15, padding: '9px 26px', cursor: 'pointer' }}>閉じる</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>,
        document.body,
    );
}
