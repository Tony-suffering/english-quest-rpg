'use client';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/**
 * 主題歌の映像(約40秒)。「はじめる」を押した直後に流れる。
 * 曲(/duel/anthem/theme.mp3)の進みぐあいに合わせて場面を切り替える。動画ファイルではなく、いまある絵を動かしている。
 * 場面の切れ目は、曲を測って決めた秒(1.55 でバンドが入る / 14.0 で静かになる / 18.63 でサビ / 26.4 に切れ目 / 37.7 から余韻)。
 * 曲を差し替えたら、SC の秒と BEAT を測り直す。
 */
export type AnthemCard = { word: string; ja: string; art: string; big?: string; atk: number; hp: number };

export const ANTHEM_SONG = '/duel/anthem/theme.mp3';
const O = '/duel/opening/', S = '/duel/story/', A = '/duel/art/';
const IMG = {
    blank: `${O}blank.webp`, granny: `${O}granny.webp`, town: `${O}town.webp`, courier: `${O}courier.webp`, redpen: `${O}redpen.webp`,
    gray: `${S}gray.webp`, ink: `${S}ink.webp`, midori: `${S}midori.webp`, dragon: `${S}dragon.webp`, boss: `${S}boss.webp`,
    you: `${A}leader-you.webp`, rival: `${A}leader-rival.webp`, board: `${A}board.webp`, wide: '/duel/lp/hero.webp',
};
export const ANTHEM_IMAGES = Object.values(IMG);

const BEAT = 0.3303;   // 1拍の秒(1分に約181拍)
const SC = [
    { k: 'line', at: 0 }, { k: 'erase', at: 1.55 }, { k: 'granny', at: 4.2 }, { k: 'town', at: 6.9 }, { k: 'run', at: 9.5 }, { k: 'faces', at: 11.5 },
    { k: 'quiet', at: 14.0 }, { k: 'dark', at: 18.3 }, { k: 'title', at: 18.63 }, { k: 'fight', at: 21.27 }, { k: 'cut', at: 26.4 },
    { k: 'clash', at: 27.13 }, { k: 'cards', at: 28.45 }, { k: 'rush', at: 32.41 }, { k: 'last', at: 36.05 }, { k: 'end', at: 37.7 },
] as const;
type Key = typeof SC[number]['k'];
const END = 40.2;
/** 場面の中で、何秒ごとに1コマ進めるか */
const STEP: Partial<Record<Key, number>> = { faces: 0.62, quiet: BEAT, title: BEAT, fight: BEAT * 2, clash: BEAT, cards: BEAT, rush: BEAT * 2, end: BEAT * 2 };

