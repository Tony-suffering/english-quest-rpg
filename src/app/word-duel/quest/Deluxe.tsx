'use client';
/* eslint-disable @next/next/no-img-element */

/**
 * 節目の場面(2026-12-23)。本人「進化演出とか、勝利後演出とか ひとつづつデラックスにして、絶対に飽きさせない 次のステージに行きたいと思わせる」
 * 「レベルアップとか言葉がどんどん増えている感じとかもちゃんとやらないと」。
 * EvoScene 進化 / WinScene 勝利のあと / BadgeScene バッジ / LandScene 新しい土地 / WordLvScene ことばLv。
 * どれも画面いっぱい・一度に見せるのは1つだけ・最後の一拍は「次」を影で見せる。
 * 粒は自分の canvas に描く。Fx の粒は途中で止められず、場面を閉じたあとに画面の隅へ残るため。
 * 音は自分の時計で1つずつ鳴らす(先の予約をしないので、閉じたら続きは鳴らない)。
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { fxEl, shake, type FxEl } from './Fx';
import { snd } from './FxSound';
import { kitOf } from './MonKit';

export type DxMon = { id: string; name: string; img: string; color: string; el: string };
export type EvoSceneProps = { from: DxMon; to: DxMon; nextStage: { img: string } | null; lv: number; nextLv?: number | null; onDone: () => void };
export type WinRow = { id: string; name: string; img: string; color: string; lv0: number; lv1: number; /** 次のLvまでの割合 0〜1 */ p0: number; p1: number; add: number; fought: boolean; evo?: { name: string; img: string }; move?: string };
export type WinWord = { w: string; j: string; k: 'new' | 'again' | 'ok' | 'miss' };
export type WinSceneProps = { rows: WinRow[]; words: WinWord[]; exp: number; total: number; totalBefore: number; of?: number; next: { text: string; img?: string; shadow?: boolean } | null; onDone: () => void };
export type BadgeSceneProps = { badge: { name: string; img: string }; all: { img: string; got: boolean }[]; landName: string; nextLand: { name: string; bg: string; shadow?: string } | null; onDone: () => void };
export type LandSceneProps = { no: number | string; name: string; bg: string; shadow?: string; line: string; onDone: () => void };
export type WordLvSceneProps = { from: number; to: number; all: number; title: string; /** 覚えた英語。古い順、最後が いま増えた言葉 */ sample: string[]; onDone: () => void };

const GOLD = '#F6C85F', serif = '"Yu Mincho","Hiragino Mincho ProN",Georgia,serif', impact = '"Arial Black", Impact, Arial, sans-serif';
const calm = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const short = (j: string) => j.split(/[、,;；（(]/)[0];
/** 1行に必ず入る字の大きさ。w = 使ってよい幅(vw)、px = 上限 */
const fit = (t: string, w: number, px: number, h = 99) => { const n = [...t].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1.08 : .66), 0); return `min(${(w / Math.max(1, n)).toFixed(2)}vw, ${px}px, ${h}vh)`; };
const vars = (o: Record<string, string | number>) => o as unknown as CSSProperties;

// ── 粒 ──────────────────────────────────────────
type Kind = 'glow' | 'spark' | 'leaf' | 'gem' | 'bit';
type P = { x: number; y: number; vx: number; vy: number; t: number; life: number; s: number; g: number; drag: number; c: string; k: Kind; r: number; w: number; a: number };
type Emit = { x: number; y: number; n: number; c: string[]; v?: [number, number]; ang?: [number, number]; life?: [number, number]; s?: [number, number]; g?: number; drag?: number; k?: Kind; sx?: number; sy?: number; a?: number };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
class Sparks {
    private ps: P[] = []; private rings: { x: number; y: number; r: number; c: string; t: number; life: number; w: number; f: number }[] = []; private raf = 0; private last = 0; private c: CanvasRenderingContext2D | null; private sp = new Map<string, HTMLCanvasElement>(); W = 0; H = 0; private d = 1;
    constructor(private cv: HTMLCanvasElement) { this.c = cv.getContext('2d'); this.size(); }
    size = () => { this.d = Math.min(2, window.devicePixelRatio || 1); this.W = this.cv.clientWidth || window.innerWidth; this.H = this.cv.clientHeight || window.innerHeight; this.cv.width = this.W * this.d; this.cv.height = this.H * this.d; };
    private sprite(c: string) { let s = this.sp.get(c); if (!s) { s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'); if (x) { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); const h = c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c; g.addColorStop(.18, `${h}cc`); g.addColorStop(.5, `${h}33`); g.addColorStop(1, `${h}00`);   /* 透明な黒へ落とすと ふちが黒ずむので、同じ色のまま薄くする */ x.fillStyle = g; x.fillRect(0, 0, 64, 64); } this.sp.set(c, s); } return s; }
    emit(o: Emit) {
        const v = o.v || [40, 200], an = o.ang || [0, 360], li = o.life || [.5, 1], s = o.s || [3, 7];
        for (let i = 0; i < o.n && this.ps.length < 900; i++) { const a = rnd(an[0], an[1]) * Math.PI / 180, sp = rnd(v[0], v[1]); this.ps.push({ x: o.x + rnd(-1, 1) * (o.sx || 0), y: o.y + rnd(-1, 1) * (o.sy || 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: rnd(li[0], li[1]), s: rnd(s[0], s[1]), g: o.g || 0, drag: o.drag ?? .98, c: o.c[i % o.c.length], k: o.k || 'glow', r: rnd(0, 6.28), w: rnd(-5, 5), a: o.a ?? 1 }); }
        this.go();
    }
    ring(x: number, y: number, r: number, c: string, life = .5, w = 6, f = 1) { this.rings.push({ x, y, r, c, t: 0, life, w, f }); this.go(); }
    private go() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }
    private tick = (now: number) => {
        const c = this.c; this.raf = 0; if (!c) return; const dt = Math.max(0, Math.min(.05, (now - this.last) / 1000)); this.last = now;
        c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.W, this.H);
        for (const p of this.ps) {
            p.t += dt; if (p.t >= p.life) continue; const q = Math.pow(p.drag, dt * 60); p.vx *= q; p.vy = p.vy * q + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
            const k = p.t / p.life, al = Math.min(1, k * 8) * (k > .55 ? (1 - k) / .45 : 1) * p.a; c.globalAlpha = Math.max(0, al);
            if (p.k === 'glow') { c.globalCompositeOperation = 'lighter'; const s = p.s * 2.4; c.drawImage(this.sprite(p.c), p.x - s, p.y - s, s * 2, s * 2); }
            else if (p.k === 'spark') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = p.c; c.lineWidth = p.s * .5; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); c.stroke(); }
            else { c.globalCompositeOperation = 'source-over'; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, p.k === 'gem' ? 1 : .35 + .65 * Math.abs(Math.cos(p.r * 1.3))); c.fillStyle = p.c; c.beginPath();
                if (p.k === 'leaf') { c.moveTo(-p.s, 0); c.quadraticCurveTo(0, -p.s, p.s, 0); c.quadraticCurveTo(0, p.s, -p.s, 0); } else if (p.k === 'gem') { c.moveTo(0, -p.s); c.lineTo(p.s * .5, 0); c.lineTo(0, p.s); c.lineTo(-p.s * .5, 0); } else c.rect(-p.s * .5, -p.s * .7, p.s, p.s * 1.4);
                c.fill(); c.restore(); }
        }
        c.globalCompositeOperation = 'lighter';
        for (const r of this.rings) { r.t += dt; const k = Math.min(1, r.t / r.life), e = 1 - Math.pow(1 - k, 3); c.globalAlpha = 1 - k; c.strokeStyle = r.c; c.lineWidth = r.w * (1 - k) + .5; c.beginPath(); c.ellipse(r.x, r.y, r.r * e, r.r * e * r.f, 0, 0, 6.29); c.stroke(); }
        c.globalAlpha = 1; this.ps = this.ps.filter(p => p.t < p.life); this.rings = this.rings.filter(r => r.t < r.life);
        if (this.ps.length || this.rings.length) this.raf = requestAnimationFrame(this.tick);
    };
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.ps = []; this.rings = []; }
}

