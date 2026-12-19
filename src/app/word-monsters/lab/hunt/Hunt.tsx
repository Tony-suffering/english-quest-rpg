'use client';
/**
 * 大物狩り(試作 2版め)。/word-monsters/lab/hunt
 * 英単語の命令札を切ると、意味のとおりの事が起きる。クイズは出さない。札に日本語は書かない(切った結果の1行で分かる)。
 * 中身(時計と数字)は engine.ts。ここは 絵・音・入力だけ。記録は lab:hunt:v1 にだけ書く。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { burst, word, shake, rim, confetti, fxEl } from '../../../word-duel/quest/Fx';
import { snd, sndWarm } from '../../../word-duel/quest/FxSound';
import { ACT, BOSSES, DEFS, LIMIT, ME, PEEK, aim, create, cut, partOf, rank, step, type Act, type Boss, type Ev, type G, type Role, type W } from './engine';

const DEV = process.env.NODE_ENV !== 'production';
const KEY = 'lab:hunt:v1', MUTE = 'duel:quest:mute:v1';
const GOLD = '#F6C85F', INK = '#FFF8E2', SUB = '#B9AD8C', RED = '#F87171', BLUE = '#7DD3FC', BG = '#0B0A12';
type Mon = { id: string; type: string; name: string; art: string | null };
const MONS = (DEX as unknown as { mons: Mon[]; types: Record<string, { ja: string; color: string }> });
const artOf = (id: string) => { const m = MONS.mons.find(x => x.id === id); return m?.art || `/monster/${id}.webp`; };
const colorOf = (el: string) => MONS.types[el]?.color || GOLD;
const PARTNER = 'm001';

type Best = { t: number; hits: number; rank: string };
type Rec = { best: Record<string, Best>; plays: number; known: Record<string, number> };
const loadRec = (): Rec => { try { return { best: {}, plays: 0, known: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { best: {}, plays: 0, known: {} }; } };
const saveRec = (r: Rec) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* 書けなくても遊べる */ } };
const muted = () => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } };
const mmss = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const actJa = (g: G, a: Act) => (a.part ? partOf(g, a.part).name + 'の' : '') + ACT[a.k].ja;
const TONE: Record<string, string> = { hit: RED, sweep: RED, big: '#F472B6', guard: BLUE, regen: '#86EFAC' };
const GUARD_ROLES: Role[] = ['delay', 'cancel', 'freeze', 'block', 'half', 'move', 'disrupt', 'skip', 'heal'];
const ROLE_SND: Partial<Record<Role, string>> = { delay: 'tick', cancel: 'vanish', freeze: 'ice-cast', block: 'buff', half: 'buff', move: 'whoosh', disrupt: 'crit', skip: 'vanish', heal: 'heal', weak: 'chime', see: 'chime', power: 'buff', haste: 'wind', extend: 'ok', crack: 'earth-hit', break: 'shatter', strip: 'slash', finish: 'kill' };

const CSS = `
.hl{position:fixed;inset:0;background:${BG};color:${INK};font-family:"Hiragino Sans","Yu Gothic",system-ui,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.hl *{box-sizing:border-box}
.hl-col{position:relative;height:100%;max-width:460px;margin:0 auto;display:flex;flex-direction:column}
.hl-btn{appearance:none;border:1px solid rgba(246,200,95,.5);background:linear-gradient(180deg,#2A2233,#17131F);color:${INK};border-radius:12px;font:inherit;cursor:pointer;padding:0}
.hl-card{position:relative;height:60px;border-radius:10px;border:1px solid rgba(246,200,95,.55);background:linear-gradient(180deg,#2B2436,#16121E);color:${INK};font:inherit;font-weight:800;letter-spacing:.2px;overflow:hidden;cursor:pointer;padding:0 4px;touch-action:none;transition:transform .08s,border-color .15s,opacity .15s}
.hl-card:active{transform:scale(.95)}
.hl-card.cool{border-color:rgba(255,255,255,.14);color:#8C8576}
.hl-card.in{animation:hl-in .35s cubic-bezier(.2,1.4,.4,1)}
.hl-card.hit{animation:hl-use .3s ease-out}
.hl-card.miss{animation:hl-miss .3s ease-out}
@keyframes hl-in{0%{transform:rotateX(90deg) scale(.8);opacity:0}100%{transform:none;opacity:1}}
@keyframes hl-use{0%{background:${GOLD};transform:scale(1.08)}100%{transform:none}}
@keyframes hl-miss{0%{background:#7F1D1D;transform:translateX(-5px)}40%{transform:translateX(5px)}100%{transform:none}}
@keyframes hl-float{0%,100%{translate:0 0}50%{translate:0 -7px}}
@keyframes hl-pulse{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes hl-ban{0%{transform:translate(-50%,-50%) scale(.5);opacity:0}14%{transform:translate(-50%,-50%) scale(1.12);opacity:1}24%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-60%) scale(1);opacity:0}}
@keyframes hl-log{0%{transform:translateY(6px);opacity:0}100%{transform:none;opacity:1}}
@keyframes hl-ring{0%{transform:translate(-50%,-50%) scale(1.5);opacity:.2}100%{transform:translate(-50%,-50%) scale(.55);opacity:1}}
.hl-tag{white-space:nowrap;position:absolute;transform:translate(-50%,-50%);min-width:84px;padding:4px 8px 5px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(11,10,18,.78);color:${INK};font:inherit;text-align:left;cursor:pointer;backdrop-filter:blur(2px);touch-action:manipulation}
.hl-tag.aim{border-color:${GOLD};box-shadow:0 0 0 1px ${GOLD},0 0 14px rgba(246,200,95,.45)}
.hl-tag.act{border-color:${RED};box-shadow:0 0 0 2px ${RED},0 0 18px ${RED};animation:hl-pulse .35s infinite}
.hl-tag.gone{opacity:.6;border-style:dashed}
.hl-chip{display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:99px;font-size:10px;font-weight:700;border:1px solid currentColor;background:rgba(11,10,18,.7);white-space:nowrap}
.hl-scroll{overflow-y:auto;-webkit-overflow-scrolling:touch}
`;