const CSS = `
@keyframes an-in { from { transform: scale(1.02) } to { transform: scale(1.2) } }
@keyframes an-out { from { transform: scale(1.5) } to { transform: scale(1.04) } }
@keyframes an-pan { from { transform: scale(1.22) translateX(4%) } to { transform: scale(1.22) translateX(-4%) } }
@keyframes an-flash { from { opacity: .95 } to { opacity: 0 } }
@keyframes an-line { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes an-fly { 0% { transform: translateY(70%) rotate(var(--r0)) scale(.7); opacity: 0 } 12% { opacity: 1 } 100% { transform: translateY(-260%) rotate(var(--r1)) scale(1.15); opacity: 1 } }
@keyframes an-down { from { transform: translateY(-102%) } to { transform: translateY(0) } }
@keyframes an-up { from { transform: translateY(102%) } to { transform: translateY(0) } }
@keyframes an-suck { 0% { transform: translate(var(--x), var(--y)) rotate(var(--r0)) scale(1); opacity: 0 } 18% { opacity: 1 } 100% { transform: translate(0, 0) rotate(0deg) scale(.12); opacity: 0 } }
@keyframes an-word { 0% { transform: translateY(18%); opacity: 0 } 30% { transform: translateY(0); opacity: 1 } 100% { opacity: 1 } }
@keyframes an-slam { 0% { transform: scale(3.4); opacity: 0; filter: blur(14px) } 55% { transform: scale(.94); opacity: 1; filter: blur(0) } 75% { transform: scale(1.05) } 100% { transform: scale(1) } }
@keyframes an-pop { 0% { transform: scale(.5); opacity: 0 } 60% { transform: scale(1.1); opacity: 1 } 100% { transform: scale(1); opacity: 1 } }
@keyframes an-fromL { 0% { transform: translateX(-190%) rotate(-18deg) } 38% { transform: translateX(0) rotate(-4deg) } 46% { transform: translateX(9%) rotate(-2deg) } 100% { transform: translateX(-3%) rotate(-5deg) } }
@keyframes an-fromR { 0% { transform: translateX(190%) rotate(18deg); opacity: 1 } 38% { transform: translateX(0) rotate(4deg); opacity: 1 } 46% { transform: translateX(-4%) rotate(4deg); filter: brightness(3) } 100% { transform: translateX(150%) translateY(-30%) rotate(48deg); opacity: 0 } }
@keyframes an-slash { 0%, 36% { transform: rotate(-24deg) scaleX(0); opacity: 0 } 46% { transform: rotate(-24deg) scaleX(1); opacity: 1 } 100% { transform: rotate(-24deg) scaleX(1); opacity: 0 } }
@keyframes an-dmg { 0%, 40% { transform: scale(.3); opacity: 0 } 52% { transform: scale(1.5); opacity: 1 } 100% { transform: scale(1) translateY(-40%); opacity: 0 } }
@keyframes an-shake { 0%, 100% { transform: translate(0, 0) } 20% { transform: translate(-1.6%, 1%) } 40% { transform: translate(1.4%, -1.2%) } 60% { transform: translate(-1%, -.8%) } 80% { transform: translate(.8%, 1%) } }
@keyframes an-full { 0% { transform: scale(1.35); opacity: 0 } 16% { opacity: 1 } 100% { transform: scale(1.04); opacity: 1 } }
@keyframes an-lunge { 0% { transform: translateY(0) scale(1) } 45% { transform: translateY(var(--up)) scale(1.18) } 100% { transform: translateY(0) scale(1) } }
@keyframes an-hit { 0%, 40% { transform: scale(1); filter: none } 50% { transform: scale(.9) translateX(-3%); filter: brightness(3) } 70% { transform: scale(1.04) translateX(2%) } 100% { transform: scale(1) } }
@keyframes an-break { 0% { transform: scale(1); opacity: 1; filter: brightness(1) } 25% { transform: scale(1.15); filter: brightness(4) } 100% { transform: scale(2.6) rotate(14deg); opacity: 0; filter: brightness(4) blur(10px) } }
@keyframes an-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes an-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes an-breathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.05) } }
@keyframes an-burst { from { transform: scale(.2) rotate(0deg); opacity: .9 } to { transform: scale(2.4) rotate(40deg); opacity: 0 } }
`;