// ── 場面の土台 ──────────────────────────────────────
type Stage = { root: RefObject<HTMLDivElement | null>; cv: RefObject<HTMLCanvasElement | null>; at: (ms: number, f: () => void) => void; every: (ms: number, f: () => void) => void; clear: () => void; fx: (f: (s: Sparks) => void) => void; box: (sel: string) => { x: number; y: number; w: number; h: number }; end: () => void };
/** 時計・粒・終わりを1か所で持つ。消えるときに全部止める。end は1回だけ呼ばれる */
function useStage(onDone: () => void): Stage {
    const root = useRef<HTMLDivElement | null>(null), cv = useRef<HTMLCanvasElement | null>(null), eng = useRef<Sparks | null>(null), ids = useRef<number[]>([]), done = useRef(false), cb = useRef(onDone);
    useEffect(() => { cb.current = onDone; }, [onDone]);
    const at = useCallback((ms: number, f: () => void) => { ids.current.push(window.setTimeout(f, ms)); }, []);
    const every = useCallback((ms: number, f: () => void) => { ids.current.push(window.setInterval(f, ms)); }, []);
    const clear = useCallback(() => { ids.current.forEach(i => { window.clearTimeout(i); window.clearInterval(i); }); ids.current = []; }, []);
    const fx = useCallback((f: (s: Sparks) => void) => { if (eng.current && !calm()) f(eng.current); }, []);
    const box = useCallback((sel: string) => { const r = root.current?.querySelector(sel)?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : { x: window.innerWidth / 2, y: window.innerHeight * .42, w: 200, h: 200 }; }, []);
    const end = useCallback(() => { if (done.current) return; done.current = true; clear(); cb.current(); }, [clear]);
    useEffect(() => {
        const s = cv.current ? new Sparks(cv.current) : null; eng.current = s; const re = () => s?.size(); window.addEventListener('resize', re);
        return () => { window.removeEventListener('resize', re); clear(); s?.stop(); eng.current = null; };
    }, [clear]);
    return { root, cv, at, every, clear, fx, box, end };
}
/** さわる・Enter・Space で進む。開いてすぐの0.35秒は、前の画面の連打を拾わない */
function useTap(f: () => void) {
    const t0 = useRef(0), g = useRef(f); useEffect(() => { g.current = f; });
    const tap = useCallback(() => { if (performance.now() - t0.current > 350) g.current(); }, []);
    useEffect(() => {
        t0.current = performance.now();
        const k = (e: KeyboardEvent) => { if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); e.stopPropagation(); tap(); };
        window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true);
    }, [tap]);
    return tap;
}
function Shell({ s, id, tap, children, style, step }: { s: Stage; id: string; tap: () => void; children: ReactNode; style?: CSSProperties; step?: string }) {
    return <div ref={s.root} lang="ja" data-dx={id} data-dx-step={step} data-own-sfx onClick={tap} className="dl" style={style}><style>{DELUXE_CSS}</style>{children}<canvas ref={s.cv} aria-hidden className="dl-cv" /></div>;
}
const Go = ({ on, children }: { on: () => void; children: ReactNode }) => <div className="dl-foot"><button data-dx-go className="dl-go" onClick={e => { e.stopPropagation(); snd('ok'); on(); }}>{children}</button></div>;
/** 1文字ずつ たたきつける */
const Slam = ({ t, d = 0, gap = 55, style }: { t: string; d?: number; gap?: number; style?: CSSProperties }) => <b className="dl-slam" style={style} aria-label={t}>{[...t].map((c, i) => <i key={i} aria-hidden style={{ animationDelay: `${d + i * gap}ms` }}>{c}</i>)}</b>;
/** 影で立つ「次」。後ろから光らせて、黒い形だけ見せる */
const Shadow = ({ img, c, style }: { img: string; c: string; style?: CSSProperties }) => <div className="dl-shadow" style={{ ...vars({ '--c': c }), ...style }}><i /><img src={img} alt="" /></div>;

const RISE: Record<FxEl, boolean> = { fire: true, water: true, dark: true, spirit: true, light: true, poison: true, thunder: true, grass: false, ice: false, earth: false, sky: false };
const BIT: Partial<Record<FxEl, Kind>> = { grass: 'leaf', sky: 'leaf', ice: 'gem', earth: 'gem', thunder: 'spark' };
/** その子の空気。奥は小さく、手前は大きくぼけて流れる */
const air = (s: Sparks, el: FxEl, c: string, near = false) => { const up = RISE[el], k = BIT[el] || 'glow'; s.emit({ x: s.W / 2, sx: s.W * .6, y: up ? s.H * 1.03 : -20, n: near ? 1 : 3, c: [c, '#FFF6C8', c], v: near ? [120, 260] : [50, 190], ang: up ? [255, 285] : [70, 115], life: [2.4, 4.6], s: near ? [26, 54] : k === 'glow' ? [2, 6] : [5, 12], drag: 1, k: near ? 'glow' : k, a: near ? .3 : .9 }); };
const blast = (s: Sparks, x: number, y: number, c: string, p = 1) => {
    s.ring(x, y, 260 * p, '#fff', .6, 14); s.ring(x, y, 420 * p, c, .85, 8);
    s.emit({ x, y, n: Math.round(80 * p), c: ['#fff', GOLD, c], v: [260, 1250 * p], life: [.4, 1.1], s: [2.5, 7], g: 420, drag: .955, k: 'spark' });
    s.emit({ x, y, n: Math.round(26 * p), c: [c, GOLD], v: [420, 1300 * p], life: [.5, 1.2], s: [4, 13], drag: .93, a: .8 });
};
const flakes = (s: Sparks, c: string, n = 60) => { for (const x of [0, s.W]) s.emit({ x, y: s.H * .72, n, c: [GOLD, '#FFF6C8', c, '#fff'], v: [420, 1150], ang: x ? [205, 262] : [278, 335], life: [1.2, 2.4], s: [5, 10], g: 760, drag: .972, k: 'bit' }); };