type Log = { w: string; j: string; line: string; ok: boolean; at: number };
type Banner = { text: string; sub?: string; tone: string; at: number };

export default function Hunt() {
    const [screen, setScreen] = useState<'board' | 'fight' | 'end'>('board');
    const [words, setWords] = useState<W[] | null>(null);
    const [rec, setRec] = useState<Rec>({ best: {}, plays: 0, known: {} });
    const [, bump] = useState(0);
    const [log, setLog] = useState<Log | null>(null);
    const [banner, setBanner] = useState<Banner | null>(null);
    const [peek, setPeek] = useState(-1);
    const [fresh, setFresh] = useState(false);
    const gRef = useRef<G | null>(null);
    const rootRef = useRef<HTMLDivElement>(null), bossRef = useRef<HTMLImageElement>(null), meRef = useRef<HTMLImageElement>(null);
    const anchors = useRef<Record<string, HTMLElement | null>>({});
    const flash = useRef<Record<number, { k: 'hit' | 'miss'; at: number }>>({});
    const down = useRef<{ slot: number; timer: number; peeked: boolean } | null>(null);
    const bgm = useRef<HTMLAudioElement | null>(null);
    const endTimer = useRef(0);

    useEffect(() => {
        setRec(loadRec());
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setWords(d.words)).catch(() => setWords([]));
        return () => { bgm.current?.pause(); window.clearTimeout(endTimer.current); };
    }, []);

    const music = (src: string | null, loop = true) => {
        bgm.current?.pause(); bgm.current = null;
        if (!src || muted()) return;
        try { const a = new Audio(src); a.loop = loop; a.volume = .28; void a.play().catch(() => { /* 鳴らせない時は無音で遊ぶ */ }); bgm.current = a; } catch { /* 無音 */ }
    };

    const start = (boss: Boss) => {
        if (!words || !words.length) return;
        const g = create(boss, words); gRef.current = g;
        if (DEV) (window as unknown as { __hunt: G }).__hunt = g;
        flash.current = {}; setLog(null); setPeek(-1); setFresh(false);
        setBanner({ text: '狩りの始まり', sub: `${boss.name} ${boss.band}点級`, tone: GOLD, at: performance.now() });
        sndWarm(); snd('intro'); music('/duel/bgm/battle-3.mp3');
        setScreen('fight');
    };

    const finish = useCallback((g: G) => {
        const r = loadRec(); r.plays++;
        for (const [w, x] of g.learned) if (x.ok > 0) r.known[w] = (r.known[w] || 0) + x.ok;
        let isNew = false;
        if (g.phase === 'won') { const b = r.best[g.boss.id]; if (!b || g.t < b.t) { r.best[g.boss.id] = { t: Math.round(g.t), hits: g.hits, rank: rank(g) }; isNew = true; } }
        saveRec(r); setRec(r); setFresh(isNew); setScreen('end');
    }, []);

    /** 出来事を 絵と音にする */
    const play = useCallback((g: G, e: Ev) => {
        const root = rootRef.current, pel = fxEl('fire'), now = performance.now();
        const at = (k: string) => anchors.current[k] || bossRef.current;
        const meAt = () => { const r = meRef.current?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + 6 } : { x: 100, y: 500 }; };
        switch (e.k) {
            case 'auto': { const a = at(e.part); if (a) burst(a, pel, e.big ? 2 : 1, String(e.dmg)); snd(e.big ? 'hit-2' : 'hit-1', 0, { vol: .45 }); bossRef.current?.animate([{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 140 }); break; }
            case 'card':
                flash.current[e.slot] = { k: e.ok ? 'hit' : 'miss', at: now };
                setLog({ w: e.w.w, j: e.w.j, line: e.line, ok: e.ok, at: now });
                if (e.ok) { snd(ROLE_SND[e.role] || 'ok'); rim(GUARD_ROLES.includes(e.role) ? 'rgba(125,211,252,.55)' : 'rgba(246,200,95,.6)', 300); if (e.role === 'crack' || e.role === 'break') shake(root, 2); }
                else snd('debuff', 0, { vol: .7 });
                break;
            case 'note': setLog({ w: e.w.w, j: e.w.j, line: e.line, ok: true, at: now }); break;
            case 'tele': snd(ACT[e.act.k].slow ? 'charge' : 'tick'); break;
            case 'feint': snd('whoosh'); setBanner({ text: '構えを変えた', tone: RED, at: now }); break;
            case 'hurt': {
                const p = meAt(); rim('rgba(220,38,38,.8)', 520); shake(root, e.dmg >= 4 ? 3 : 2); snd(e.dmg >= 4 ? 'hit-3' : 'stomp');
                word(p.x, p.y, e.halved ? `半分 -${e.dmg / 2}` : `-${e.dmg / 2}`, '#FECACA', '#7F1D1D', e.dmg >= 4 ? 3 : 2);
                bossRef.current?.animate([{ translate: '0 0', scale: '1' }, { translate: '0 46px', scale: '1.22', offset: .35 }, { translate: '0 0', scale: '1' }], { duration: 360, easing: 'ease-out' });
                meRef.current?.animate([{ filter: 'brightness(3) saturate(0)', translate: '0 0' }, { translate: '0 12px', offset: .3 }, { filter: 'none', translate: '0 0' }], { duration: 420 });
                break;
            }
            case 'dodge': { const p = meAt(); word(p.x, p.y, e.how === 'move' ? '外へ出た' : '受けない', '#E0F2FE', '#075985', 2); snd(e.how === 'move' ? 'whoosh' : 'chime'); break; }
            case 'guardUp': snd('debuff'); setBanner({ text: '守りを固められた', sub: '傷が通りにくい', tone: BLUE, at: now }); break;
            case 'regen': snd('heal'); setBanner({ text: '体力を巻き戻された', sub: `+${e.n}`, tone: '#86EFAC', at: now }); break;
            case 'stagger': shake(root, 2); bossRef.current?.animate([{ rotate: '0deg' }, { rotate: '-9deg', offset: .3 }, { rotate: '0deg' }], { duration: 700 }); break;
            case 'break': { const a = at(e.part); if (a) burst(a, 'light', 3); snd('shatter'); shake(root, 3); rim('rgba(246,200,95,.85)', 600); setBanner({ text: `${partOf(g, e.part).name} 破壊`, sub: 'たたみかけろ。札がすぐ戻る', tone: GOLD, at: now }); break; }
            case 'rushHit': { const a = at(e.part); if (a) burst(a, pel, 2, `x${e.mult} ${e.dmg}`); snd('hit-2', 0, { rate: 1 + e.mult * .06 }); shake(root, 1); break; }
            case 'rushEnd': break;
            case 'rage': snd('rumble'); shake(root, 3); rim('rgba(220,38,38,.8)', 900); setBanner({ text: '怒った', sub: `札が ${g.band}点級に入れかわった`, tone: RED, at: now }); break;
            case 'kill':
                snd('kill'); shake(root, 3); confetti(fxEl(g.boss.el), 46); music('/duel/bgm/victory.mp3', false);
                setBanner({ text: e.by ? `${e.by}` : '討伐', sub: e.by ? 'とどめを刺した' : undefined, tone: GOLD, at: now });
                bossRef.current?.animate([{ opacity: 1, filter: 'brightness(3)' }, { opacity: 0, filter: 'brightness(1)', scale: '.86', translate: '0 30px' }], { duration: 1300, fill: 'forwards' });
                endTimer.current = window.setTimeout(() => finish(g), 1700);
                break;
            case 'down': snd('vanish'); music(null); setBanner({ text: '力尽きた', tone: RED, at: now }); endTimer.current = window.setTimeout(() => finish(g), 1300); break;
            case 'flee': snd('wind'); music(null); setBanner({ text: '逃げられた', tone: SUB, at: now }); endTimer.current = window.setTimeout(() => finish(g), 1300); break;
        }
    }, [finish]);

    // 時計
    useEffect(() => {
        if (screen !== 'fight') return;
        let raf = 0, last = performance.now();
        const loop = (now: number) => {
            const g = gRef.current; if (!g) return;
            const dt = Math.min(50, now - last); last = now;
            step(g, dt);
            if (g.ev.length) { const evs = g.ev.splice(0); for (const e of evs) play(g, e); }
            bump(n => (n + 1) % 1e6);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [screen, play]);

    const doCut = (slot: number) => { const g = gRef.current; if (!g) return; cut(g, slot); if (g.ev.length) { const evs = g.ev.splice(0); for (const e of evs) play(g, e); } };
    const onDown = (slot: number, e: React.PointerEvent) => {
        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* 無くても動く */ }
        if (down.current) window.clearTimeout(down.current.timer);
        const d = { slot, peeked: false, timer: window.setTimeout(() => { d.peeked = true; setPeek(slot); }, PEEK) };
        down.current = d;
    };
    const onUp = (slot: number, use: boolean) => {
        const d = down.current; if (!d || d.slot !== slot) return;
        window.clearTimeout(d.timer); down.current = null;
        if (d.peeked) { setPeek(-1); return; }
        if (use) doCut(slot);
    };
    // PC: 1〜6 で札を切る
    useEffect(() => {
        if (screen !== 'fight') return;
        const kd = (e: KeyboardEvent) => { if (e.repeat) return; const n = '123456'.indexOf(e.key); if (n >= 0) doCut(n); };
        window.addEventListener('keydown', kd); return () => window.removeEventListener('keydown', kd);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [screen]);

    const g = gRef.current;
    return (
        <div className="hl" ref={rootRef} data-fx-root onContextMenu={e => e.preventDefault()}
            {...(DEV ? { 'data-lab-hunt': screen === 'fight' && g ? g.phase : screen } : {})}>
            <style>{CSS}</style>
            <div className="hl-col">
                {screen === 'board' && <Board rec={rec} ready={!!words && words.length > 0} onPick={start} />}
                {screen === 'fight' && g && <Fight g={g} log={log} banner={banner} peek={peek} flash={flash.current} bossRef={bossRef} meRef={meRef} anchors={anchors.current} onDown={onDown} onUp={onUp} onAim={k => { aim(g, k); snd('click'); }} />}
                {screen === 'end' && g && <End g={g} rec={rec} fresh={fresh} onAgain={() => start(g.boss)} onBoard={() => { music(null); setScreen('board'); }} />}
            </div>
        </div>
    );
}

function Board({ rec, ready, onPick }: { rec: Rec; ready: boolean; onPick: (b: Boss) => void }) {
    const known = DEFS.filter(d => rec.known[d.w]).length;
    return (
        <div className="hl-scroll" style={{ padding: '22px 16px 28px', height: '100%' }}>
            <div style={{ fontSize: 11, letterSpacing: 4, color: GOLD }}>WORD MONSTERS 試作</div>
            <h1 style={{ margin: '4px 0 6px', fontSize: 26, letterSpacing: 2 }}>大物狩り</h1>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7, color: SUB }}>英単語の札を切ると、言葉の意味のとおりの事が起きる。</p>
            <div style={{ margin: '12px 0 14px', fontSize: 12, color: GOLD }}>効かせた言葉 {known} / {DEFS.length}</div>
            <div style={{ display: 'grid', gap: 10 }}>
                {BOSSES.map(b => {
                    const best = rec.best[b.id];
                    return (
                        <button key={b.id} className="hl-btn" data-quest={b.id} disabled={!ready} onClick={() => onPick(b)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', textAlign: 'left', opacity: ready ? 1 : .5 }}>
                            <div style={{ width: 76, height: 76, flex: 'none', borderRadius: 10, background: `radial-gradient(circle at 50% 60%,${colorOf(b.el)}55,transparent 70%)`, display: 'grid', placeItems: 'center' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={artOf(b.mon)} alt="" style={{ maxWidth: 76, maxHeight: 76 }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 10, color: SUB }}>{b.title}</div>
                                <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>{b.name}</div>
                                <div style={{ fontSize: 11, color: SUB, marginTop: 2 }}>{b.band}点級の札 / {b.note}</div>
                            </div>
                            <div style={{ textAlign: 'right', flex: 'none', fontSize: 11, color: best ? GOLD : SUB }}>
                                {best ? <><div style={{ fontSize: 20, fontWeight: 900 }}>{best.rank}</div>{mmss(best.t)}</> : 'まだ'}
                            </div>
                        </button>
                    );
                })}
            </div>
            <ul style={{ margin: '16px 0 0', padding: '0 0 0 16px', fontSize: 12, lineHeight: 1.9, color: SUB }}>
                <li>相棒は 狙った部位を斬り続ける。部位の名札を押すと 狙いが変わる</li>
                <li>相手の構えを見て、合う言葉を切る。札は切ると しばらく戻らない</li>
                <li>札を長押しすると 例文が見える</li>
            </ul>
        </div>
    );
}

type FightP = {
    g: G; log: Log | null; banner: Banner | null; peek: number; flash: Record<number, { k: 'hit' | 'miss'; at: number }>;
    bossRef: React.RefObject<HTMLImageElement | null>; meRef: React.RefObject<HTMLImageElement | null>; anchors: Record<string, HTMLElement | null>;
    onDown: (slot: number, e: React.PointerEvent) => void; onUp: (slot: number, use: boolean) => void; onAim: (k: string) => void;
};
function Fight({ g, log, banner, peek, flash, bossRef, meRef, anchors, onDown, onUp, onAim }: FightP) {
    const now = performance.now(), t = g.tele, col = colorOf(g.boss.el);
    const frozen = g.frozen > g.t, armor = g.armor > g.t;
    const tp = t ? Math.min(1, (g.t - t.t0) / t.dur) : 0;
    const near = !t && !g.rush ? Math.max(0, Math.min(1, (g.t - g.gapFrom) / Math.max(1, g.nextAt - g.gapFrom))) : t ? 1 : 0;
    const lockLeft = Math.max(0, g.lock - g.t), lockAll = Math.max(1, g.lock - g.lockFrom);
    const sec = (until: number) => Math.max(0, Math.ceil((until - g.t) / 1000));
    const hearts = [0, 1, 2, 3].map(i => Math.max(0, Math.min(2, g.me - i * 2)));
    const bossTf = g.rush ? 'rotate(7deg) translateY(16px)' : t ? `scale(${1 + tp * .07}) translateY(${tp * 10}px)` : 'none';
    const bossFilter = frozen ? 'grayscale(.9) brightness(.8)' : g.rush ? 'brightness(.75)' : g.rage ? 'drop-shadow(0 0 10px rgba(239,68,68,.9))' : `drop-shadow(0 0 12px ${col}66)`;
    const showLog = log && now - log.at < 4200 ? log : null;
    const pk = peek >= 0 ? g.hand[peek] : null;
    const upcoming = g.see > g.t ? g.plan.slice(0, 2) : [];
    return (
        <>
            {/* 上: 相手の体力・気配 */}
            <div style={{ padding: '8px 12px 6px', flex: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1 }}>{g.boss.name}</div>
                    {g.rage && <span className="hl-chip" style={{ color: RED }}>怒り</span>}
                    {armor && <span className="hl-chip" style={{ color: BLUE }}>守り {sec(g.armor)}</span>}
                    {frozen && <span className="hl-chip" style={{ color: '#E5E7EB' }}>停止 {sec(g.frozen)}</span>}
                    <div style={{ marginLeft: 'auto', fontSize: 12, color: LIMIT - g.t < 30000 ? RED : SUB, fontVariantNumeric: 'tabular-nums' }}>残り {mmss(LIMIT - g.t)}</div>
                </div>
                <div style={{ position: 'relative', height: 10, marginTop: 5, borderRadius: 6, background: '#241E2E', overflow: 'hidden', border: armor ? `1px solid ${BLUE}` : '1px solid rgba(255,255,255,.12)' }} {...(DEV ? { 'data-hp': g.hp } : {})}>
                    <div style={{ width: `${(g.hp / g.hpMax) * 100}%`, height: '100%', background: g.rage ? 'linear-gradient(90deg,#DC2626,#F87171)' : `linear-gradient(90deg,${GOLD},#FFE9A8)`, transition: 'width .15s' }} />
                    <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'rgba(0,0,0,.6)' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, height: 16 }}>
                    <div style={{ fontSize: 10, color: SUB, flex: 'none' }}>気配</div>
                    <div style={{ flex: 1, height: 4, borderRadius: 3, background: '#241E2E', overflow: 'hidden' }}>
                        <div style={{ width: `${near * 100}%`, height: '100%', background: near > .8 ? RED : '#9A8F74' }} />
                    </div>
                    {upcoming.length > 0 && <div style={{ fontSize: 10, color: BLUE, flex: 'none', whiteSpace: 'nowrap' }}>次 {upcoming.map(a => actJa(g, a)).join(' → ')}</div>}
                </div>
            </div>

            {/* 戦いの場 */}
            <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', background: `linear-gradient(180deg,rgba(11,10,18,.55),rgba(11,10,18,.2) 40%,rgba(11,10,18,.75)),url(/study-monster/battle.webp) center/cover`, boxShadow: g.rush ? `inset 0 0 0 2px ${GOLD},inset 0 0 40px rgba(246,200,95,.45)` : g.rage ? 'inset 0 0 50px rgba(220,38,38,.45)' : 'none' }}>
                <div style={{ position: 'absolute', left: '50%', top: 6, transform: 'translateX(-50%)', height: 'calc(100% - 104px)', aspectRatio: '1 / 1', maxWidth: 'calc(100% - 12px)' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={bossRef} src={artOf(g.boss.mon)} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: bossTf, filter: bossFilter, transition: 'transform .12s', animation: frozen || g.rush ? 'none' : `hl-float ${g.rage ? 1.3 : 2.6}s ease-in-out infinite`, pointerEvents: 'none' }} />
                    {g.parts.map(p => {
                        const acting = !!t && t.act.part === p.k, weak = g.weak.until > g.t && g.weak.part === p.k, isAim = g.target === p.k;
                        return (
                            <div key={p.k}>
                                <div ref={el => { anchors[p.k] = el; }} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, width: 36, height: 36, margin: '-18px 0 0 -18px', pointerEvents: 'none' }} />
                                {acting && <div key={t!.t0} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, width: 150, height: 150, borderRadius: '50%', border: `3px solid ${TONE[t!.act.k]}`, animation: `hl-ring ${t!.dur}ms linear both`, pointerEvents: 'none' }} />}
                                <button className={`hl-tag${isAim ? ' aim' : ''}${acting ? ' act' : ''}${p.broken ? ' gone' : ''}`} data-part={p.k} onClick={() => onAim(p.k)} style={{ left: `${Math.max(16, Math.min(84, p.x))}%`, top: `${p.y}%` }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
                                        <span style={{ fontSize: 13, fontWeight: 800 }}>{p.name}</span>
                                        <span style={{ fontSize: 9, color: p.broken ? SUB : TONE[p.act], textDecoration: p.broken ? 'line-through' : 'none' }}>{ACT[p.act].ja}</span>
                                    </div>
                                    {p.broken ? <div style={{ fontSize: 9, color: GOLD, marginTop: 2 }}>壊れた</div> : (
                                        <div style={{ height: 4, marginTop: 4, borderRadius: 2, background: 'rgba(255,255,255,.16)', overflow: 'hidden' }}>
                                            <div style={{ width: `${(p.left / p.gauge) * 100}%`, height: '100%', background: p.left <= p.gauge / 2 ? '#FB923C' : '#E5E7EB' }} />
                                        </div>
                                    )}
                                    {(isAim || weak) && <div style={{ position: 'absolute', left: 4, top: -15, display: 'flex', gap: 3 }}>
                                        {weak && <span className="hl-chip" style={{ color: '#FDE047' }}>もろい {sec(g.weak.until)}</span>}
                                        {isAim && <span className="hl-chip" style={{ color: GOLD }}>狙い</span>}
                                    </div>}
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* なぎ払いの届く側 */}
                {t && t.act.k === 'sweep' && <div style={{ position: 'absolute', bottom: 0, height: 100, width: '50%', left: t.side ? '50%' : 0, background: 'linear-gradient(0deg,rgba(220,38,38,.6),transparent)', borderTop: `1px dashed ${RED}`, animation: 'hl-pulse .35s infinite', pointerEvents: 'none' }} />}

                {/* 相棒と こちらの体力 */}
                <div style={{ position: 'absolute', bottom: 4, left: g.side ? 'calc(100% - 84px)' : 8, width: 76, transition: 'left .18s cubic-bezier(.2,1.3,.4,1)', pointerEvents: 'none' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={meRef} src={artOf(PARTNER)} alt="" draggable={false} style={{ width: 76, height: 76, objectFit: 'contain', transform: g.side ? 'scaleX(-1)' : 'none', filter: g.power.until > g.t ? `drop-shadow(0 0 10px ${GOLD})` : 'drop-shadow(0 4px 6px rgba(0,0,0,.6))' }} />
                </div>
                <div style={{ position: 'absolute', bottom: 8, left: g.side ? 10 : 92, right: g.side ? 92 : 10, display: 'flex', flexDirection: 'column', gap: 5, alignItems: g.side ? 'flex-end' : 'flex-start', pointerEvents: 'none' }}>
                    {/* 予兆 */}
                    {t && (
                        <div data-tele={DEV ? t.act.k : undefined} style={{ alignSelf: 'stretch', padding: '6px 12px 8px', borderRadius: 10, background: 'rgba(11,10,18,.9)', border: `1.5px solid ${TONE[t.act.k]}`, textAlign: 'center', pointerEvents: 'none' }}>
                            <div style={{ fontSize: 16, fontWeight: 900, color: TONE[t.act.k], letterSpacing: 1, whiteSpace: 'nowrap' }}>{actJa(g, t.act)}{t.act.k === 'sweep' ? (t.side ? ' 右へ' : ' 左へ') : ''}</div>
                            <div style={{ height: 5, marginTop: 5, borderRadius: 3, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}>
                                <div style={{ width: `${(1 - tp) * 100}%`, height: '100%', background: TONE[t.act.k] }} />
                            </div>
                        </div>
                    )}
                    {g.rush && (
                        <div style={{ alignSelf: 'stretch', padding: '6px 12px 8px', borderRadius: 10, background: 'rgba(11,10,18,.9)', border: `1.5px solid ${GOLD}`, textAlign: 'center', pointerEvents: 'none' }} data-rush={DEV ? g.rush.mult : undefined}>
                            <div style={{ fontSize: 16, fontWeight: 900, color: GOLD, letterSpacing: 1 }}>たたみかけ x{g.rush.mult}</div>
                            <div style={{ height: 5, marginTop: 5, borderRadius: 3, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.max(0, (g.rush.until - g.t) / (g.rush.until - g.rush.t0)) * 100}%`, height: '100%', background: GOLD }} />
                            </div>
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: g.side ? 'flex-end' : 'flex-start' }}>
                        {g.block.until > g.t && <span className="hl-chip" style={{ color: BLUE }}>受けない {sec(g.block.until)}</span>}
                        {g.half.until > g.t && <span className="hl-chip" style={{ color: BLUE }}>半分 {sec(g.half.until)}</span>}
                        {g.power.until > g.t && <span className="hl-chip" style={{ color: GOLD }}>力 {g.power.n}倍 {sec(g.power.until)}</span>}
                        {g.haste > g.t && <span className="hl-chip" style={{ color: '#86EFAC' }}>戻り速い {sec(g.haste)}</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 5 }} {...(DEV ? { 'data-me': g.me } : {})}>
                        {hearts.map((h, i) => (
                            <div key={i} style={{ position: 'relative', width: 16, height: 16, transform: 'rotate(45deg)', border: `1.5px solid ${GOLD}`, background: '#1A1622', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${h * 50}%`, background: g.me <= 2 ? RED : GOLD }} />
                            </div>
                        ))}
                    </div>
                </div>

                {banner && now - banner.at < 1500 && (
                    <div key={banner.at} style={{ position: 'absolute', zIndex: 5, left: '50%', top: '36%', animation: 'hl-ban 1.5s ease-out both', textAlign: 'center', pointerEvents: 'none', whiteSpace: 'nowrap', padding: '10px 22px 12px', borderRadius: 14, background: 'rgba(11,10,18,.84)', border: '1px solid ' + banner.tone }}>
                        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 3, color: banner.tone, WebkitTextStroke: '1px rgba(0,0,0,.5)', textShadow: '0 3px 0 rgba(0,0,0,.7),0 0 22px rgba(0,0,0,.9)' }}>{banner.text}</div>
                        {banner.sub && <div style={{ fontSize: 12, marginTop: 4, color: INK, textShadow: '0 1px 4px #000' }}>{banner.sub}</div>}
                    </div>
                )}
            </div>

            {/* 切った結果の1行(長押しの間は 例文) */}
            <div style={{ position: 'relative', flex: 'none', height: 50, padding: '5px 12px 0', background: '#100D18', borderTop: '1px solid rgba(246,200,95,.25)' }} data-log={DEV && showLog ? (showLog.ok ? 'ok' : 'miss') : undefined}>
                {pk && (
                    <div data-peek style={{ position: 'absolute', zIndex: 6, left: 8, right: 8, bottom: 4, padding: '9px 12px 10px', borderRadius: 10, background: '#1D1828', border: '1px solid ' + GOLD, fontSize: 12.5, lineHeight: 1.55, boxShadow: '0 -6px 20px rgba(0,0,0,.6)' }}>
                        <div style={{ fontSize: 10, color: GOLD, letterSpacing: 1 }}>{pk.w.w} の例文</div>
                        <div style={{ color: INK }}>{pk.w.l || pk.w.w}</div>
                        <div style={{ color: SUB, marginTop: 2 }}>{pk.w.lj || ''}</div>
                    </div>
                )}
                {showLog ? (
                    <div key={showLog.at} style={{ animation: 'hl-log .18s ease-out both' }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: showLog.ok ? GOLD : RED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{showLog.w} <span style={{ color: SUB, fontWeight: 400 }}>=</span> {showLog.j}</div>
                        <div style={{ fontSize: 12, color: showLog.ok ? INK : '#FCA5A5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{showLog.line}</div>
                    </div>
                ) : (
                    <div style={{ fontSize: 11, color: SUB, lineHeight: '40px' }}>構えに合う言葉を切る。長押しで例文</div>
                )}
                {lockLeft > 0 && <div style={{ position: 'absolute', left: 0, bottom: 0, height: 2, width: `${(lockLeft / lockAll) * 100}%`, background: GOLD }} />}
            </div>

            {/* 手もとの札 */}
            <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, padding: '8px 10px 12px', background: '#100D18', opacity: lockLeft > 0 ? .62 : 1 }}>
                {g.hand.map((c, i) => {
                    const f = flash[i], fk = f && now - f.at < 300 ? f.k : '', cool = c.cd > 0, isNew = g.t - c.born < 400 && g.t > 500;
                    const len = c.w.w.length;
                    return (
                        <button key={c.n} className={`hl-card${cool ? ' cool' : ''}${fk ? ' ' + fk : ''}${isNew ? ' in' : ''}`} data-card={i} {...(DEV ? { 'data-role': c.d.role, 'data-cd': Math.round(c.cd) } : {})}
                            onPointerDown={e => onDown(i, e)} onPointerUp={() => onUp(i, true)} onPointerCancel={() => onUp(i, false)}>
                            {cool && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(c.cd / c.cdMax) * 100}%`, background: 'rgba(0,0,0,.55)', borderTop: '1px solid rgba(246,200,95,.35)' }} />}
                            <span style={{ position: 'relative', fontSize: len >= 11 ? 13 : len >= 9 ? 14.5 : 16 }}>{c.w.w}</span>
                            <span style={{ position: 'absolute', left: 5, top: 3, fontSize: 8, fontWeight: 400, color: SUB }}>{c.d.b}</span>
                            {cool && <span style={{ position: 'absolute', right: 6, bottom: 3, fontSize: 11, color: INK, fontVariantNumeric: 'tabular-nums' }}>{Math.ceil(c.cd / 1000)}</span>}
                        </button>
                    );
                })}
            </div>
        </>
    );
}

function End({ g, rec, fresh, onAgain, onBoard }: { g: G; rec: Rec; fresh: boolean; onAgain: () => void; onBoard: () => void }) {
    const won = g.phase === 'won', rk = rank(g), best = rec.best[g.boss.id];
    const list = [...g.learned.values()].sort((a, z) => z.ok - a.ok);
    const landed = list.filter(x => x.ok > 0), not = list.filter(x => x.ok === 0);
    const unseen = [...g.hand.filter(c => !g.learned.has(c.w.w))];
    const broken = g.parts.filter(p => p.broken);
    const cell = (label: string, v: string, hot = false) => (
        <div style={{ padding: '8px 4px', borderRadius: 10, background: '#17131F', border: '1px solid rgba(255,255,255,.08)', textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 900, color: hot ? GOLD : INK, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
            <div style={{ fontSize: 10, color: SUB, marginTop: 2 }}>{label}</div>
        </div>
    );
    return (
        <div className="hl-scroll" style={{ padding: '20px 16px 28px', height: '100%' }} data-end={DEV ? g.phase : undefined}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 64, height: 64, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 14, border: `2px solid ${won ? GOLD : SUB}`, fontSize: 34, fontWeight: 900, color: won ? GOLD : SUB }}>{won ? rk : '-'}</div>
                <div>
                    <div style={{ fontSize: 11, color: SUB }}>{g.boss.name} {g.boss.band}点級</div>
                    <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 2, color: won ? GOLD : RED }}>{won ? '狩った' : g.phase === 'lost' ? '力尽きた' : '逃げられた'}</div>
                    {won && g.killBy && <div style={{ fontSize: 11, color: INK }}>とどめの言葉 {g.killBy}</div>}
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, marginTop: 14 }}>
                {cell('かかった時間', mmss(g.t), fresh)}
                {cell('食らった数', String(g.hits))}
                {cell('しのいだ数', String(g.dodged))}
                {cell('効かせた言葉', String(landed.length), true)}
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: fresh ? GOLD : SUB }}>{fresh ? 'この相手の いちばん速い記録' : best ? `これまでの記録 ${mmss(best.t)}(${best.rank})` : '狩りきると 記録が残る'}</div>

            <div style={{ marginTop: 16, fontSize: 12, color: GOLD, letterSpacing: 1 }}>素材</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                {g.parts.map(p => <span key={p.k} className="hl-chip" style={{ color: p.broken ? GOLD : '#5F5A50', fontSize: 11, padding: '3px 9px' }}>{p.name}の欠片{p.broken ? '' : '(壊せず)'}</span>)}
                {broken.length === 3 && <span className="hl-chip" style={{ color: '#FDE047', fontSize: 11, padding: '3px 9px' }}>全部位破壊</span>}
            </div>

            <div style={{ marginTop: 16, fontSize: 12, color: GOLD, letterSpacing: 1 }}>取り戻した言葉 {landed.length}</div>
            <div style={{ marginTop: 6, display: 'grid', gap: 6 }}>
                {landed.map(x => (
                    <div key={x.w.w} style={{ padding: '7px 10px', borderRadius: 10, background: '#17131F', border: '1px solid rgba(246,200,95,.25)' }}>
                        <div style={{ fontSize: 14, fontWeight: 800 }}>{x.w.w} <span style={{ color: SUB, fontWeight: 400 }}>=</span> <span style={{ color: GOLD }}>{x.w.j}</span><span style={{ float: 'right', fontSize: 10, color: SUB, fontWeight: 400 }}>効いた {x.ok} / 切った {x.used}</span></div>
                        <div style={{ fontSize: 11, color: SUB, marginTop: 2 }}>{x.d.how}</div>
                    </div>
                ))}
                {landed.length === 0 && <div style={{ fontSize: 12, color: SUB }}>まだ1つも効かせていない</div>}
            </div>
            {(not.length > 0 || unseen.length > 0) && <>
                <div style={{ marginTop: 14, fontSize: 12, color: SUB, letterSpacing: 1 }}>まだ効かせていない言葉</div>
                <div style={{ marginTop: 6, display: 'grid', gap: 4 }}>
                    {[...not.map(x => ({ w: x.w, d: x.d })), ...unseen.map(c => ({ w: c.w, d: c.d }))].map(x => (
                        <div key={x.w.w} style={{ fontSize: 12, color: SUB }}><b style={{ color: INK }}>{x.w.w}</b> = {x.w.j}。{x.d.how}</div>
                    ))}
                </div>
            </>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 8, marginTop: 20 }}>
                <button className="hl-btn" data-go="board" onClick={onBoard} style={{ padding: '13px 0', fontSize: 13 }}>相手を選ぶ</button>
                <button className="hl-btn" data-go="again" onClick={onAgain} style={{ padding: '13px 0', fontSize: 14, fontWeight: 800, color: '#1A1408', background: `linear-gradient(180deg,#FFE9A8,${GOLD})` }}>もう1回 狩る</button>
            </div>
        </div>
    );
}
