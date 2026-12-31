'use client';

/**
 * 英語が操縦かんになる道案内: Yachiyo さんのアプリ(/mine/yachiyo)の中の1画面。
 *
 * 旅の人が広島の地図の上に立っている。英語のボタンを押すと、旅の人はその通りに次の角まで歩く。
 * 左と右は「旅の人から見た向き」で決まる(南へ歩いているときは、左が東になる)。
 * 道の点と線・6つの道・声の文は src/data/english/mine/yachiyo-drive.json。地図の絵は public/mine/yachiyo/art/map.webp(768 の升目、北が上)。
 * LOGIC-START から LOGIC-END までは画面を持たない決まりの部分。最短の手数(best)はこの部分をそのまま使って確かめている。
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import RAW from '@/data/english/mine/yachiyo-drive.json';

// LOGIC-START
type DNode = { id: string; x: number; y: number; name?: string; kind?: string };
type DEdge = { a: string; b: string; bridge?: boolean; arcade?: boolean; tram?: boolean; tramOnly?: boolean; via?: number[][] };
type Exit = { to: string; e: DEdge; pts: number[][] };
type Graph = { nodes: Record<string, DNode>; exits: Record<string, Exit[]> };
type State = { at: string; face: number; ride: boolean };
type Cmd = 'straight' | 'left' | 'right' | 'around' | 'bridge' | 'arcade' | 'tram' | 'stay' | 'off';
type Move = { state: State; pts: number[][] };

// 向きは 0=北 1=東 2=南 3=西。地図は北が上、y は下へ増える。
const FACE_DEG = [-90, 0, 90, 180];
const TURN: Record<string, number> = { straight: 0, right: 1, around: 2, left: 3 };
const TOL = 50;

function buildGraph(nodes: DNode[], edges: DEdge[]): Graph {
    const g: Graph = { nodes: {}, exits: {} };
    for (const n of nodes) { g.nodes[n.id] = n; g.exits[n.id] = []; }
    for (const e of edges) {
        const A = g.nodes[e.a]; const B = g.nodes[e.b];
        if (!A || !B) continue;
        const pts = [[A.x, A.y], ...(e.via ?? []), [B.x, B.y]];
        g.exits[e.a].push({ to: e.b, e, pts });
        g.exits[e.b].push({ to: e.a, e, pts: [...pts].reverse() });
    }
    return g;
}

// 出口の最初の向きと、向き face との角度の差(0〜180度)。
function off(ex: Exit, face: number): number {
    const dx = ex.pts[1][0] - ex.pts[0][0]; const dy = ex.pts[1][1] - ex.pts[0][1];
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    return Math.abs(((a - FACE_DEG[face] + 540) % 360) - 180);
}

// 歩き終えたときの向き(最後の1区間から決める)。
function faceOf(pts: number[][]): number {
    const p = pts[pts.length - 2]; const q = pts[pts.length - 1];
    const dx = q[0] - p[0]; const dy = q[1] - p[1];
    return Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 1 : 3) : (dy >= 0 ? 2 : 0);
}

function pick(list: Exit[], face: number, tol: number): Exit | null {
    let best: Exit | null = null; let bd = tol + 0.001;
    for (const ex of list) { const d = off(ex, face); if (d < bd) { bd = d; best = ex; } }
    return best;
}

// 電車は、次の電停まで線路をたどる。
function rideFrom(g: Graph, first: Exit): Move {
    const pts = [...first.pts]; let at = first.to; let face = faceOf(first.pts);
    for (let i = 0; i < 20 && g.nodes[at].kind !== 'stop'; i++) {
        const next = pick(g.exits[at].filter(x => x.e.tram), face, 100);
        if (!next) break;
        pts.push(...next.pts.slice(1)); at = next.to; face = faceOf(next.pts);
    }
    return { state: { at, face, ride: true }, pts };
}

// 命令を1つ受けて、次の様子と歩く線を返す。できない命令は null。
function resolve(g: Graph, s: State, cmd: Cmd): Move | null {
    const here = g.exits[s.at];
    const N = g.nodes[s.at];
    if (s.ride) {
        if (cmd === 'off') return { state: { at: s.at, face: s.face, ride: false }, pts: [[N.x, N.y]] };
        if (cmd === 'stay') { const ex = pick(here.filter(x => x.e.tram), s.face, 100); return ex ? rideFrom(g, ex) : null; }
        return null;
    }
    const walkable = here.filter(x => !x.e.tramOnly);
    if (cmd === 'tram') {
        if (N.kind !== 'stop') return null;
        const lines = here.filter(x => x.e.tram);
        const ex = lines.length === 1 ? lines[0] : pick(lines, s.face, TOL);
        return ex ? rideFrom(g, ex) : null;
    }
    let ex: Exit | null = null;
    if (cmd === 'bridge') ex = pick(walkable.filter(x => x.e.bridge), s.face, TOL);
    else if (cmd === 'arcade') {
        // 後ろがもうアーケードなら、中にいる。入口でだけ使える。
        const inside = pick(walkable.filter(x => x.e.arcade), (s.face + 2) % 4, TOL);
        ex = inside ? null : pick(walkable.filter(x => x.e.arcade), s.face, TOL);
    } else if (cmd in TURN) ex = pick(walkable, (s.face + TURN[cmd]) % 4, TOL);
    if (!ex) return null;
    return { state: { at: ex.to, face: faceOf(ex.pts), ride: false }, pts: ex.pts };
}

// その場で出すボタン。
function buttons(g: Graph, s: State): Cmd[] {
    if (s.ride) return ['stay', 'off'];
    const extra: Cmd[] = (['bridge', 'arcade', 'tram'] as Cmd[]).filter(c => resolve(g, s, c) !== null);
    return ['straight', 'around', 'left', 'right', ...extra];
}

function starsFor(count: number, miss: number, best: number): number {
    if (miss === 0 && count <= best + 1) return 3;
    if (miss <= 2 && count <= best + 4) return 2;
    return 1;
}
// LOGIC-END

type VL = { v: string; en: string; ja: string };
type Route = { id: string; title: string; who: string; start: string; face: string; goal: string; ask: VL; thanks: VL; best: number };
type DriveData = { nodes: DNode[]; edges: DEdge[]; routes: Route[]; lines: (VL & { voice: string })[] };
type Props = { base: string; say: (id: string, text: string) => Promise<void>; cleared: Record<string, number>; onClear: (routeId: string, stars: number) => void; back: () => void };
type Bubble = VL & { me: boolean };
type Pos = { x: number; y: number; rot: number };

const DATA = RAW as unknown as DriveData;
const G = buildGraph(DATA.nodes, DATA.edges);
const LINE: Record<string, VL> = Object.fromEntries(DATA.lines.map(l => [l.v, { v: l.v, en: l.en, ja: l.ja }]));
const CMD_V: Record<Cmd, string> = { straight: 'd_straight', left: 'd_left', right: 'd_right', around: 'd_around', bridge: 'd_bridge', arcade: 'd_arcade', tram: 'd_tram', stay: 'd_stay', off: 'd_off' };
const FACE_IX: Record<string, number> = { N: 0, E: 1, S: 2, W: 3 };
const FACE_JA = ['北', '東', '南', '西'];
const MAP = 768;

const C = {
    paper: '#F6EFDD', card: '#FFFDF6', ink: '#2B2A25', sub: '#6B6658', faint: '#A39C88', line: '#E2D6B8',
    moss: '#55733F', mossSoft: '#E6EDD8', teal: '#1F5F5B', tealSoft: '#E3F0EE', brick: '#B4472F', mustard: '#C8921B', mustardSoft: '#FBEFC9',
};
const FONT = '"Hiragino Maru Gothic ProN","Yu Gothic UI","Noto Sans JP","Meiryo",sans-serif';
const EN = 'Georgia, "Times New Roman", serif';
const btn = (bg: string, fg = '#fff'): React.CSSProperties => ({ border: 'none', borderRadius: 999, padding: '12px 22px', background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 0 rgba(43,42,37,.16)' });
const panel: React.CSSProperties = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 18, padding: 16, boxShadow: '0 6px 18px rgba(43,42,37,.06)' };
const label: React.CSSProperties = { fontSize: 11.5, letterSpacing: '0.22em', fontWeight: 800, color: C.moss };
const plain: React.CSSProperties = { border: 'none', background: 'transparent', padding: 0, textAlign: 'left', cursor: 'pointer', fontFamily: FONT };
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function Stars({ n, size = 15 }: { n: number; size?: number }) {
    if (!n) return <span style={{ fontSize: 12, color: C.faint, fontWeight: 700 }}>まだ</span>;
    return (
        <span aria-label={`星${n}つ`} style={{ display: 'inline-flex', gap: 2 }}>
            {[1, 2, 3].map(i => <svg key={i} width={size} height={size} viewBox="0 0 20 20"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z" fill={i <= n ? C.mustard : C.line} /></svg>)}
        </span>
    );
}

function Face({ src, size = 44 }: { src: string; size?: number }) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} style={{ flex: '0 0 auto', width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${C.card}`, boxShadow: '0 3px 8px rgba(43,42,37,.18)', background: C.mustardSoft }} />;
}

export default function Drive({ base, say, cleared, onClear, back }: Props) {
    // 一覧は出さない。開いたら、まだ着いていない最初の道がすぐ始まる。上の顔で道を切りかえる。
    const [sel, setSel] = useState(() => (DATA.routes.find(r => !cleared[r.id]) ?? DATA.routes[0]).id);
    const [attempt, setAttempt] = useState(0);
    const route = DATA.routes.find(r => r.id === sel) ?? DATA.routes[0];
    const ix = DATA.routes.indexOf(route);
    const nextRoute = DATA.routes[ix + 1];
    return (
        <div style={{ fontFamily: FONT, color: C.ink }}>
            <div style={{ display: 'flex', gap: 8, paddingTop: 14, justifyContent: 'center' }}>
                {DATA.routes.map((r, i) => {
                    const on = r.id === sel;
                    return (
                        <button key={r.id} onClick={() => { setAttempt(0); setSel(r.id); }} aria-label={`${i + 1}番めの道 ${r.title}`} className="y-tap" style={{ ...plain, position: 'relative', borderRadius: 999, padding: 2, border: `3px solid ${on ? C.brick : 'transparent'}`, opacity: on || cleared[r.id] ? 1 : 0.55 }}>
                            <Face src={`${base}/art/${r.who}.webp`} size={38} />
                            {cleared[r.id] ? <span style={{ position: 'absolute', right: -4, bottom: -4, minWidth: 18, height: 18, borderRadius: 999, background: C.mustard, color: '#fff', fontFamily: EN, fontSize: 11, fontWeight: 700, display: 'grid', placeItems: 'center', border: '2px solid #fff' }}>{cleared[r.id]}</span> : null}
                        </button>
                    );
                })}
            </div>
            <Play key={`${route.id}-${attempt}`} base={base} say={say} route={route} no={ix + 1}
                onClear={onClear}
                retry={() => setAttempt(a => a + 1)}
                back={back}
                next={nextRoute ? () => { setAttempt(0); setSel(nextRoute.id); } : undefined} />
        </div>
    );
}

// 4:3 の窓を、出発・目的地・いまの場所が入るように決める。
function camera(pts: number[][]) {
    const xs = pts.map(p => p[0]); const ys = pts.map(p => p[1]);
    const ax = Math.min(...xs) - 75; const x1 = Math.max(...xs) + 75; const ay = Math.min(...ys) - 80; const y1 = Math.max(...ys) + 75;
    const R = 4 / 3;
    const w = Math.min(MAP, Math.max(x1 - ax, (y1 - ay) * R, 330));
    const h = w / R;
    const x0 = Math.max(0, Math.min(MAP - w, (ax + x1) / 2 - w / 2)); const y0 = Math.max(0, Math.min(MAP - h, (ay + y1) / 2 - h / 2));
    return { box: `${x0} ${y0} ${w} ${h}`, k: w / 375 };
}

function Play({ base, say, route, no, onClear, retry, back, next }: { base: string; say: Props['say']; route: Route; no: number; onClear: Props['onClear']; retry: () => void; back: () => void; next?: () => void }) {
    const face = `${base}/art/${route.who}.webp`;
    const first = useMemo<State>(() => ({ at: route.start, face: FACE_IX[route.face] ?? 0, ride: false }), [route]);
    const startNode = G.nodes[route.start]; const goalNode = G.nodes[route.goal];
    const [st, setSt] = useState<State>(first);
    const [pos, setPos] = useState<Pos>({ x: startNode.x, y: startNode.y, rot: first.face * 90 });
    const [tram, setTram] = useState(false);
    const [busy, setBusy] = useState(false);
    const [miss, setMiss] = useState(0);
    const [used, setUsed] = useState<Cmd[]>([]);
    const [done, setDone] = useState(false);
    const [showJa, setShowJa] = useState(true);
    const [bubble, setBubble] = useState<Bubble>({ ...route.ask, me: false });
    const alive = useRef(true);

    useEffect(() => {
        alive.current = true;
        say(route.ask.v, route.ask.en);
        return () => { alive.current = false; };
    }, [route, say]);

    const walk = useCallback((pts: number[][], fast: boolean) => new Promise<void>(resolveWalk => {
        const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
        const total = seg.reduce((a, b) => a + b, 0);
        if (total < 1) { resolveWalk(); return; }
        const dur = Math.max(450, (total / (fast ? 300 : 125)) * 1000);
        const t0 = performance.now();
        const tick = (now: number) => {
            if (!alive.current) { resolveWalk(); return; }
            const t = Math.min(1, (now - t0) / dur);
            let d = t * total; let i = 0;
            while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
            const r = seg[i] ? Math.min(1, d / seg[i]) : 1;
            const dx = pts[i + 1][0] - pts[i][0]; const dy = pts[i + 1][1] - pts[i][1];
            setPos({ x: pts[i][0] + dx * r, y: pts[i][1] + dy * r, rot: (Math.atan2(dx, -dy) * 180) / Math.PI });
            if (t < 1) requestAnimationFrame(tick); else resolveWalk();
        };
        requestAnimationFrame(tick);
    }), []);

    const act = async (cmd: Cmd) => {
        if (busy || done) return;
        setBusy(true);
        const line = LINE[CMD_V[cmd]];
        setBubble({ ...line, me: true });
        await say(line.v, line.en);
        if (!alive.current) return;
        const mv = resolve(G, st, cmd);
        if (!mv) {
            const kind = cmd === 'stay' ? 'd_last' : miss % 2 === 0 ? 'd_noroad' : 'd_hmm';
            const react = LINE[`${kind}_${route.who}`] ?? LINE.d_noroad_p1;
            setMiss(miss + 1);
            setBubble({ ...react, me: false });
            await say(react.v, react.en);
            if (alive.current) setBusy(false);
            return;
        }
        const list = [...used, cmd];
        setUsed(list);
        if (mv.pts.length > 1) {
            if (mv.state.ride) setTram(true);
            await walk(mv.pts, mv.state.ride);
            if (!alive.current) return;
        } else await wait(200);
        if (!alive.current) return;
        const N = G.nodes[mv.state.at];
        setSt(mv.state); setTram(mv.state.ride);
        setPos({ x: N.x, y: N.y, rot: mv.state.face * 90 });
        if (mv.state.at === route.goal && !mv.state.ride) {
            setDone(true);
            onClear(route.id, starsFor(list.length, miss, route.best));
            setBubble({ ...route.thanks, me: false });
            await say(route.thanks.v, route.thanks.en);
        }
        if (alive.current) setBusy(false);
    };

    const cam = camera([[startNode.x, startNode.y], [goalNode.x, goalNode.y], [pos.x, pos.y]]);
    const k = cam.k;
    const cmds = buttons(G, st);
    const stars = starsFor(used.length, miss, route.best);
    const clip = `drive-face-${route.id}`;

    return (
        <div style={{ fontFamily: FONT, color: C.ink }}>
            <div style={{ paddingTop: 16 }}>
                <button onClick={back} className="y-tap" style={{ ...plain, color: C.sub, fontWeight: 800, fontSize: 13.5, padding: '6px 0' }}>← 地図にもどる</button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
                    <div>
                        <div style={label}>ROUTE {no} / BEST {route.best}</div>
                        <h2 style={{ margin: '2px 0 0', fontSize: 20, fontWeight: 900 }}>{route.title}</h2>
                    </div>
                    <button onClick={() => setShowJa(v => !v)} className="y-tap" style={{ border: `1px solid ${C.line}`, background: showJa ? C.mustardSoft : C.card, borderRadius: 999, padding: '6px 12px', fontFamily: FONT, fontSize: 12, fontWeight: 800, color: C.ink, cursor: 'pointer', whiteSpace: 'nowrap' }}>{showJa ? '日本語 あり' : '英語だけ'}</button>
                </div>
            </div>

            <div style={{ margin: '12px -16px 0', borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, aspectRatio: '4 / 3', overflow: 'hidden' }}>
                <svg viewBox={cam.box} style={{ width: '100%', height: '100%', display: 'block', background: '#EFE6CC' }} preserveAspectRatio="xMidYMid slice">
                    <image href={`${base}/art/map.webp`} x={0} y={0} width={MAP} height={MAP} preserveAspectRatio="none" />
                    {DATA.edges.filter(e => !e.tramOnly).map(e => {
                        const A = G.nodes[e.a]; const B = G.nodes[e.b];
                        return <line key={`${e.a}-${e.b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#fff" strokeOpacity={0.75} strokeWidth={2.2 * k} strokeLinecap="round" strokeDasharray={`${0.1 * k} ${5.5 * k}`} />;
                    })}
                    {DATA.nodes.map(n => (n.kind === 'stop'
                        ? <circle key={n.id} cx={n.x} cy={n.y} r={4.2 * k} fill="#fff" stroke={C.moss} strokeWidth={2.2 * k} />
                        : <circle key={n.id} cx={n.x} cy={n.y} r={2.6 * k} fill="#fff" stroke="rgba(43,42,37,.45)" strokeWidth={0.9 * k} />))}
                    {DATA.nodes.filter(n => n.name).map(n => {
                        const t = n.name ?? ''; const stop = n.kind === 'stop';
                        const fs = (stop ? 9 : 10.5) * k; const w = t.length * fs + 10 * k; const h = fs + 6 * k;
                        const y = n.y + (stop ? -15 : 19) * k;
                        return (
                            <g key={n.id} opacity={n.id === route.goal ? 1 : 0.92}>
                                <rect x={n.x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={stop ? 'rgba(85,115,63,.92)' : 'rgba(255,253,246,.94)'} stroke={n.id === route.goal ? C.brick : stop ? 'none' : C.line} strokeWidth={(n.id === route.goal ? 1.8 : 1) * k} />
                                <text x={n.x} y={y + fs * 0.36} fontSize={fs} textAnchor="middle" fontWeight={800} fontFamily={FONT} fill={stop ? '#fff' : C.ink}>{t}</text>
                            </g>
                        );
                    })}
                    {!done && (
                        <g>
                            <circle cx={goalNode.x} cy={goalNode.y} r={15 * k} fill="rgba(255,253,246,.45)" stroke="#fff" strokeWidth={6 * k} />
                            <circle cx={goalNode.x} cy={goalNode.y} r={15 * k} fill="none" stroke={C.brick} strokeWidth={3 * k} strokeDasharray={`${5 * k} ${4 * k}`}>
                                <animateTransform attributeName="transform" type="rotate" from={`0 ${goalNode.x} ${goalNode.y}`} to={`360 ${goalNode.x} ${goalNode.y}`} dur="9s" repeatCount="indefinite" />
                            </circle>
                        </g>
                    )}
                    <g transform={`translate(${pos.x} ${pos.y}) scale(${k * 1.2})`}>
                        {tram && <rect x={-19} y={-4} width={38} height={22} rx={6} fill={C.moss} stroke="#fff" strokeWidth={1.8} />}
                        {tram && <rect x={-15} y={12} width={30} height={3} rx={1.5} fill={C.paper} />}
                        {!tram && <ellipse cx={0} cy={13} rx={8.5} ry={2.6} fill="rgba(43,42,37,.28)" />}
                        <g transform={`rotate(${pos.rot})`}>
                            <path d="M0 -27 L9.5 -12 L-9.5 -12 Z" fill={C.brick} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
                        </g>
                        <clipPath id={clip}><circle cx={0} cy={0} r={10.8} /></clipPath>
                        <circle cx={0} cy={0} r={12.6} fill="#fff" stroke={C.brick} strokeWidth={2.4} />
                        <image href={face} x={-10.8} y={-10.8} width={21.6} height={21.6} clipPath={`url(#${clip})`} preserveAspectRatio="xMidYMid slice" />
                    </g>
                </svg>
            </div>

            <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: C.sub }}>
                <span>{st.ride ? '路面電車に乗っています' : `旅の人は ${FACE_JA[st.face]} を向いています`}</span>
                <span>命令 <span style={{ fontFamily: EN, fontSize: 15, color: C.ink }}>{used.length}</span>　まちがい <span style={{ fontFamily: EN, fontSize: 15, color: miss ? C.brick : C.ink }}>{miss}</span></span>
            </div>

            <button key={bubble.v} onClick={() => { if (!busy) say(bubble.v, bubble.en); }} className="y-tap y-in" style={{ ...plain, marginTop: 10, width: '100%', display: 'flex', flexDirection: bubble.me ? 'row-reverse' : 'row', gap: 10, alignItems: 'flex-start' }}>
                {bubble.me
                    ? <span style={{ flex: '0 0 auto', width: 46, height: 46, borderRadius: '50%', background: C.moss, color: '#fff', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${C.card}` }}>わたし</span>
                    : <Face src={face} size={46} />}
                <span style={{ flex: 1, background: bubble.me ? C.mossSoft : C.card, border: `1px solid ${bubble.me ? '#C9D8B4' : C.line}`, borderRadius: bubble.me ? '18px 4px 18px 18px' : '4px 18px 18px 18px', padding: '10px 14px' }}>
                    <span style={{ display: 'block', fontFamily: EN, fontSize: 17, fontWeight: 700, color: C.ink, lineHeight: 1.45 }}>{bubble.en}</span>
                    {showJa && <span style={{ display: 'block', marginTop: 3, fontSize: 12.5, color: C.sub, lineHeight: 1.6 }}>{bubble.ja}</span>}
                </span>
            </button>

            {!done && (
                <div style={{ marginTop: 12, opacity: busy ? 0.55 : 1, transition: 'opacity .2s' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                        {cmds.map(c => {
                            const l = LINE[CMD_V[c]];
                            const special = c === 'bridge' || c === 'arcade' || c === 'tram' || c === 'stay' || c === 'off';
                            return (
                                <button key={c} onClick={() => act(c)} disabled={busy} className="y-tap" style={{ border: `2px solid ${special ? C.teal : C.line}`, background: special ? C.tealSoft : C.card, borderRadius: 999, padding: '10px 8px 9px', textAlign: 'center', cursor: busy ? 'default' : 'pointer', fontFamily: FONT, color: C.ink, boxShadow: '0 4px 0 rgba(43,42,37,.16)' }}>
                                    <span style={{ display: 'block', fontFamily: EN, fontSize: 16.5, fontWeight: 700, lineHeight: 1.3 }}>{l.en}</span>
                                    {showJa && <span style={{ display: 'block', marginTop: 1, fontSize: 11, color: C.sub, lineHeight: 1.4 }}>{l.ja}</span>}
                                </button>
                            );
                        })}
                    </div>
                    <div style={{ marginTop: 14, textAlign: 'center' }}>
                        <button onClick={retry} style={{ ...btn(C.card, C.sub), border: `1px solid ${C.line}`, padding: '9px 20px', fontSize: 13.5 }}>やり直す</button>
                    </div>
                </div>
            )}

            {done && (
                <div className="y-in" style={{ ...panel, marginTop: 14, background: C.mossSoft, borderColor: C.moss }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: 17, fontWeight: 900, color: C.moss }}>着きました</div>
                        <Stars n={stars} size={22} />
                    </div>
                    <div style={{ marginTop: 4, fontSize: 12.5, color: C.sub, lineHeight: 1.7 }}>
                        命令は {used.length} 回、まちがいは {miss} 回でした。いちばん少ない行き方は {route.best} 回です。
                    </div>
                    <div style={{ marginTop: 10, fontSize: 12.5, fontWeight: 800, color: C.sub }}>使った英語</div>
                    {used.map((c, i) => {
                        const l = LINE[CMD_V[c]];
                        return (
                            <button key={`${i}-${c}`} onClick={() => { if (!busy) say(l.v, l.en); }} className="y-tap" style={{ ...plain, marginTop: 7, width: '100%', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                                <span style={{ flex: '0 0 auto', width: 22, fontFamily: EN, fontWeight: 700, color: C.moss, fontSize: 15 }}>{i + 1}</span>
                                <span>
                                    <span style={{ display: 'block', fontFamily: EN, fontSize: 16, fontWeight: 700, color: C.ink, lineHeight: 1.4 }}>{l.en}</span>
                                    <span style={{ display: 'block', fontSize: 12, color: C.sub, lineHeight: 1.5 }}>{l.ja}</span>
                                </span>
                            </button>
                        );
                    })}
                    <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                        <button onClick={retry} style={{ ...btn(C.card, C.ink), flex: 1, border: `1px solid ${C.line}`, padding: '12px 8px' }}>もう一度</button>
                        <button onClick={next ?? back} style={{ ...btn(C.teal), flex: 1, padding: '12px 8px' }}>{next ? '次の道へ' : '道をえらぶ'}</button>
                    </div>
                </div>
            )}
        </div>
    );
}