// ── 1. 進化 ─────────────────────────────────────────
/** 画面いっぱいの絵がある子と、縦の画面で顔が入る位置 */
const CUT: Record<string, string> = { m002: '72%', m003: '62%', m005: '29%', m006: '30%', m008: '41%', m009: '50%' };
export function EvoScene({ from, to, nextStage, lv, nextLv, onDone }: EvoSceneProps) {
    const s = useStage(onDone), { at, every, clear, fx, box, end } = s, [ph, setPh] = useState<'calm' | 'shift' | 'white' | 'show' | 'next'>('calm'), [go, setGo] = useState(false), [cut, setCut] = useState(!!CUT[to.id]);
    const a = useRef<HTMLImageElement | null>(null), b = useRef<HTMLImageElement | null>(null), wrap = useRef<HTMLDivElement | null>(null);
    const el = fxEl(to.el), c = to.color, sig = kitOf(to.id)?.sig, cutSrc = `/duel/first/cut-${to.id}.webp?v=2`, tease = !!nextStage;
    const teaseNow = useCallback(() => { clear(); setPh('next'); snd('rumble', 0, { vol: .7 }); every(260, () => fx(f => air(f, el, c))); at(850, () => { snd('summon', 0, { vol: .6, rate: .8 }); setGo(true); }); }, [clear, every, fx, at, el, c]);
    const show = useCallback(() => {
        clear(); setPh('show'); snd('crit'); snd('kill', 0, { vol: .7 }); shake(s.root.current, 3);
        fx(f => { blast(f, f.W / 2, f.H * .42, c, 1.5); }); every(130, () => fx(f => air(f, el, c))); every(420, () => fx(f => air(f, el, c, true)));
        at(420, () => { snd('stomp'); shake(s.root.current, 1.4); fx(f => { const p = box('.dl-evoname'); f.ring(p.x, p.y, f.W * .5, GOLD, .6, 8, .3); f.emit({ x: p.x, y: p.y, sx: p.w * .4, n: 40, c: [GOLD, '#fff', c], v: [120, 620], ang: [200, 340], g: 700, life: [.4, .9], k: 'spark' }); }); });
        if (sig) at(1050, () => snd('cutin', 0, { vol: .7 }));
        if (tease) at(3300, teaseNow); else at(1700, () => { setGo(true); fx(f => flakes(f, c)); snd('chime'); });
    }, [clear, every, fx, at, box, el, c, sig, tease, teaseNow, s.root]);
    const white = useCallback(() => { clear(); setPh('white'); at(430, show); }, [clear, at, show]);
    useEffect(() => {
        for (const u of [to.img, nextStage?.img, CUT[to.id] ? cutSrc : undefined]) if (u) { const i = new Image(); i.src = u; }
        const soft = calm();
        at(1000, () => { setPh('shift'); snd('evolve'); });
        if (soft) { at(2000, () => { if (a.current && b.current) { a.current.style.opacity = '0'; b.current.style.opacity = '1'; } }); at(2700, show); return; }
        // 光が集まる。だんだん速く、多く
        for (let t = 1000; t < 3350; t += 55) at(t, () => fx(f => { const p = box('.dl-morph'), k = (t - 1000) / 2350; for (let i = 0; i < 2 + k * 7; i++) { const an = Math.random() * 6.28, d = p.w * rnd(.8, 1.5); f.emit({ x: p.x + Math.cos(an) * d, y: p.y + Math.sin(an) * d, n: 1, c: [i % 3 ? c : '#fff'], v: [d * 2.2, d * 2.6], ang: [an * 57.3 + 194, an * 57.3 + 194], life: [.32, .42], s: [2, 5], drag: 1, k: 'spark' }); } }));
        // 前の形と新しい形が入れ替わる。間はどんどん短く
        let t = 1500, gap = 380, on = false, n = 0;
        while (t < 3300) { on = !on; const v = on, g = gap, k = n++; at(t, () => { if (!a.current || !b.current) return; a.current.style.opacity = v ? '0' : '1'; b.current.style.opacity = v ? '1' : '0'; if (g > 70) snd('tick', 0, { vol: .5, rate: .7 + k * .07 }); if (v && g > 110) { wrap.current?.animate([{ scale: '1.14' }, { scale: '1' }], { duration: g, easing: 'ease-out' }); fx(f => { const p = box('.dl-morph'); f.ring(p.x, p.y, p.w * .9, c, .45, 5); }); } }); t += gap; gap = Math.max(46, gap * .84); }
        at(3340, white);
        // 場面は開いたときに1回だけ組む(途中で絵や色が差しかわることはない)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const tap = useTap(() => { if (ph === 'calm' || ph === 'shift') white(); else if (ph === 'white') return; else if (go) end(); else if (ph === 'show' && tease) teaseNow(); else setGo(true); });
    const art = ph === 'show' || ph === 'next';
    return (
        <Shell s={s} id="evo" step={ph} tap={tap} style={vars({ '--c': c })}>
            {!art && <><div className="dl-deep" /><div className={`dl-floor${ph === 'calm' ? '' : ' on'}`} />
                <div ref={wrap} className={`dl-morph ${ph}`}><img ref={a} src={from.img} alt="" /><img ref={b} src={to.img} alt="" style={{ opacity: 0 }} /></div>
                {ph === 'calm' && <p className="dl-say">{from.name}の ようすが……</p>}</>}
            {ph === 'white' && <i className="dl-white" />}
            {art && <div className={`dl-art${ph === 'next' ? ' far' : ''}`}>
                {cut ? <img className="dl-cut" src={cutSrc} alt="" onError={() => setCut(false)} style={{ objectPosition: `${CUT[to.id]} 40%` }} /> : <><div className="dl-deep hot" /><i className="dl-rays" /><img className="dl-ghost" src={to.img} alt="" /><i className="dl-swirl" /><i className="dl-swirl b" /><img className="dl-mon" src={to.img} alt="" /></>}
                <i className="dl-speed" /><i className="dl-shade" />
            </div>}
            {/* 顔の大写しだけだと 体が見えない(本人 2026-12-23)。全身を前に立たせる */}
            {ph === 'show' && cut && <img data-evo-body src={to.img} alt="" style={{ position: 'absolute', left: '50%', top: '37%', width: 'min(62vw, 36vh)', height: 'min(62vw, 36vh)', objectFit: 'contain', translate: '-50% -50%', zIndex: 3, filter: 'drop-shadow(0 0 3px #fff) drop-shadow(0 0 26px var(--c)) drop-shadow(0 14px 12px rgba(0,0,0,.6))', animation: 'dl-bodyin .55s .75s cubic-bezier(.2,1.4,.4,1) both', pointerEvents: 'none' }} />}
            {ph === 'show' && <><i className="dl-flash" /><div className={`dl-evotext${tease ? '' : ' last'}`}>
                <span className="dl-evolv">Lv {lv}　進化</span>
                <div className="dl-evoname"><Slam t={to.name} d={330} gap={60} style={{ fontSize: fit(to.name, 88, 128, 15) }} /></div>
                {sig && <div className="dl-sig" style={{ fontSize: fit(sig, 70, 38) }}><i /><span>{sig}</span></div>}
            </div></>}
            {ph === 'next' && nextStage && <><Shadow img={nextStage.img} c={c} />{nextLv ? <p className="dl-tease" style={{ animationDelay: '.5s' }}><b>Lv {nextLv}</b> で、この姿へ</p> : null}</>}
            {go && <Go on={end}>{ph === 'next' ? 'つづける' : '旅を つづける'}</Go>}
        </Shell>);
}

// ── 2. 勝利 ─────────────────────────────────────────
export function WinScene({ rows, words, exp, total, totalBefore, of = 990, next, onDone }: WinSceneProps) {
    const s = useStage(onDone), { at, fx, box, end } = s;
    const up = rows.some(r => r.lv1 > r.lv0), gain = Math.max(0, total - totalBefore), brief = !up && !gain && !words.some(w => w.k === 'new');
    const [ph, setPh] = useState<'win' | 'words' | 'exp' | 'next'>('win'), [n, setN] = useState(totalBefore), [pop, setPop] = useState<Record<string, number>>({});
    const list = useRef<WinWord[]>([]); if (!list.current.length && words.length) { const o = { new: 0, again: 1, miss: 2, ok: 3 }; list.current = [...words].sort((x, y) => o[x.k] - o[y.k]).slice(0, 8); }
    const ws = list.current, gap = Math.min(130, 480 / Math.max(1, ws.length)), lead = rows.find(r => r.fought) || rows[0], c = lead?.color || GOLD, missed = ws.filter(w => w.k === 'miss');
    const tap = useTap(end);
    useEffect(() => {
        if (next?.img) { const i = new Image(); i.src = next.img; }
        const soft = calm(), q = <T extends HTMLElement>(sel: string) => s.root.current?.querySelector<T>(sel) || null;
        snd('super'); at(170, () => { snd('stomp', 0, { vol: .7 }); fx(f => { blast(f, f.W / 2, f.H * .2, c, brief ? .6 : 1); if (!brief) flakes(f, c, 34); }); if (!brief) shake(s.root.current, 1); });
        // 経験: 満ちて、あふれるたびに Lv が上がる
        const bars = (t0: number, dur: number) => rows.forEach((r, i) => {
            const a = r.lv0 + r.p0, z = Math.max(a, r.lv1 + r.p1), st = t0 + i * 90; let seen = r.lv0;
            const put = (v: number) => {
                const lv = Math.min(r.lv1, Math.floor(v + 1e-6)), bar = q<HTMLElement>(`[data-b="${i}"]`), num = q<HTMLElement>(`[data-l="${i}"]`);
                if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, v - lv))})`;
                if (lv > seen) { seen = lv; if (num) num.textContent = `${lv}`; setPop(p => ({ ...p, [i]: lv })); snd('level', 0, { vol: .75, rate: 1 + i * .12 + (lv - r.lv0 - 1) * .06 }); fx(f => { const p = box(`[data-m="${i}"]`); f.ring(p.x, p.y, p.w * 1.1, GOLD, .5, 8); f.emit({ x: p.x, y: p.y + p.h * .4, sx: p.w * .35, n: 34, c: [GOLD, '#fff', r.color], v: [220, 760], ang: [250, 290], life: [.4, .9], g: 500, k: 'spark' }); }); }
            };
            if (soft) { at(st, () => put(z)); return; }
            for (let k = 1; k <= 24; k++) at(st + dur * k / 24, () => put(a + (z - a) * (1 - Math.pow(1 - k / 24, 2))));
        });
        if (brief) { bars(220, 520); at(1250, end); return; }
        let t = 620;
        if (ws.length) {
            at(t, () => setPh('words')); let g = 0; const hits = ws.filter(w => w.k === 'new' || w.k === 'again').length;
            ws.forEach((w, i) => { at(t + 60 + i * gap, () => snd('tick', 0, { vol: .5, rate: 1 + i * .05 })); if (w.k === 'miss') return;
                at(t + 60 + i * gap + 610, () => { fx(f => { const p = box('[data-count]'); f.ring(p.x, p.y, 90, w.k === 'ok' ? '#fff' : GOLD, .35, 4); if (w.k !== 'ok') f.emit({ x: p.x, y: p.y, n: 14, c: [GOLD, '#fff'], v: [120, 480], life: [.3, .6], k: 'spark' }); }); if (w.k === 'ok') return; g++; const v = totalBefore + Math.round(gain * g / hits); setN(v); snd('chime', 0, { vol: .7, rate: 1 + g * .07 }); }); });
            t += 60 + (ws.length - 1) * gap + 690; at(t - 60, () => setN(total));
        } else setN(total);
        at(t, () => setPh('exp')); bars(t + 40, up ? 480 : 340); t += up ? 830 : 500;
        if (next) { at(t, () => { setPh('next'); snd('whoosh-l', 0, { vol: .6 }); snd('summon', 0, { vol: .45, rate: .85 }); }); t += 950; }
        at(Math.max(t, 2300), end);
        // 開いたときに1回だけ組む
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const k = rows.length, big = k <= 3;
    return (
        <Shell s={s} id="win" step={ph} tap={tap} style={vars({ '--c': c })}>
            <div className="dl-deep hot" /><i className="dl-rays" /><i className="dl-shade" />
            {(ph === 'win' || ph === 'exp') && <div className={`dl-win${ph === 'exp' ? ' up' : ''}`}><Slam t="勝利" gap={110} d={60} style={{ fontSize: 'min(30vw, 24vh, 210px)' }} />{(brief || ph === 'exp') && <span className="dl-exp">経験 +{exp}</span>}</div>}
            {ph === 'words' && <>
                <div data-count className="dl-count"><b key={n} className={n > totalBefore ? 'hit' : ''}>{n}</b><span>/ {of}</span><i style={{ transform: `scaleX(${Math.min(1, n / of)})` }} /></div>
                <div className="dl-cloud">{ws.map((w, i) => <div key={i} data-k={w.k} style={vars({ '--dx': i === ws.length - 1 && i % 2 === 0 ? '0vw' : i % 2 ? '-22vw' : '22vw', '--dy': `${-20 - Math.floor(i / 2) * 9}vh`, animationDelay: `${60 + i * gap}ms`, gridColumn: i === ws.length - 1 && i % 2 === 0 ? '1 / 3' : 'auto' })}><b style={{ fontSize: fit(w.w, 40, 38) }}>{w.w}</b><small>{short(w.j)}</small></div>)}</div></>}
            <div className={`dl-team ${ph}${big ? '' : ' many'}`}>{rows.map((r, i) => <div key={r.id + i} className="dl-tm" style={vars({ '--c': r.color, zIndex: big && r === lead ? 2 : pop[i] ? 3 : 1, '--b': big ? (r === lead ? [70, 40, 33] : [70, 40, 26])[k - 1] + 'vw' : '26vw', margin: big && k > 1 ? '0 max(-7vw, -30px)' : 0, order: big && k === 3 ? [1, 0, 2][i] : i, '--h': big ? (r === lead ? 1 : .8) : .62, '--w': `${big ? (r === lead ? [82, 58, 58] : [82, 46, 35])[k - 1] : 29}vw`, '--d': `${i * 80}ms` })}>
                <div className="dl-tmon">
                    <img data-m={i} src={r.img} alt="" className={pop[i] && r.evo ? 'evo' : ''} style={{ animationDelay: `${i * 80}ms, ${430 + i * 80}ms` }} />
                    {pop[i] ? <div key={pop[i]} className="dl-pop"><small>LEVEL UP</small><b>{pop[i]}</b></div> : null}
                </div>
                <div className="dl-bar" style={{ opacity: brief || ph === 'exp' ? 1 : 0 }}><span>Lv<b data-l={i}>{r.lv0}</b></span><i><u data-b={i} style={{ transform: `scaleX(${r.p0})` }} /></i></div>
                {r.move && pop[i] ? <span className="dl-move">{r.move}</span> : null}
            </div>)}</div>
            {brief && missed.length > 0 && <div className="dl-again">{missed.slice(0, 2).map((w, i) => <span key={i}><b>{w.w}</b>{short(w.j)}</span>)}</div>}
            {ph === 'next' && next && <div className="dl-goal"><div className="dl-deep" />{next.img && (next.shadow ? <Shadow img={next.img} c={c} /> : <><i className="dl-rays" /><img className="dl-prize" src={next.img} alt="" /></>)}<p className="dl-tease">{next.text}</p></div>}
            <button data-dx-go aria-label="つづける" className="dl-all" onClick={e => { e.stopPropagation(); tap(); }} />
        </Shell>);
}

// ── 3. バッジ ────────────────────────────────────────
const CRACK = [[50, 0], [44, 9], [55, 19], [46, 31], [58, 42], [43, 53], [54, 64], [45, 76], [56, 88], [49, 100]];
const half = (left: boolean) => `polygon(${left ? '-10% 0' : '110% 0'}, ${CRACK.map(([x, y]) => `${x}% ${y}%`).join(', ')}, ${left ? '-10% 100%' : '110% 100%'})`;
export function BadgeScene({ badge, all, landName, nextLand, onDone }: BadgeSceneProps) {
    const s = useStage(onDone), { at, every, clear, fx, box, end } = s, [ph, setPh] = useState<'come' | 'slot' | 'crack' | 'open'>('come'), [lit, setLit] = useState(false), [go, setGo] = useState(false);
    const mine = Math.max(0, all.findIndex(x => x.img === badge.img)), full = all.length > 0 && all.every((x, i) => x.got || i === mine);
    const open = useCallback(() => {
        clear(); setLit(true); setPh('open'); snd('shatter'); snd('whoosh-l', 0, { vol: .8 }); shake(s.root.current, 2);
        fx(f => { for (const [x, y] of CRACK) f.emit({ x: f.W * x / 100, y: f.H * y / 100, n: 13, c: ['#fff', GOLD, '#FFF6C8'], v: [160, 900], life: [.4, 1.1], g: 300, k: 'spark' }); });
        at(700, () => snd('rumble', 0, { vol: .7 })); every(200, () => fx(f => f.emit({ x: f.W / 2, sx: f.W * .6, y: f.H * 1.02, n: 2, c: [GOLD, '#fff'], v: [50, 170], ang: [260, 280], life: [2, 4], s: [2, 5], drag: 1 })));
        at(1500, () => { snd('stomp', 0, { vol: .7 }); setGo(true); if (!nextLand) fx(f => flakes(f, GOLD, 70)); });
    }, [clear, fx, at, every, nextLand, s.root]);
    useEffect(() => {
        if (nextLand) for (const u of [nextLand.bg, nextLand.shadow]) if (u) { const i = new Image(); i.src = u; }
        snd('whoosh-l');
        at(560, () => { snd('stomp'); snd('crit', 0, { vol: .6 }); shake(s.root.current, 2.4); fx(f => { const p = box('.dl-badge'); blast(f, p.x, p.y, GOLD, 1.2); }); });
        at(1050, () => { snd('super', 0, { vol: .6 }); });
        at(2000, () => {
            setPh('slot'); snd('whoosh', 0, { vol: .7 }); const p = box('.dl-badge'), q = box(`[data-slot="${mine}"]`), g = s.root.current?.querySelector<HTMLElement>('.dl-fly'); if (g && !calm()) g.animate([{ opacity: 1, transform: `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(1)` }, { opacity: 1, transform: `translate(${q.x}px,${q.y}px) translate(-50%,-50%) scale(${q.w / Math.max(1, p.w)})` }], { duration: 380, easing: 'cubic-bezier(.6,0,.9,.6)' });
        });
        at(2370, () => { setLit(true); snd('chime'); fx(f => { const q = box(`[data-slot="${mine}"]`); f.ring(q.x, q.y, 90, GOLD, .5, 7); f.emit({ x: q.x, y: q.y, n: 36, c: [GOLD, '#fff'], v: [100, 460], life: [.4, .9], k: 'spark' }); }); });
        at(3150, () => { setPh('crack'); snd('charge'); }); at(3750, open);
        // 開いたときに1回だけ組む
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const tap = useTap(() => { if (ph !== 'open') open(); else if (go) end(); });
    const front = (still: boolean) => <div className={`dl-front${still ? ' still' : ''}`}>
        <div className="dl-deep hot" /><i className="dl-rays" />
        <span className="dl-bland">{landName}</span>
        <img className="dl-badge" src={badge.img} alt="" />
        <Slam t={badge.name} d={1000} gap={70} style={{ fontSize: fit(badge.name, 84, 76, 10) }} />
        <div className="dl-slots">{all.map((x, i) => <img key={i} data-slot={i} src={x.img} alt="" className={(i === mine ? lit : x.got) ? 'got' : ''} />)}</div>
    </div>;
    return (
        <Shell s={s} id="badge" step={ph} tap={tap} style={vars({ '--c': GOLD })}>
            {(ph === 'crack' || ph === 'open') && <div className={`dl-land${ph === 'open' ? ' on' : ''}`}>
                {nextLand ? <><img className="dl-bg" src={nextLand.bg} alt="" /><i className="dl-dusk" />{nextLand.shadow && ph === 'open' && <img className="dl-lord" src={nextLand.shadow} alt="" />}<i className="dl-shade" /></>
                    : <><div className="dl-deep hot" /><i className="dl-rays" /><div className="dl-crown">{all.map((x, i) => <img key={i} src={x.img} alt="" style={{ ...vars({ '--a': `${i * 360 / all.length - 90}deg` }), opacity: x.got || i === mine ? 1 : 0, animationDelay: `${.3 + i * .1}s` }} />)}</div></>}
            </div>}
            {ph === 'open' ? <><div className="dl-half l" style={{ clipPath: half(true) }}>{front(true)}</div><div className="dl-half r" style={{ clipPath: half(false) }}>{front(true)}</div></> : front(false)}
            <img className="dl-fly" src={badge.img} alt="" />
            {(ph === 'crack' || ph === 'open') && <svg className={`dl-crack ${ph}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><polyline points={CRACK.map(p => p.join(',')).join(' ')} pathLength={1} /></svg>}
            {ph === 'open' && (nextLand ? <div className="dl-ltext"><span>つぎの土地</span><Slam t={nextLand.name} d={950} gap={70} style={{ fontSize: fit(nextLand.name, 84, 120, 13) }} /></div> : full ? <div className="dl-ltext"><Slam t="すべて そろった" d={950} gap={60} style={{ fontSize: fit('すべて そろった', 86, 84) }} /></div> : null)}
            {go && <Go on={end}>{nextLand ? `${nextLand.name}へ` : 'つづける'}</Go>}
        </Shell>);
}

// ── 4. 新しい土地 ──────────────────────────────────────
const KAN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export function LandScene({ no, name, bg, shadow, line, onDone }: LandSceneProps) {
    const s = useStage(onDone), { at, every, fx, end } = s, tap = useTap(end), len = [...name].length;
    useEffect(() => {
        snd('wind', 0, { vol: .7 }); at(650, () => { snd('stomp', 0, { vol: .8 }); fx(f => f.ring(f.W * .5, f.H * .4, f.W * .7, '#fff', .8, 5)); }); if (shadow) at(1100, () => snd('rumble', 0, { vol: .6 }));
        every(110, () => fx(f => f.emit({ x: -20, y: f.H * .5, sy: f.H * .5, n: 2, c: ['#fff', GOLD], v: [90, 320], ang: [-14, 10], life: [2, 4], s: [1.5, 5], drag: 1 }))); at(3200, end);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <Shell s={s} id="land" tap={tap} style={vars({ '--c': GOLD })}>
            <div className="dl-land on slow"><img className="dl-bg" src={bg} alt="" /><i className="dl-dusk" />{shadow && <img className="dl-lord" src={shadow} alt="" />}<i className="dl-shade" /></div>
            <i className="dl-lb t" /><i className="dl-lb b" />
            <div className="dl-tate"><span>{typeof no === 'number' ? `第${KAN[no] || no}章` : no}</span><Slam t={name} d={520} gap={110} style={{ fontSize: `min(${Math.min(24, 150 / len).toFixed(1)}vw, ${(56 / len).toFixed(1)}vh, 150px)` }} /></div>
            <p className="dl-line">{line}</p>
            <button data-dx-go aria-label="つづける" className="dl-all" onClick={e => { e.stopPropagation(); tap(); }} />
        </Shell>);
}

// ── 5. ことばLv ──────────────────────────────────────
type Brick = { w: string; x: number; y: number; n: number };
/** 覚えた言葉を 下から積む。画面の40%に入るいちばん大きい字。入りきらなければ 古い言葉から見えなくなる */
function pile(words: string[], fresh: number, W: number, H: number): { fs: number; top: number; items: Brick[] } {
    const g = document.createElement('canvas').getContext('2d'), floor = H - Math.min(34, H * .04) - 82, max = H * .4; if (!g || !words.length) return { fs: 20, top: H, items: [] };
    const lo = W < 700 ? 15 : 18; let fs = W < 700 ? 34 : 50, rows: string[][] = [];
    const wide = (w: string) => g.measureText(w).width;
    for (; ; fs -= 1) {
        g.font = `900 ${fs}px Georgia, serif`; rows = [[]]; let x = 0; const sp = fs * .55;
        for (const w of [...words].reverse()) { const l = wide(w); if (x && x + sp + l > W - 16) { rows.push([]); x = 0; } rows[rows.length - 1].push(w); x += (x ? sp : 0) + l; }
        if (rows.length * fs * 1.22 <= max || fs <= lo) break;
    }
    rows = rows.slice(0, Math.max(1, Math.floor(max / (fs * 1.22)))); const items: Brick[] = []; let n = 0;
    rows.forEach((r, ri) => {   // rows[0] が いちばん上(いちばん新しい)
        const y = floor - (rows.length - ri) * fs * 1.22, ls = r.map(wide), free = W - 16 - ls.reduce((a, b) => a + b, 0), last = ri === rows.length - 1 && rows.length > 1, sp = r.length > 1 ? (last ? Math.min(free / (r.length - 1), fs) : free / (r.length - 1)) : 0; let x = r.length > 1 && !last ? 8 : (W - ls.reduce((a, b) => a + b, 0) - sp * (r.length - 1)) / 2;
        r.forEach((w, i) => { items.push({ w, x, y, n: n < fresh ? n : -1 }); n++; x += ls[i] + sp; });
    });
    return { fs, top: floor - rows.length * fs * 1.22, items };
}
export function WordLvScene({ from, to, all, title, sample, onDone }: WordLvSceneProps) {
    const s = useStage(onDone), { at, every, clear, fx, end } = s, [ph, setPh] = useState<'old' | 'fall' | 'up'>('old'), [go, setGo] = useState(false), [w, setW] = useState<ReturnType<typeof pile> | null>(null);
    const fresh = Math.min(sample.length, 12, Math.max(1, to - from) * 10), [n, setN] = useState(Math.max(0, all - fresh)), quick = useRef(false);
    useLayoutEffect(() => { const f = () => { const r = s.root.current; if (r) setW(pile(sample, fresh, r.clientWidth, r.clientHeight)); }; f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); /* sample は開いたときのまま使う */ // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const level = useCallback(() => {
        clear(); setPh('up'); setN(all); snd('level'); snd('crit', 0, { vol: .6 }); shake(s.root.current, 2); fx(f => { blast(f, f.W / 2, f.H * .24, GOLD, 1.4); f.emit({ x: f.W / 2, sx: f.W * .5, y: f.H * .6, n: 90, c: [GOLD, '#fff', '#FFF6C8'], v: [200, 900], ang: [255, 285], life: [.6, 1.5], k: 'spark', g: 260 }); });
        every(170, () => fx(f => f.emit({ x: f.W / 2, sx: f.W * .5, y: f.H * .62, sy: 30, n: 3, c: [GOLD, '#FFF6C8'], v: [40, 170], ang: [260, 280], life: [1.6, 3.2], s: [2, 5], drag: 1 }))); at(1000, () => setGo(true));
    }, [clear, all, fx, at, every, s.root]);
    useEffect(() => {
        snd('whoosh-l', 0, { vol: .5 }); at(620, () => setPh('fall'));
        for (let i = 0; i < fresh; i++) at(620 + i * 105 + 300, () => { setN(all - fresh + i + 1); snd(i % 2 ? 'tick' : 'chime', 0, { vol: .55, rate: 1 + i * .06 }); fx(f => { const r = s.root.current?.querySelector(`[data-n="${fresh - 1 - i}"]`)?.getBoundingClientRect(); if (r) f.emit({ x: r.left + r.width / 2, y: r.bottom, sx: r.width * .5, n: 16, c: [GOLD, '#fff'], v: [60, 300], ang: [200, 340], life: [.3, .7], g: 500, k: 'spark' }); }); });
        at(620 + fresh * 105 + 620, level);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const tap = useTap(() => { if (ph !== 'up') { quick.current = true; level(); } else if (go) end(); else setGo(true); });
    return (
        <Shell s={s} id="wlv" step={ph} tap={tap} style={vars({ '--c': GOLD })}>
            <div className={`dl-sky ${ph}`} style={{ backgroundPosition: '50% 100%' }} />{ph === 'up' && <><i className="dl-rays" style={{ top: '24%' }} /><i className="dl-flash" /></>}
            {w && <div className={`dl-wall ${ph}`} style={{ fontSize: w.fs }}><i style={{ top: w.top - 60 }} />{w.items.map((b, i) => b.n >= 0 && ph === 'old' ? null : <b key={i} data-n={b.n >= 0 ? b.n : undefined} className={b.n >= 0 ? 'new' : ''} style={{ left: b.x, top: b.y, animationDelay: b.n < 0 ? `${Math.min(300, (s.root.current?.clientHeight || 800) - b.y) * .5}ms` : quick.current ? '0ms' : `${(fresh - 1 - b.n) * 105}ms` }}>{b.w}</b>)}</div>}
            <div className="dl-lvbox">
                <span>ことばLv</span>
                <b key={ph === 'up' ? 'z' : 'a'} className={ph === 'up' ? 'z' : ''}>{ph === 'up' ? to : from}</b>
                {ph === 'up' ? <em style={{ fontSize: fit(title, 84, 44) }}>{title}</em> : <em key={n} className="cnt">{n}<small>語</small></em>}
            </div>
            {go && <Go on={end}>つづける</Go>}
        </Shell>);
}

export const DELUXE_CSS = `
.dl { position: fixed; inset: 0; z-index: 860; overflow: hidden; background: #07050C; box-shadow: 0 0 0 80px #07050C; color: #FFF8E2; font-family: "Hiragino Sans","Noto Sans JP",sans-serif; text-align: center; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; cursor: pointer; word-break: auto-phrase; text-wrap: balance; }
.dl p { margin: 0; } .dl i, .dl em { font-style: normal; } .dl img { -webkit-user-drag: none; }
.dl-cv { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 30; pointer-events: none; }
.dl-all { position: absolute; inset: 0; z-index: 40; width: 100%; height: 100%; border: 0; background: none; cursor: pointer; outline: none; }
@keyframes dl-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dl-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes dl-spin { to { transform: rotate(360deg); } }
@keyframes dl-slam { 0% { opacity: 0; transform: scale(3.4); filter: blur(6px); } 60% { opacity: 1; transform: scale(.9); filter: none; } 100% { opacity: 1; transform: none; } }
.dl-slam { display: block; font-family: ${serif}; font-weight: 900; line-height: 1.12; letter-spacing: .04em; white-space: nowrap; color: #FFF6C8; text-shadow: 0 .04em 0 #2A1604, 0 0 .1em rgba(0,0,0,.85), 0 0 .45em var(--c); }
.dl-slam i { display: inline-block; white-space: pre; animation: dl-slam .34s cubic-bezier(.3,.8,.4,1) both; }
.dl-deep { position: absolute; inset: 0; background: radial-gradient(ellipse 90% 62% at 50% 44%, color-mix(in srgb, var(--c) 34%, #0B0710), #07050C 78%); }
.dl-deep.hot { background: radial-gradient(ellipse 100% 70% at 50% 42%, color-mix(in srgb, var(--c) 82%, #FFE9A0), color-mix(in srgb, var(--c) 78%, #2A0A3A) 30%, color-mix(in srgb, var(--c) 30%, #1A0A2A) 62%, #0A0610 96%); }
[data-dx=badge] .dl-deep.hot { background: radial-gradient(ellipse 90% 60% at 50% 40%, #FFF1B8, #F0B23C 24%, #A4501C 46%, #3A1440 72%, #100618 100%); }
.dl-rays { position: absolute; left: 50%; top: 42%; width: 220vmax; height: 220vmax; margin: -110vmax; background: repeating-conic-gradient(rgba(255,246,200,.15) 0 5deg, transparent 5deg 13deg, rgba(255,246,200,.08) 13deg 16deg, transparent 16deg 24deg); -webkit-mask-image: radial-gradient(circle, #000 8%, transparent 48%); mask-image: radial-gradient(circle, #000 8%, transparent 48%); animation: dl-spin 40s linear infinite; pointer-events: none; }
.dl-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,5,12,.4), transparent 20%, transparent 50%, rgba(7,5,12,.72) 78%, rgba(7,5,12,.94)); pointer-events: none; }
.dl-foot { position: absolute; z-index: 36; left: 0; right: 0; bottom: calc(env(safe-area-inset-bottom) + min(4vh, 34px)); padding: 0 20px; animation: dl-up .35s both; }
.dl-go { display: block; width: 100%; max-width: 420px; min-height: 60px; margin: 0 auto; padding: 8px 18px; border: 0; border-radius: 18px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 20px; font-weight: 900; letter-spacing: 2px; cursor: pointer; box-shadow: 0 5px 0 #7A5A14, 0 0 34px rgba(246,200,95,.55); }
.dl-go:active { transform: translateY(3px); box-shadow: 0 2px 0 #7A5A14; }
.dl-go:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
@keyframes dl-flash { from { opacity: 1; } to { opacity: 0; } }
@keyframes dl-bodyin { from { opacity: 0; scale: .4; } to { opacity: 1; scale: 1; } }
.dl-flash { position: absolute; inset: 0; z-index: 25; background: #fff; pointer-events: none; animation: dl-flash .5s ease-out both; }

@keyframes dl-breath { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
@keyframes dl-shiver { 0% { transform: translate(-3px, 1px); } 33% { transform: translate(3px, -2px); } 66% { transform: translate(-2px, -1px); } 100% { transform: translate(2px, 2px); } }
.dl-morph { position: absolute; left: 50%; top: 44%; width: min(78vw, 50vh); height: min(78vw, 50vh); margin: calc(min(78vw, 50vh) / -2); animation: dl-fade .4s both; }
.dl-morph img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 14px 20px rgba(0,0,0,.6)); }
.dl-morph.calm img { animation: dl-breath 1s ease-in-out infinite; }
.dl-morph.shift img, .dl-morph.white img { filter: brightness(0) invert(1) drop-shadow(0 0 10px #fff) drop-shadow(0 0 34px var(--c)); animation: dl-shiver .1s linear infinite; }
.dl-floor { position: absolute; left: 50%; top: calc(44% + min(39vw, 25vh)); width: min(120vw, 80vh); height: min(26vw, 17vh); transform: translate(-50%, -50%); background: radial-gradient(ellipse, color-mix(in srgb, var(--c) 80%, #fff), transparent 66%); opacity: .3; transition: opacity 1.8s, scale 2.2s; }
.dl-floor.on { opacity: 1; scale: 1.3; }
.dl-say { position: absolute; left: 20px; right: 20px; bottom: 15%; font-family: ${serif}; font-weight: 900; font-size: min(6.2vw, 34px); letter-spacing: 2px; text-shadow: 0 2px 14px #000; animation: dl-up .4s .15s both; }
@keyframes dl-white { from { clip-path: circle(4% at 50% 44%); opacity: .7; } to { clip-path: circle(120% at 50% 44%); opacity: 1; } }
.dl-white { position: absolute; inset: 0; background: #fff; animation: dl-white .32s cubic-bezier(.6,0,.9,.5) both; }
.dl-art { position: absolute; inset: 0; transition: filter .7s, transform .9s; overflow: hidden; }
.dl-art.far { filter: brightness(.22) saturate(.6) blur(7px); transform: scale(1.12); }
@keyframes dl-cut { 0% { transform: scale(2) rotate(-3deg); filter: brightness(2.6); } 12% { transform: scale(1.12); filter: none; } 100% { transform: scale(1.02); } }
.dl-cut { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; animation: dl-cut 5s cubic-bezier(.1,.8,.3,1) both; }
@keyframes dl-mon { 0% { transform: scale(2.6); filter: brightness(4); } 7% { transform: scale(.94); filter: brightness(1.2) drop-shadow(0 0 26px rgba(255,246,200,.7)); } 10% { transform: scale(1); } 100% { transform: scale(1.1); filter: drop-shadow(0 0 26px rgba(255,246,200,.7)) drop-shadow(0 20px 26px rgba(0,0,0,.6)); } }
.dl-mon { position: absolute; left: 50%; top: 39%; width: min(108vw, 68vh); height: min(108vw, 68vh); margin: calc(min(108vw, 68vh) / -2); object-fit: contain; animation: dl-mon 5s cubic-bezier(.2,.7,.4,1) both; }
@keyframes dl-ghost { from { transform: scale(1.9); } to { transform: scale(2.25) translateY(-2%); } }
.dl-ghost { position: absolute; left: 0; right: 0; top: -4%; margin: 0 auto; width: 100vmax; max-width: 100%; height: 100%; object-fit: contain; opacity: .42; filter: blur(9px) saturate(1.5) brightness(.75); animation: dl-ghost 6s linear both; }
@keyframes dl-swirl { from { transform: translate(-50%, -50%) rotateX(70deg) rotate(0); } to { transform: translate(-50%, -50%) rotateX(70deg) rotate(360deg); } }
.dl-swirl { position: absolute; left: 50%; top: 64%; width: min(170vw, 104vh); aspect-ratio: 1; border-radius: 50%; background: conic-gradient(transparent, color-mix(in srgb, var(--c) 70%, #fff) 24%, #fff 27%, transparent 34%, transparent 50%, var(--c) 78%, #FFF6C8 81%, transparent 88%); -webkit-mask-image: radial-gradient(circle, transparent 46%, #000 56%, transparent 70%); mask-image: radial-gradient(circle, transparent 46%, #000 56%, transparent 70%); mix-blend-mode: screen; animation: dl-swirl 2.4s linear infinite; }
.dl-swirl.b { width: min(120vw, 74vh); opacity: .8; animation-duration: 1.5s; animation-direction: reverse; }
@keyframes dl-speed { 0% { opacity: 1; transform: scale(1.5); } 100% { opacity: 0; transform: scale(1); } }
.dl-speed { position: absolute; inset: -30%; background: repeating-conic-gradient(from 3deg at 50% 46%, #fff 0 .5deg, transparent .5deg 4deg, #fff 4deg 4.9deg, transparent 4.9deg 7deg, #fff 7deg 7.3deg, transparent 7.3deg 11deg); -webkit-mask-image: radial-gradient(circle at 50% 46%, transparent 26%, #000 56%); mask-image: radial-gradient(circle at 50% 46%, transparent 26%, #000 56%); animation: dl-speed .8s .05s ease-out both; }
.dl-evotext { position: absolute; z-index: 31; left: 0; right: 0; bottom: max(8%, 40px); padding: 0 12px; }
.dl-evotext.last { bottom: calc(env(safe-area-inset-bottom) + min(4vh, 34px) + 82px); }
.dl-evolv { display: block; font-size: min(4.6vw, 22px); font-weight: 900; letter-spacing: 5px; text-shadow: 0 2px 8px #000, 0 0 3px #000; animation: dl-up .3s .25s both; }
@keyframes dl-sig { from { opacity: 0; transform: translateX(-60vw); } 70% { opacity: 1; transform: translateX(8px); } to { opacity: 1; transform: none; } }
.dl-sig { position: relative; display: inline-block; margin-top: 8px; padding: 7px 38px 8px; font-weight: 900; letter-spacing: 3px; line-height: 1.25; white-space: nowrap; color: #fff; text-shadow: 0 2px 6px rgba(0,0,0,.8); animation: dl-sig .4s 1.05s cubic-bezier(.2,.9,.3,1) both; }
.dl-sig i { position: absolute; inset: 0; background: linear-gradient(90deg, transparent, var(--c) 18%, color-mix(in srgb, var(--c) 60%, #1a0a04) 80%, transparent); clip-path: polygon(6% 0, 100% 12%, 94% 100%, 0 86%); } .dl-sig span { position: relative; }

@keyframes dl-rise { from { opacity: 0; transform: translateY(16%) scale(.9); } to { opacity: 1; transform: none; } }
@keyframes dl-halo { 0%, 100% { opacity: .75; scale: 1; } 50% { opacity: 1; scale: 1.1; } }
.dl-shadow { position: absolute; left: 50%; top: 41%; width: min(100vw, 66vh); height: min(100vw, 66vh); margin: calc(min(100vw, 66vh) / -2); animation: dl-rise .8s cubic-bezier(.2,.8,.3,1) both; }
.dl-shadow i { position: absolute; inset: -14%; background: radial-gradient(circle, #FFF6C8, color-mix(in srgb, var(--c) 85%, #fff) 26%, color-mix(in srgb, var(--c) 45%, transparent) 46%, transparent 68%); animation: dl-halo 2.2s ease-in-out infinite; }
.dl-shadow img { position: absolute; inset: 4%; width: 92%; height: 92%; object-fit: contain; filter: brightness(0) drop-shadow(0 0 5px #FFF6C8); }
.dl-tease { position: absolute; z-index: 22; left: 18px; right: 18px; bottom: calc(env(safe-area-inset-bottom) + max(15%, 118px)); font-family: ${serif}; font-weight: 900; font-size: min(6.6vw, 40px); line-height: 1.35; letter-spacing: 1px; text-shadow: 0 2px 0 #000, 0 0 18px #000, 0 0 6px #000; animation: dl-up .4s .2s both; }
.dl-tease b { font-family: ${impact}; font-size: 1.55em; color: ${GOLD}; letter-spacing: 0; }

.dl-win { position: absolute; z-index: 12; left: 0; right: 0; top: 7%; transition: transform .3s; } .dl-win.up { transform: translateY(-1%) scale(.8); }
.dl-exp { display: block; margin-top: 2px; font-size: min(6vw, 30px); font-weight: 900; letter-spacing: 1px; color: #fff; text-shadow: 0 2px 0 #000, 0 0 12px #000; animation: dl-up .25s .1s both; }
.dl-team { position: absolute; z-index: 10; left: 0; right: 0; bottom: 15%; height: 50%; display: flex; align-items: flex-end; justify-content: center; gap: min(1vw, 26px); transform-origin: 50% 100%; transition: transform .35s cubic-bezier(.3,1.2,.4,1), opacity .3s; }
.dl-team.many { display: grid; grid-template-columns: repeat(3, auto); align-content: end; bottom: 6%; height: 54%; gap: 6px min(1vw, 26px); }
.dl-team.words { transform: translateY(20%) scale(.6); } .dl-team.next { opacity: 0; transform: scale(.7); }
.dl-tm { position: relative; width: min(var(--w), calc(var(--h) * 46vh)); flex: none; display: flex; flex-direction: column; align-items: center; }
.dl-tmon { position: relative; width: 100%; height: calc(var(--h) * 40vh); } .dl-team.many .dl-tmon { height: 18vh; }
@keyframes dl-land { 0% { opacity: 0; transform: translateY(-60vh) scale(.9, 1.2); } 60% { opacity: 1; transform: translateY(0) scale(1.14, .82); } 100% { opacity: 1; transform: none; } }
@keyframes dl-hop { 0%, 60%, 100% { translate: 0 0; scale: 1 1; } 8% { scale: 1.08 .9; } 26% { translate: 0 -30px; scale: .96 1.06; } 44% { translate: 0 0; scale: 1.06 .94; } }
.dl-tmon img { width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; transform-origin: 50% 100%; filter: drop-shadow(0 0 16px color-mix(in srgb, var(--c) 60%, #fff)) drop-shadow(0 10px 10px rgba(0,0,0,.5)); animation: dl-land .4s ease-in both, dl-hop .9s ease-out infinite; }
.dl-tmon img.evo { filter: brightness(0) invert(1) drop-shadow(0 0 18px #fff) drop-shadow(0 0 40px var(--c)); translate: 0 0; }
.dl-bar { width: min(var(--b), 230px); margin-top: 8px; transition: opacity .2s; } .dl-bar span { display: block; font-size: 12px; font-weight: 900; text-shadow: 0 2px 4px #000, 0 0 3px #000; } .dl-bar span b { margin-left: 3px; font-family: ${impact}; font-size: 24px; line-height: 1.1; color: #FFF6C8; }
.dl-bar i { display: block; height: 10px; border-radius: 99px; background: rgba(0,0,0,.6); overflow: hidden; } .dl-bar u { display: block; height: 100%; border-radius: 99px; transform-origin: 0 50%; background: linear-gradient(90deg, ${GOLD}, #FFF6C8); box-shadow: 0 0 12px ${GOLD}; }
@keyframes dl-pop { 0% { opacity: 0; transform: translate(-50%, 0) scale(3) rotate(-8deg); } 45% { opacity: 1; transform: translate(-50%, 0) scale(.92) rotate(-5deg); } 100% { opacity: 1; transform: translate(-50%, 0) rotate(-5deg); } }
.dl-pop { position: absolute; z-index: 3; left: 50%; bottom: 2%; white-space: nowrap; font-family: ${impact}; line-height: .92; color: #FFF6C8; paint-order: stroke fill; -webkit-text-stroke: 5px #6B3A06; text-shadow: 0 0 26px ${GOLD}; animation: dl-pop .3s cubic-bezier(.3,.8,.4,1) both; }
.dl-pop b { display: block; font-size: min(15vw, 10vh, 92px); } .dl-pop small { display: block; font-size: min(4.2vw, 24px); color: #fff; letter-spacing: 0; } .dl-team.many .dl-pop b { font-size: min(12vw, 7vh, 70px); } .dl-team.many .dl-pop small { font-size: min(3.4vw, 18px); }
.dl-move { position: absolute; top: 100%; margin-top: 5px; white-space: nowrap; font-size: min(3.9vw, 20px); font-weight: 900; color: #fff; text-shadow: 0 0 10px var(--c), 0 2px 4px #000, 0 0 3px #000; animation: dl-slam .3s .12s both; }
.dl-team.many .dl-move { top: 0; margin: 0; }
@keyframes dl-hit { from { transform: scale(1.16); color: #fff; } to { transform: none; } }
.dl-count { position: absolute; z-index: 14; left: 50%; top: 6%; transform: translateX(-50%); width: min(80vw, 520px); font-family: ${impact}; white-space: nowrap; animation: dl-fade .15s both; } .dl-count b { display: inline-block; font-size: min(25vw, 17vh, 150px); line-height: 1; color: #FFF6C8; text-shadow: 0 4px 0 #2A1604, 0 0 34px ${GOLD}; } .dl-count b.hit { animation: dl-hit .2s ease-out both; } .dl-count span { margin-left: 10px; font-size: min(6vw, 34px); color: #FFE9A0; text-shadow: 0 2px 0 #2A1604, 0 0 8px #000; }
.dl-count i { display: block; height: 5px; margin-top: 6px; border-radius: 9px; background: linear-gradient(90deg, ${GOLD}, #fff); box-shadow: 0 0 16px ${GOLD}; transform-origin: 0 50%; transition: transform .2s; }
.dl-cloud { position: absolute; z-index: 13; left: 3vw; right: 3vw; top: 27%; height: 38%; max-width: 860px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 25%; align-items: center; }
@keyframes dl-word { 0% { opacity: 0; transform: translateY(26vh) scale(.4); } 22% { opacity: 1; transform: scale(1.12); } 32%, 62% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); } }
@keyframes dl-drop { 0% { opacity: 0; transform: scale(.6); } 18%, 60% { opacity: 1; transform: rotate(-3deg); } 100% { opacity: 0; transform: translateY(30vh) rotate(14deg); } }
.dl-cloud div { min-width: 0; line-height: 1.15; animation: dl-word .66s cubic-bezier(.4,.2,.6,1) both; } .dl-cloud b { display: block; font-family: ${serif}; font-weight: 900; white-space: nowrap; color: #FFFDF2; text-shadow: 0 0 18px ${GOLD}, 0 3px 0 #2A1604, 0 0 5px #000; } .dl-cloud small { display: block; font-size: min(3.5vw, 15px); font-weight: 800; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-shadow: 0 1px 4px #000, 0 0 3px #000; }
.dl-cloud [data-k=ok] b { color: #D9CFB4; text-shadow: 0 3px 0 #2A1604, 0 0 5px #000; } .dl-cloud [data-k=miss] { animation: dl-drop .95s ease-in both; } .dl-cloud [data-k=miss] b { color: #FF9C9C; text-shadow: 0 0 14px #7F1D1D, 0 3px 0 #2A0404; }
.dl-again { position: absolute; z-index: 12; left: 0; right: 0; bottom: 3%; display: flex; justify-content: center; gap: 18px; font-size: 13px; font-weight: 800; animation: dl-fade .2s .2s both; } .dl-again b { margin-right: 6px; font-family: ${serif}; font-size: 19px; color: #FF9C9C; }
@keyframes dl-wipe { from { clip-path: polygon(100% 0, 130% 0, 130% 100%, 130% 100%); } to { clip-path: polygon(-30% 0, 130% 0, 130% 100%, 0 100%); } }
.dl-goal { position: absolute; inset: 0; z-index: 20; animation: dl-wipe .26s cubic-bezier(.3,.7,.3,1) both; } .dl-goal .dl-shadow { animation-duration: .45s; animation-delay: .08s; } .dl-goal .dl-tease { bottom: 13%; animation-delay: .16s; animation-duration: .25s; }
.dl-prize { position: absolute; left: 50%; top: 41%; width: min(80vw, 52vh); height: min(80vw, 52vh); margin: calc(min(80vw, 52vh) / -2); object-fit: contain; filter: drop-shadow(0 0 34px ${GOLD}) drop-shadow(0 16px 20px rgba(0,0,0,.6)); animation: dl-slam .35s .08s both; }

.dl-front { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; } .dl-front > :not(.dl-deep):not(.dl-rays) { position: relative; } .dl-front.still * { animation-duration: 0s !important; animation-delay: 0s !important; }
.dl-bland { font-family: ${serif}; font-weight: 900; font-size: min(5.4vw, 28px); letter-spacing: 5px; text-shadow: 0 2px 8px #000; animation: dl-up .4s .8s both; }
@keyframes dl-badge { 0% { opacity: 0; transform: perspective(900px) translateY(-70vh) rotateY(-720deg) scale(2.6); } 78% { opacity: 1; transform: perspective(900px) scale(.92); } 100% { opacity: 1; transform: perspective(900px); } }
.dl-badge { width: min(74vw, 44vh); height: min(74vw, 44vh); object-fit: contain; margin: 1vh 0; filter: drop-shadow(0 0 34px #FFE9A0) drop-shadow(0 18px 22px rgba(0,0,0,.65)); animation: dl-badge .68s cubic-bezier(.5,0,.6,1) both; }
.dl-slots { display: flex; justify-content: center; gap: min(3.4vw, 22px); margin-top: 3.4vh; animation: dl-up .4s 1.6s both; } .dl-slots img { width: min(14vw, 9vh); height: min(14vw, 9vh); object-fit: contain; filter: brightness(0) drop-shadow(0 0 2px rgba(255,233,160,.55)); opacity: .5; } .dl-slots .got { filter: drop-shadow(0 0 10px ${GOLD}); opacity: 1; }
.dl-fly { position: absolute; z-index: 18; left: 0; top: 0; width: min(74vw, 44vh); height: min(74vw, 44vh); object-fit: contain; opacity: 0; pointer-events: none; filter: brightness(1.6) drop-shadow(0 0 20px #fff); }
@keyframes dl-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.dl-crack { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 17; pointer-events: none; filter: drop-shadow(0 0 10px #FFF6C8) drop-shadow(0 0 26px ${GOLD}); } .dl-crack polyline { fill: none; stroke: #fff; stroke-width: 7px; vector-effect: non-scaling-stroke; } .dl-crack.crack polyline { stroke-dasharray: 1; vector-effect: none; stroke-width: 1.4; animation: dl-draw .5s cubic-bezier(.7,0,.8,.6) both; } .dl-crack.open { animation: dl-flash .3s both; }
.dl-half { position: absolute; inset: 0; z-index: 15; will-change: transform; pointer-events: none; }
@keyframes dl-tl { 0% { transform: none; filter: brightness(1.8); } 100% { transform: translateX(-112%) rotate(-9deg); filter: brightness(.6); } } @keyframes dl-tr { 0% { transform: none; filter: brightness(1.8); } 100% { transform: translateX(112%) rotate(9deg); filter: brightness(.6); } }
.dl-half.l { transform-origin: 0 100%; animation: dl-tl .85s .06s cubic-bezier(.6,0,.75,.4) both; } .dl-half.r { transform-origin: 100% 100%; animation: dl-tr .85s .06s cubic-bezier(.6,0,.75,.4) both; }

.dl-land { position: absolute; inset: 0; overflow: hidden; }
@keyframes dl-bg { from { transform: scale(1.35); } to { transform: scale(1.04); } }
.dl-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 26%; transform: scale(1.35); } .dl-land.on .dl-bg { animation: dl-bg 3.4s cubic-bezier(.1,.7,.2,1) both; } .dl-land.slow .dl-bg { animation-duration: 5s; }
.dl-dusk { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(20,8,40,.55), rgba(20,8,40,.16) 45%, rgba(7,5,12,.35)); }
@media (max-aspect-ratio: 3/4) { .dl-land .dl-lord { top: 9%; } }
@keyframes dl-lord { from { opacity: 0; transform: translateY(46%) scale(.92); } to { opacity: .93; transform: none; } }
.dl-lord { position: absolute; left: 50%; --w: min(100vw + 106px, 74vh + 60px); top: calc(5% - 30px); width: var(--w); height: var(--w); margin-left: calc(var(--w) / -2); padding: 60px; box-sizing: border-box; max-width: none; object-fit: contain; filter: brightness(0) drop-shadow(0 0 3px rgba(255,246,200,.9)) drop-shadow(0 0 34px rgba(255,236,170,.75)); -webkit-mask-image: linear-gradient(180deg, #000 58%, transparent 92%); mask-image: linear-gradient(180deg, #000 58%, transparent 92%); animation: dl-lord 1.5s .45s cubic-bezier(.2,.7,.2,1) both; }
.dl-ltext { position: absolute; z-index: 31; left: 0; right: 0; bottom: calc(env(safe-area-inset-bottom) + max(15%, 116px)); } .dl-ltext span { display: block; font-size: min(4.4vw, 21px); font-weight: 900; letter-spacing: 5px; text-shadow: 0 2px 8px #000, 0 0 3px #000; animation: dl-up .35s .85s both; }
@keyframes dl-crown { from { opacity: 0; transform: translate(-50%, -50%) rotate(var(--a)) translateX(0) rotate(calc(var(--a) * -1)) scale(.2); } to { transform: translate(-50%, -50%) rotate(var(--a)) translateX(min(31vw, 21vh)) rotate(calc(var(--a) * -1)); } }
.dl-crown img { position: absolute; left: 50%; top: 38%; width: min(33vw, 23vh); height: min(33vw, 23vh); object-fit: contain; filter: drop-shadow(0 0 22px #FFE9A0) drop-shadow(0 10px 12px rgba(0,0,0,.5)); animation: dl-crown .7s cubic-bezier(.2,1.3,.4,1) both; }
@keyframes dl-lbt { from { transform: translateY(-100%); } } @keyframes dl-lbb { from { transform: translateY(100%); } }
.dl-lb { position: absolute; z-index: 12; left: 0; right: 0; height: 7%; background: #07050C; } .dl-lb.t { top: 0; animation: dl-lbt .5s both; } .dl-lb.b { bottom: 0; animation: dl-lbb .5s both; }
.dl-tate { position: absolute; z-index: 14; right: max(7vw, calc(50vw - 420px)); top: 13%; display: flex; flex-direction: row-reverse; align-items: flex-start; gap: min(3vw, 22px); writing-mode: horizontal-tb; } .dl-tate > * { writing-mode: vertical-rl; } .dl-tate span { font-family: ${serif}; font-weight: 900; font-size: min(5.6vw, 32px); letter-spacing: .28em; color: #FFE9A0; text-shadow: 0 2px 8px #000, 0 0 4px #000; animation: dl-up .5s .3s both; } .dl-tate .dl-slam { line-height: 1.1; color: #fff; text-shadow: 0 .04em 0 #140A02, 0 0 .1em #000, 0 0 .4em rgba(0,0,0,.8); }
.dl-line { position: absolute; z-index: 14; left: 22px; right: 22px; bottom: calc(7% + min(5vh, 40px)); font-family: ${serif}; font-weight: 900; font-size: min(5.2vw, 32px); line-height: 1.5; letter-spacing: 1px; text-shadow: 0 2px 8px #000, 0 0 5px #000; animation: dl-up .6s 1.35s both; }

.dl-sky { position: absolute; inset: 0; background: radial-gradient(ellipse 120% 44% at 50% 47%, rgba(246,190,85,.62), rgba(130,66,30,.46) 45%, transparent 78%), linear-gradient(180deg, #0B0818, #1B1026 48%, #070409); } .dl-sky.up { background: radial-gradient(ellipse 130% 66% at 50% 48%, rgba(255,233,160,.95), rgba(214,140,40,.62) 36%, transparent 80%), linear-gradient(180deg, #1A0F22, #3A1C1E 50%, #070409); }
.dl-wall { position: absolute; inset: 0; z-index: 8; } .dl-wall > i { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(180deg, transparent, rgba(10,6,14,.7) 90px, rgba(7,5,12,.95)); }
@keyframes dl-brick { from { opacity: 0; transform: translateY(120px); } to { opacity: 1; transform: none; } }
@keyframes dl-fall { 0% { opacity: 0; transform: translateY(-30vh); } 40% { opacity: 1; } 72% { transform: translateY(0) scale(1.06, .86); color: #fff; } 100% { opacity: 1; transform: none; } }
.dl-wall b { position: absolute; white-space: nowrap; font-family: Georgia, serif; font-weight: 900; line-height: 1.22; color: #C9A65A; text-shadow: 0 1px 0 #000; animation: dl-brick .45s ease-out both; } .dl-wall b.new { color: #FFF6C8; text-shadow: 0 0 14px ${GOLD}, 0 0 30px ${GOLD}, 0 2px 0 #3B2300; animation: dl-fall .42s cubic-bezier(.5,.1,.7,1) both; } .dl-wall.up b { color: #F3D58A; transition: color .4s; } .dl-wall.up b.new { color: #fff; }
.dl-lvbox { position: absolute; z-index: 14; left: 0; right: 0; top: 4%; height: 40%; display: flex; flex-direction: column; align-items: center; justify-content: center; } .dl-lvbox span { font-family: ${serif}; font-weight: 900; font-size: min(5.4vw, 28px); letter-spacing: 4px; text-shadow: 0 2px 8px #000; }
.dl-lvbox b { font-family: ${impact}; font-size: min(26vw, 17vh, 150px); line-height: 1; color: #D8C48E; text-shadow: 0 4px 0 #1A0E02, 0 0 30px #000; } .dl-lvbox b.z { font-size: min(44vw, 25vh, 250px); color: #FFFDF2; -webkit-text-stroke: 4px #8A5A10; paint-order: stroke fill; text-shadow: 0 6px 0 #4A2A04, 0 0 60px ${GOLD}; animation: dl-slam .38s cubic-bezier(.3,.8,.4,1) both; }
.dl-lvbox em { font-family: ${serif}; font-weight: 900; white-space: nowrap; letter-spacing: 3px; color: #FFF6C8; text-shadow: 0 2px 0 #1A0E02, 0 0 14px #000, 0 0 5px #000; animation: dl-slam .32s .3s both; } .dl-lvbox em.cnt { font-family: ${impact}; font-size: min(9vw, 46px); letter-spacing: 0; animation: dl-hit .15s both; } .dl-lvbox em small { font-size: .5em; margin-left: 4px; }
@media (prefers-reduced-motion: reduce) { .dl *, .dl *::after { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition-duration: .01s !important; } .dl-cloud div { animation: none !important; } .dl-speed, .dl-flash, .dl-white { display: none !important; } }
`;