const GOLD = '#F6C85F';
const goldText = { background: 'linear-gradient(180deg, #FFFBEB 0%, #F6C85F 45%, #B8941E 56%, #FDE68A 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } as const;
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
const fill = { position: 'absolute', inset: 0 } as const;
/** 並びを決める乱数(毎回同じ並びになる) */
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function Anthem({ cards, song, onDone, ja, onStep }: { cards: AnthemCard[]; song: HTMLAudioElement | null; onDone: (skipped: boolean) => void; ja: boolean; onStep?: (step: string) => void }) {
    const box = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 390, h: 780 });
    const [sc, setSc] = useState(0);
    const [n, setN] = useState(0);
    const done = useRef(false);
    const finish = (skipped: boolean) => { if (done.current) return; done.current = true; try { song?.pause(); } catch { /* 無い端末 */ } onStep?.(skipped ? 'anthem_skip' : 'anthem_done'); onDone(skipped); };
    const fin = useRef(finish); fin.current = finish;

    useEffect(() => {
        const el = box.current; if (!el) return;
        const fit = () => setSize({ w: el.clientWidth || 390, h: el.clientHeight || 780 });
        fit();
        const ro = new ResizeObserver(fit); ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // 曲の進みを見て、場面とコマを進める。曲が鳴らせない端末では、時計で進める
    useEffect(() => {
        const t0 = performance.now();
        let raf = 0, lastSc = -1, lastN = -1, byClock = false, off = 0;
        const tick = () => {
            const clock = (performance.now() - t0) / 1000;
            // 曲が鳴り出すまで最大2.5秒待つ。鳴らなければ時計で進める(あとから鳴り出しても、ずれるので止める)
            let t = 0;
            if (!byClock && song && song.currentTime > 0) t = song.currentTime;
            else if (!byClock && song && clock < 2.5) t = 0;
            else { if (!byClock) { byClock = true; off = song ? clock : 0; try { song?.pause(); } catch { /* 無い端末 */ } } t = clock - off; }
            if (t >= END || (!byClock && song && song.ended) || clock > END + 6) { fin.current(false); return; }
            let i = 0; while (i + 1 < SC.length && t >= SC[i + 1].at) i++;
            const step = STEP[SC[i].k];
            const k = step ? Math.floor((t - SC[i].at) / step) : 0;
            if (i !== lastSc) { lastSc = i; lastN = k; setSc(i); setN(k); }
            else if (k !== lastN) { lastN = k; setN(k); }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [song]);

    const { w, h } = size;
    const u = Math.min(w, h) / 100;          // 短い辺の 1%
    const tall = h > w;
    const key = SC[sc].k;
    const dur = (sc + 1 < SC.length ? SC[sc + 1].at : END) - SC[sc].at;
    const C = useMemo(() => (cards.length ? cards : [{ word: 'WORD', ja: '', art: '', atk: 3, hp: 3 }]), [cards]);
    const card = (i: number) => C[((i % C.length) + C.length) % C.length];

    // 下の部品は、作り直すと動きが最初からになる。1回だけ作って、大きさは M から読む
    const M = useRef({ w, h, u, tall, ja }); M.current = { w, h, u, tall, ja };
    const { Bg, Flash, Face, Full, Threads, Title } = useMemo(() => {
    const Bg = ({ src, anim, pos = '50% 50%', dim = 0 }: { src: string; anim: string; pos?: string; dim?: number }) => (
        <div style={{ ...fill, overflow: 'hidden', background: '#05040A' }}>
            <div style={{ ...fill, backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: pos, transformOrigin: pos, animation: anim, willChange: 'transform' }} />
            {dim > 0 && <div style={{ ...fill, background: `rgba(5,4,10,${dim})` }} />}
        </div>
    );
    const Flash = ({ color = '#fff', ms = 500 }: { color?: string; ms?: number }) => <div style={{ ...fill, background: color, animation: `an-flash ${ms}ms ease-out forwards`, pointerEvents: 'none' }} />;
    /** 札1枚(絵・語・数字) */
    const Face = ({ c, cw, style }: { c: AnthemCard; cw: number; style?: CSSProperties }) => (
        <div style={{ position: 'relative', width: cw, height: cw * 1.4, borderRadius: cw * 0.07, border: `${Math.max(2, cw * 0.022)}px solid ${GOLD}`, background: '#1A1408', boxShadow: `0 ${cw * 0.05}px ${cw * 0.16}px rgba(0,0,0,.7), 0 0 ${cw * 0.12}px rgba(246,200,95,.55)`, overflow: 'hidden', ...style }}>
            {c.art && <div style={{ ...fill, backgroundImage: `url(${c.art})`, backgroundSize: 'cover', backgroundPosition: '50% 30%' }} />}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '46%', background: 'linear-gradient(180deg, rgba(10,8,4,0), rgba(10,8,4,.92) 55%)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: cw * 0.2, textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: cw * (c.word.length > 11 ? 0.105 : 0.135), color: '#FFF6C8', textShadow: '0 2px 6px #000' }}>{c.word}</div>
            <div style={{ position: 'absolute', left: cw * 0.05, bottom: cw * 0.04, width: cw * 0.2, height: cw * 0.2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #93C5FD, #1D4ED8)', border: '2px solid #fff', color: '#fff', fontWeight: 900, fontSize: cw * 0.13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.atk}</div>
            <div style={{ position: 'absolute', right: cw * 0.05, bottom: cw * 0.04, width: cw * 0.2, height: cw * 0.2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FCA5A5, #B91C1C)', border: '2px solid #fff', color: '#fff', fontWeight: 900, fontSize: cw * 0.13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.hp}</div>
        </div>
    );
    /** 画面いっぱいの絵 + 語 */
    const Full = ({ c, k }: { c: AnthemCard; k: number }) => { const { w, u, tall } = M.current; return (
        <div key={k} style={{ ...fill, overflow: 'hidden', background: '#05040A' }}>
            <div style={{ ...fill, backgroundImage: `url(${c.big || c.art})`, backgroundSize: 'cover', backgroundPosition: '50% 28%', animation: `an-full ${BEAT * 2}s cubic-bezier(.2,.7,.3,1) forwards`, transformOrigin: k % 2 ? '30% 40%' : '70% 40%' }} />
            <div style={{ ...fill, background: 'linear-gradient(180deg, rgba(5,4,10,.1) 40%, rgba(5,4,10,.9))' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: tall ? '16%' : '9%', textAlign: 'center', animation: `an-word ${BEAT * 2}s ease-out forwards` }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: Math.min(u * (c.word.length > 10 ? 12 : 16), w * 0.15), lineHeight: 1.05, letterSpacing: 1, ...goldText, filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.9))' }}>{c.word}</div>
                <div style={{ marginTop: u * 1.2, fontWeight: 800, fontSize: u * 4.6, color: '#fff', textShadow: '0 2px 8px #000' }}>{c.ja}</div>
            </div>
        </div>
    ); };
    /** 金の糸 */
    const Threads = ({ count, sec, seed = 0 }: { count: number; sec: number; seed?: number }) => (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ ...fill, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {Array.from({ length: count }, (_, i) => {
                const y0 = 8 + rnd(i, seed + 1) * 84, y1 = 8 + rnd(i, seed + 2) * 84, c1 = rnd(i, seed + 3) * 100, c2 = rnd(i, seed + 4) * 100;
                return <path key={i} d={`M -2 ${y0} C 30 ${c1}, 70 ${c2}, 102 ${y1}`} pathLength={1} fill="none" stroke={GOLD} strokeWidth={0.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray="1" strokeDashoffset="1"
                    style={{ animation: `an-draw ${sec * (0.6 + rnd(i, seed + 5) * 0.4)}s ${rnd(i, seed + 6) * sec * 0.4}s ease-out forwards`, filter: 'drop-shadow(0 0 3px rgba(253,230,138,.9))', strokeWidth: 2 }} />;
            })}
        </svg>
    );
    const Title = ({ sub }: { sub: boolean }) => { const { w, h, u, ja } = M.current; return (
        <div style={{ ...fill, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: Math.min(w * 0.15, h * 0.2), letterSpacing: Math.min(w * 0.012, 10), lineHeight: 1, ...goldText, filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.95)) drop-shadow(0 0 22px rgba(246,200,95,.55))', animation: 'an-slam .62s cubic-bezier(.2,.8,.3,1) both' }}>WORD DUEL</div>
            {sub && <div style={{ marginTop: u * 3, fontFamily: serif, fontWeight: 700, fontSize: Math.min(w * 0.05, h * 0.05), letterSpacing: Math.min(w * 0.012, 8), color: '#FFF6C8', textShadow: '0 2px 10px #000', animation: 'an-pop .5s ease-out both' }}>{ja ? '990の糸で紡ぐ物語' : 'A STORY WOVEN FROM 990 THREADS'}</div>}
        </div>
    ); };
    return { Bg, Flash, Face, Full, Threads, Title };
    }, []);

    let body: ReactNode = null;
    if (key === 'line') {
        body = (
            <div style={{ ...fill, background: '#FBF7EC' }}>
                <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: Math.max(3, u * 0.9), marginTop: -u * 0.45, background: '#D7263D', transformOrigin: '0 50%', animation: `an-line ${dur * 0.86}s cubic-bezier(.5,0,.2,1) forwards`, boxShadow: '0 0 12px rgba(215,38,61,.6)' }} />
            </div>
        );
    } else if (key === 'erase') {
        body = <><Bg src={IMG.blank} anim={`an-in ${dur}s linear forwards`} pos="40% 50%" /><Flash /></>;
    } else if (key === 'granny') {
        const cw = u * 26;
        body = (
            <>
                <Bg src={IMG.granny} anim={`an-out ${dur}s cubic-bezier(.2,.6,.3,1) forwards`} pos="50% 45%" />
                {Array.from({ length: 12 }, (_, i) => (
                    <div key={i} style={{ position: 'absolute', left: `${4 + rnd(i, 1) * 76}%`, bottom: -cw * 0.4, width: cw, height: cw * 0.72, border: `${u * 0.9}px solid #fff`, background: `#fff url(${card(i).art}) center/cover`, boxShadow: '0 6px 18px rgba(0,0,0,.5)', opacity: 0,
                        ['--r0' as string]: `${-30 + rnd(i, 2) * 60}deg`, ['--r1' as string]: `${-50 + rnd(i, 3) * 100}deg`, animation: `an-fly ${1.5 + rnd(i, 4) * 0.5}s ${i * 0.19}s cubic-bezier(.3,.6,.4,1) forwards` } as CSSProperties} />
                ))}
            </>
        );
    } else if (key === 'town') {
        body = <><Bg src={IMG.town} anim={`an-out ${dur}s cubic-bezier(.15,.6,.3,1) forwards`} pos="50% 60%" /><Flash ms={350} /></>;
    } else if (key === 'run') {
        body = <><Bg src={IMG.courier} anim={`an-pan ${dur}s linear forwards`} /><Flash ms={300} /></>;
    } else if (key === 'faces') {
        const who = [IMG.gray, IMG.ink, IMG.midori, IMG.dragon];
        body = (
            <div style={{ ...fill, background: '#05040A', display: 'flex', flexDirection: tall ? 'column' : 'row' }}>
                {who.map((src, i) => (
                    <div key={i} style={{ flex: 1, overflow: 'hidden', position: 'relative', borderLeft: !tall && i ? '3px solid #05040A' : undefined, borderTop: tall && i ? '3px solid #05040A' : undefined }}>
                        {i <= n && <div style={{ ...fill, backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: '50% 22%', animation: `${i % 2 ? 'an-up' : 'an-down'} .28s cubic-bezier(.2,.8,.3,1) both` }} />}
                    </div>
                ))}
            </div>
        );
    } else if (key === 'quiet') {
        const cw = u * 24, c = card(20 + n);
        body = (
            <div style={{ ...fill, background: 'radial-gradient(circle at 50% 42%, #1E2A52 0%, #0B0F24 55%, #05040A 100%)', animation: 'an-fade .5s ease both' }}>
                <div style={{ position: 'absolute', left: '50%', top: '42%', width: u * 46, height: u * 46, margin: `${-u * 23}px 0 0 ${-u * 23}px`, borderRadius: '50%', backgroundImage: `url(${IMG.you})`, backgroundSize: 'cover', border: `${u * 0.7}px solid ${GOLD}`, boxShadow: `0 0 ${u * 9}px rgba(246,200,95,.6)`, animation: `an-breathe ${BEAT * 4}s ease-in-out infinite` }} />
                {Array.from({ length: Math.min(n + 1, 13) }, (_, i) => {
                    const ang = rnd(i, 7) * Math.PI * 2, r = Math.max(w, h) * 0.62;
                    return (
                        <div key={i} style={{ position: 'absolute', left: '50%', top: '42%', marginLeft: -cw / 2, marginTop: -cw * 0.7, ['--x' as string]: `${Math.cos(ang) * r}px`, ['--y' as string]: `${Math.sin(ang) * r}px`, ['--r0' as string]: `${-40 + rnd(i, 8) * 80}deg`, animation: `an-suck ${BEAT * 2.4}s cubic-bezier(.5,0,.8,.4) forwards`, opacity: 0 } as CSSProperties}>
                            <Face c={card(20 + i)} cw={cw} />
                        </div>
                    );
                })}
                <div key={n} style={{ position: 'absolute', left: 0, right: 0, top: tall ? '70%' : '74%', textAlign: 'center', animation: `an-word ${BEAT}s ease-out both` }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: u * 9.5, ...goldText }}>{c.word}</div>
                    <div style={{ marginTop: u * 0.6, fontWeight: 700, fontSize: u * 4, color: '#DCE4FF' }}>{c.ja}</div>
                </div>
            </div>
        );
    } else if (key === 'dark') {
        body = <div style={{ ...fill, background: '#000' }} />;
    } else if (key === 'title') {
        body = (
            <>
                <Bg src={IMG.wide} anim={`an-in ${dur}s linear forwards`} dim={0.5} />
                <Threads count={5} sec={0.9} />
                <Title sub={n >= 4} />
                <Flash ms={420} />
            </>
        );
    } else if (key === 'fight') {
        const cw = Math.min(u * 38, h * 0.36), step = BEAT * 2;
        const duel = n % 2 === 0;
        const a = card(n * 2), b = card(n * 2 + 1);
        body = duel ? (
            <div key={n} style={{ ...fill, overflow: 'hidden', background: '#05040A' }}>
                <div style={{ ...fill, backgroundImage: `url(${IMG.board})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(.55)', animation: `an-shake ${step * 0.5}s ${step * 0.4}s ease` }} />
                <div style={{ ...fill, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u * 2 }}>
                    <div style={{ animation: `an-fromL ${step}s cubic-bezier(.2,.8,.3,1) both`, zIndex: 2 }}><Face c={a} cw={cw} /></div>
                    <div style={{ animation: `an-fromR ${step}s cubic-bezier(.2,.8,.3,1) both` }}><Face c={b} cw={cw} /></div>
                </div>
                <div style={{ position: 'absolute', left: '-10%', right: '-10%', top: '50%', height: u * 2.2, marginTop: -u * 1.1, background: 'linear-gradient(90deg, transparent, #fff 30%, #FDE68A 60%, transparent)', boxShadow: '0 0 30px 8px rgba(253,230,138,.9)', animation: `an-slash ${step}s ease-out both` }} />
                <div style={{ position: 'absolute', left: tall ? '58%' : '60%', top: '30%', fontFamily: serif, fontWeight: 900, fontSize: u * 20, color: '#FF3B5C', WebkitTextStroke: `${u * 0.5}px #fff`, textShadow: '0 4px 12px #000', animation: `an-dmg ${step}s ease-out both` }}>-{a.atk}</div>
            </div>
        ) : <Full c={card(n * 2 + 40)} k={n} />;
    } else if (key === 'cut') {
        body = (
            <div style={{ ...fill, background: '#0A0A0C', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: Math.min(w, h * 0.72), marginLeft: -Math.min(w, h * 0.72) / 2, backgroundImage: `url(${IMG.boss})`, backgroundSize: 'cover', backgroundPosition: '50% 15%', animation: `an-in ${dur}s linear forwards` }} />
                <div style={{ ...fill, background: 'radial-gradient(circle at 50% 40%, rgba(0,0,0,0) 30%, rgba(0,0,0,.85) 90%)' }} />
                <div style={{ position: 'absolute', left: 0, right: 0, top: '52%', height: Math.max(4, u * 1.4), background: '#D7263D', transformOrigin: '0 50%', animation: 'an-line .22s .3s cubic-bezier(.5,0,.2,1) both', boxShadow: '0 0 18px 4px rgba(215,38,61,.8)' }} />
                <Flash ms={260} />
            </div>
        );
    } else if (key === 'clash') {
        // 赤い線(消す側)と、金の糸(つなぐ側)がぶつかる
        body = (
            <div style={{ ...fill, background: '#05040A', overflow: 'hidden', animation: `an-shake ${BEAT * 2}s ${BEAT * 2}s ease` }}>
                <div style={{ ...fill, clipPath: tall ? 'polygon(0 0, 100% 0, 100% 44%, 0 56%)' : 'polygon(0 0, 56% 0, 44% 100%, 0 100%)', backgroundImage: `url(${IMG.redpen})`, backgroundSize: 'cover', backgroundPosition: '50% 40%', animation: `an-in ${dur}s linear forwards` }} />
                <div style={{ ...fill, clipPath: tall ? 'polygon(0 57%, 100% 45%, 100% 100%, 0 100%)' : 'polygon(57% 0, 100% 0, 100% 100%, 45% 100%)', backgroundImage: `url(${IMG.you})`, backgroundSize: 'cover', backgroundPosition: tall ? '50% 20%' : '50% 25%', animation: `an-in ${dur}s linear forwards` }} />
                <div style={{ position: 'absolute', left: '-20%', right: '-20%', top: '50%', height: Math.max(4, u * 1.2), marginTop: -u * 0.6, transform: tall ? 'rotate(-7deg)' : 'rotate(-76deg)', background: `linear-gradient(90deg, #D7263D 0%, #D7263D 49%, #fff 50%, ${GOLD} 51%, ${GOLD} 100%)`, boxShadow: '0 0 26px 6px rgba(255,255,255,.75)' }} />
                {n >= 2 && <Flash ms={500} />}
            </div>
        );
    } else if (key === 'cards') {
        const k = Math.floor(n / 1);
        body = <><Full c={card(60 + k)} k={k} /><Threads count={3} sec={BEAT * 10} seed={9} /></>;
    } else if (key === 'rush') {
        const hp = [20, 16, 11, 7, 3, 1][Math.min(n, 5)];
        const cw = Math.min(u * 25, h * 0.2), step = BEAT * 2;
        body = (
            <div style={{ ...fill, overflow: 'hidden', background: '#05040A' }}>
                <div style={{ ...fill, backgroundImage: `url(${IMG.board})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(.5)' }} />
                <div key={`r${n}`} style={{ position: 'absolute', left: '50%', top: '9%', width: u * 34, height: u * 34, marginLeft: -u * 17, borderRadius: '50%', backgroundImage: `url(${IMG.rival})`, backgroundSize: 'cover', border: `${u * 0.7}px solid #FF3B5C`, boxShadow: `0 0 ${u * 7}px rgba(255,59,92,.7)`, animation: `an-hit ${step}s ease-out both` }}>
                    <div style={{ position: 'absolute', right: -u * 4, bottom: -u * 3, minWidth: u * 14, height: u * 14, borderRadius: u * 7, background: 'linear-gradient(180deg, #E11D48, #7F1D1D)', border: '3px solid #fff', color: '#fff', fontFamily: serif, fontWeight: 900, fontSize: u * 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{hp}</div>
                </div>
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: tall ? '14%' : '6%', display: 'flex', justifyContent: 'center', gap: u * 3 }}>
                    {[0, 1, 2].map(i => (
                        <div key={i === n % 3 ? `a${n}` : `s${i}`} style={{ ['--up' as string]: `${-(h * (tall ? 0.36 : 0.3))}px`, animation: i === n % 3 ? `an-lunge ${step}s cubic-bezier(.4,0,.3,1) both` : undefined, zIndex: i === n % 3 ? 3 : 1 } as CSSProperties}>
                            <Face c={card(80 + i)} cw={cw} />
                        </div>
                    ))}
                </div>
                <div key={`f${n}`} style={{ ...fill, background: '#fff', opacity: 0, animation: `an-flash ${step * 0.5}s ${step * 0.45}s ease-out forwards`, pointerEvents: 'none' }} />
            </div>
        );
    } else if (key === 'last') {
        body = (
            <div style={{ ...fill, overflow: 'hidden', background: '#05040A' }}>
                <div style={{ ...fill, backgroundImage: `url(${IMG.you})`, backgroundSize: 'cover', backgroundPosition: tall ? '50% 22%' : '50% 36%', transformOrigin: '50% 40%', animation: `an-in ${dur}s cubic-bezier(.1,.7,.3,1) forwards` }} />
                <div style={{ position: 'absolute', left: '50%', top: '40%', width: u * 60, height: u * 60, margin: `${-u * 30}px 0 0 ${-u * 30}px`, borderRadius: '50%', background: 'conic-gradient(from 0deg, rgba(253,230,138,0), rgba(253,230,138,.9), rgba(253,230,138,0) 25%, rgba(253,230,138,.9) 50%, rgba(253,230,138,0) 75%, rgba(253,230,138,.9))', animation: `an-burst ${dur}s ease-out both`, mixBlendMode: 'screen' }} />
                <div style={{ position: 'absolute', left: '50%', top: '12%', width: u * 34, height: u * 34, marginLeft: -u * 17, borderRadius: '50%', backgroundImage: `url(${IMG.rival})`, backgroundSize: 'cover', animation: 'an-break .7s ease-out both' }} />
                <Flash ms={700} />
            </div>
        );
    } else {
        body = (
            <>
                <Bg src={IMG.wide} anim={`an-out ${END - SC[sc].at + 0.6}s cubic-bezier(.2,.5,.3,1) forwards`} pos="50% 55%" dim={0.38} />
                <Threads count={14} sec={1.8} seed={3} />
                <Title sub />
                <Flash ms={600} />
                {n >= 3 && <div style={{ ...fill, background: '#000', animation: `an-fade ${BEAT * 1.6}s ease-in both` }} />}
            </>
        );
    }

    return (
        <div ref={box} data-anthem={key} data-anthem-n={n} style={{ position: 'absolute', inset: 0, zIndex: 400, overflow: 'hidden', background: '#05040A', color: '#fff', userSelect: 'none' }}>
            <style>{CSS}</style>
            <div key={`${key}`} style={fill}>{body}</div>
            {/* 上下の黒い帯(映画の画面) */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '6%', background: 'linear-gradient(180deg, #000, rgba(0,0,0,0))', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '6%', background: 'linear-gradient(0deg, #000, rgba(0,0,0,0))', pointerEvents: 'none' }} />
            <button data-act="anthem-skip" onClick={e => { e.stopPropagation(); finish(true); }} style={{ position: 'absolute', right: 12, top: 10, zIndex: 5, border: '1px solid rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.55)', color: '#fff', fontWeight: 800, fontSize: 12, borderRadius: 999, padding: '6px 14px', cursor: 'pointer' }}>{ja ? '飛ばす' : 'Skip'}</button>
        </div>
    );
}
