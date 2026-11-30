'use client';

/**
 * カード対戦(単語パック)のホーム = 上から見た2Dの街。建物が、そのまま行き先になる。
 * 本人(2026-11-30)「ホーム画面がまだしょぼい。なにをすればいいのかよくわからない。導線がとにかく命。2Dの昔のRPGみたいな町とか作ってほしい」
 *   - 街の絵は、ここでドット絵として描く(1マス16ドット、20×13マス)。よその絵は使わない。1度だけ描いて、あとは止まった絵(端末を熱くしない)
 *   - 次に行く建物が光って、矢印が出る。建物を押すと、運び屋が道を歩いて入る。矢印キー・WASD でも歩ける
 *   - 急ぐ人のために、街の下に「次にやること」の大きいボタンを置く(歩かずに入る)
 * iwasaki とトニオラボで同じファイルを置く。
 */

import { useEffect, useMemo, useRef, useState } from 'react';

type Lang = 'ja' | 'en';
export type TownSpot = { key: string; label: [string, string]; note?: string; badge?: string; on: () => void };

const COLS = 20, ROWS = 13, T = 16;
// 街の地図。T=木 g=草 p=道 w=池 #=建物(通れない)
const MAP = [
    'TTTTTTTTTTTTTTTTTTTT',
    'Tgggggg######ggggggT',
    'Tg###gg######gg###gT',
    'Tg###gg######gg###gT',
    'Tg###gg######gg###gT',
    'TggpgggggppgggggpggT',
    'TppppppppppppppppppT',
    'TggggggggppggggggggT',
    'Tg###gwwgppgwwg###gT',
    'Tg###gwwgppgwwg###gT',
    'TggpgggggppgggggpggT',
    'TppppppppppppppppppT',
    'TTTTTTTTTTTTTTTTTTTT',
];
/** 行き先ごとの、運び屋が立つマスと、建物の範囲(押せる所) */
const PLACE: Record<string, { at: [number, number]; box: [number, number, number, number]; tag: [number, number] }> = {
    duel: { at: [9, 5], box: [7, 1, 6, 4], tag: [10, 1.5] },
    zukan: { at: [3, 5], box: [2, 2, 3, 3], tag: [3.5, 1.55] },
    daily: { at: [16, 5], box: [15, 2, 3, 3], tag: [16.5, 1.55] },
    practice: { at: [3, 10], box: [2, 8, 3, 2], tag: [3.5, 7.5] },
    record: { at: [16, 10], box: [15, 8, 3, 2], tag: [16.5, 7.5] },
    guide: { at: [12, 11], box: [11, 9, 3, 2], tag: [12.5, 9.2] },
};
const START: [number, number] = [9, 6];
const walk = (x: number, y: number) => y >= 0 && y < ROWS && x >= 0 && x < COLS && MAP[y][x] === 'p';

/** 最短の道(幅優先) */
function route(from: [number, number], to: [number, number]): [number, number][] {
    const key = (x: number, y: number) => y * COLS + x;
    const prev = new Map<number, number>([[key(from[0], from[1]), -1]]);
    const q: [number, number][] = [from];
    while (q.length) {
        const [x, y] = q.shift()!;
        if (x === to[0] && y === to[1]) break;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + dx, ny = y + dy; if (walk(nx, ny) && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), key(x, y)); q.push([nx, ny]); } }
    }
    const out: [number, number][] = [];
    let k = key(to[0], to[1]);
    if (!prev.has(k)) return [];
    while (k !== -1 && k !== key(from[0], from[1])) { out.unshift([k % COLS, Math.floor(k / COLS)]); k = prev.get(k)!; }
    return out;
}

// ── ドット絵 ──
function rng(seed: number) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const OUT = '#2A1F14';
type C2 = CanvasRenderingContext2D;
const R = (c: C2, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function tree(c: C2, x: number, y: number) {
    const X = x * T, Y = y * T;
    R(c, '#5C3B1E', X + 6, Y + 10, 4, 6); R(c, '#3F2912', X + 6, Y + 10, 1, 6);
    R(c, '#1F5A32', X + 2, Y + 3, 12, 9); R(c, '#1F5A32', X + 4, Y + 1, 8, 12);
    R(c, '#2F7D45', X + 3, Y + 3, 10, 7); R(c, '#2F7D45', X + 5, Y + 2, 6, 9);
    R(c, '#4FA35E', X + 4, Y + 3, 5, 3); R(c, '#4FA35E', X + 6, Y + 2, 3, 2); R(c, '#7CC97F', X + 5, Y + 3, 2, 1);
}
function icon(c: C2, x: number, y: number, rows: string[], col: string) {
    R(c, OUT, x - 1, y - 1, 11, 11); R(c, '#F6EEDB', x, y, 9, 9);
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') R(c, ch === 'o' ? '#D9B24A' : col, x + 1 + i, y + 1 + j, 1, 1); }));
}
const ICON: Record<string, string[]> = {
    duel: ['x.....x', '.x...x.', '..x.x..', '...x...', '..x.x..', '.o...o.', 'o.....o'],
    zukan: ['xxxxxxx', 'x.....x', 'x.ooo.x', 'x.....x', 'x.ooo.x', 'x.....x', 'xxxxxxx'],
    daily: ['...o...', '..ooo..', 'ooooooo', '.ooooo.', '.oo.oo.', 'oo...oo', '.......'],
    record: ['.xxxxx.', 'x.....x', '.xxxxx.', '.x...x.', '.x...x.', '.xxxxx.', 'x.....x'],
    guide: ['.xxxxx.', 'x.....x', '....xx.', '...x...', '...x...', '.......', '...x...'],
    practice: ['..xxx..', '.x...x.', 'x..o..x', 'x.ooo.x', 'x..o..x', '.x...x.', '..xxx..'],
};
/** 家。roof = [影, 地, 光]、wall = [地, 目地] */
function house(c: C2, x: number, y: number, w: number, h: number, roof: string[], wall: string[], kind: string, wideDoor = false) {
    const X = x * T, Y = y * T, W = w * T, H = h * T, rh = Math.round(H * 0.56);
    R(c, 'rgba(0,0,0,0.22)', X + 2, Y + H - 2, W + 2, 5);                       // 地面の影
    R(c, OUT, X - 3, Y - 1, W + 6, rh + 2);
    R(c, roof[1], X - 2, Y, W + 4, rh);
    for (let r = 3; r < rh; r += 5) { R(c, roof[0], X - 2, Y + r, W + 4, 1); for (let k = ((r / 5) % 2) * 4; k < W + 4; k += 8) R(c, roof[0], X - 2 + k, Y + r - 3, 1, 3); }
    R(c, roof[2], X - 2, Y, W + 4, 2);
    R(c, OUT, X - 1, Y + rh, W + 2, H - rh + 1);
    R(c, wall[0], X, Y + rh, W, H - rh);
    for (let r = rh + 4; r < H; r += 5) R(c, wall[1], X, Y + r, W, 1);
    R(c, 'rgba(0,0,0,0.25)', X, Y + rh, W, 2);                                  // のきの影
    const dw = wideDoor ? 20 : 10, dh = Math.min(15, H - rh - 2), dx = X + Math.round((W - dw) / 2), dy = Y + H - dh;
    R(c, OUT, dx - 1, dy - 1, dw + 2, dh + 1); R(c, '#7A4A22', dx, dy, dw, dh); R(c, '#9A6332', dx + 1, dy + 1, dw - 2, 2);
    if (wideDoor) R(c, OUT, dx + dw / 2 - 0.5, dy, 1, dh);
    R(c, '#F6C85F', dx + dw - 3, dy + Math.round(dh / 2), 1, 2);
    const wy = Y + rh + 4, ws = Math.min(8, H - rh - 8);
    for (const wx of [X + 4, X + W - 12]) { if (wx + 8 < dx - 1 || wx > dx + dw + 1) { R(c, OUT, wx - 1, wy - 1, 10, ws + 2); R(c, '#8FD3F4', wx, wy, 8, ws); R(c, '#D6F1FF', wx, wy, 3, 2); R(c, OUT, wx + 3.5, wy, 1, ws); } }
    icon(c, X + Math.round(W / 2) - 4, Y + rh - 11, ICON[kind], '#3A2A1A');
}

function drawTown(): string {
    const cv = document.createElement('canvas'); cv.width = COLS * T; cv.height = ROWS * T;
    const c = cv.getContext('2d')!; const rnd = rng(990);
    // 草
    R(c, '#62AB5C', 0, 0, cv.width, cv.height);
    for (let i = 0; i < 900; i++) { const x = Math.floor(rnd() * cv.width), y = Math.floor(rnd() * cv.height); R(c, rnd() < 0.5 ? '#74BE6B' : '#519A4E', x, y, rnd() < 0.3 ? 2 : 1, 1); }
    // 道
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (MAP[y][x] === 'p') {
        R(c, '#E6CF95', x * T, y * T, T, T);
        for (let k = 0; k < 5; k++) R(c, rnd() < 0.5 ? '#D6BC7C' : '#F1DFAE', x * T + Math.floor(rnd() * 15), y * T + Math.floor(rnd() * 15), 2, 1);
        if (!walk(x, y - 1)) R(c, '#C4A768', x * T, y * T, T, 1);
        if (!walk(x, y + 1)) R(c, '#B99B5B', x * T, y * T + 15, T, 1);
        if (!walk(x - 1, y)) R(c, '#C4A768', x * T, y * T, 1, T);
        if (!walk(x + 1, y)) R(c, '#B99B5B', x * T + 15, y * T, 1, T);
    }
    // 池
    for (const [px, py] of [[6, 8], [12, 8]]) {
        const X = px * T, Y = py * T;
        R(c, '#2F6FA3', X - 1, Y - 1, 34, 34); R(c, '#4FA3D9', X, Y, 32, 32);
        for (let k = 0; k < 7; k++) R(c, '#8CCBEE', X + 3 + Math.floor(rnd() * 22), Y + 3 + Math.floor(rnd() * 26), 5, 1);
        R(c, '#3F8A4A', X + 22, Y + 20, 5, 3); R(c, '#F4A6C0', X + 24, Y + 19, 2, 2);          // 蓮
    }
    // 花
    for (let i = 0; i < 46; i++) { const x = 1 + Math.floor(rnd() * 18), y = 1 + Math.floor(rnd() * 11); if (MAP[y][x] !== 'g') continue; const fx = x * T + 3 + Math.floor(rnd() * 9), fy = y * T + 3 + Math.floor(rnd() * 9); R(c, ['#F87171', '#FDE047', '#FFFFFF', '#F0ABFC'][i % 4], fx, fy, 2, 2); R(c, '#3F8A4A', fx, fy + 2, 1, 2); }
    // 木(ふち)
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (MAP[y][x] === 'T') tree(c, x, y);
    for (const [x, y] of [[6, 1], [13, 1], [5, 3], [14, 3], [5, 7], [14, 7], [1, 7], [18, 7]]) tree(c, x, y);
    // 建物
    house(c, 7, 1, 6, 4, ['#7A1F2B', '#A62B3A', '#D2485A'], ['#EADBB8', '#CDBB93'], 'duel', true);            // 依頼所(赤い屋根、いちばん大きい)
    for (const bx of [7 * T + 6, 13 * T - 14]) { R(c, OUT, bx - 1, 1 * T + 30, 8, 22); R(c, '#D9B24A', bx, 1 * T + 31, 6, 20); R(c, '#A62B3A', bx + 1, 1 * T + 33, 4, 14); R(c, '#FFF6C8', bx + 2, 1 * T + 38, 2, 4); }   // 旗
    house(c, 2, 2, 3, 3, ['#274B7A', '#3566A8', '#5C8FD6'], ['#F1ECE0', '#D8D0BC'], 'zukan');                 // 図鑑(青い屋根)
    house(c, 15, 2, 3, 3, ['#8A5A12', '#C4862A', '#E9B45A'], ['#EADBB8', '#CDBB93'], 'daily');                // 印刷室(黄色い屋根)
    R(c, OUT, 17 * T + 3, 2 * T - 9, 7, 11); R(c, '#8B7355', 17 * T + 4, 2 * T - 8, 5, 10); R(c, 'rgba(255,255,255,0.7)', 17 * T + 5, 2 * T - 14, 3, 3); R(c, 'rgba(255,255,255,0.5)', 17 * T + 8, 2 * T - 19, 3, 3);   // 煙突
    house(c, 15, 8, 3, 2, ['#3E2A5E', '#5B3F8A', '#8B6CC0'], ['#F1ECE0', '#D8D0BC'], 'record');               // 記録(紫の屋根)
    // 練習場(柵で囲んだ土の庭と、的)
    { const X = 2 * T, Y = 8 * T; R(c, '#C9A46A', X, Y, 48, 32); for (let k = 0; k < 20; k++) R(c, '#B58E55', X + Math.floor(rnd() * 46), Y + Math.floor(rnd() * 30), 2, 1);
      for (let k = 0; k <= 48; k += 6) { R(c, OUT, X + k - 1, Y - 3, 3, 7); R(c, '#F1E3C0', X + k, Y - 2, 1, 5); if (k < 18 || k > 30) { R(c, OUT, X + k - 1, Y + 28, 3, 7); R(c, '#F1E3C0', X + k, Y + 29, 1, 5); } }
      R(c, '#F1E3C0', X, Y, 48, 1); R(c, '#F1E3C0', X, Y + 31, 18, 1); R(c, '#F1E3C0', X + 31, Y + 31, 17, 1);
      R(c, OUT, X + 20, Y + 5, 9, 9); R(c, '#FFFFFF', X + 21, Y + 6, 7, 7); R(c, '#D7263D', X + 22, Y + 7, 5, 5); R(c, '#FFFFFF', X + 23, Y + 8, 3, 3); R(c, '#D7263D', X + 24, Y + 9, 1, 1); R(c, '#5C3B1E', X + 24, Y + 14, 1, 8);
      icon(c, X + 36, Y + 4, ICON.practice, '#3A2A1A'); }
    // 立て札(ルール)
    { const X = 12 * T, Y = 10 * T; R(c, '#5C3B1E', X + 3, Y + 6, 2, 10); R(c, '#5C3B1E', X + 11, Y + 6, 2, 10); R(c, OUT, X - 1, Y - 6, 18, 14); R(c, '#C99A5B', X, Y - 5, 16, 12); R(c, '#E3BC80', X, Y - 5, 16, 2); icon(c, X + 3, Y - 4, ICON.guide, '#3A2A1A'); }
    return cv.toDataURL('image/png');
}
/** 運び屋(16×16)。絵柄のない人なので、白い上着に赤いマフラーだけ */
function drawHero(): string {
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; const c = cv.getContext('2d')!;
    const P: Record<string, string> = { h: '#3A2A1A', s: '#F2C9A0', e: '#2A1F14', r: '#D7263D', c: '#F4F1E8', d: '#CFC9B8', b: '#8B5A2B', p: '#4A5568', k: '#2A1F14' };
    ['....hhhhhhhh....', '...hhhhhhhhhh...', '...hhsssssshh...', '...hsessssesh...', '...ssssssssss...', '..rrrrrrrrrrrr..', '...ccccccccc.rr.', '..cccccccccccr..', '..sccccbbcccs...', '...dcccbbccd....', '...pppppppppp...', '...ppp....ppp...', '...kkk....kkk...']
        .forEach((row, y) => [...row].forEach((ch, x) => { if (P[ch]) R(c, P[ch], x, y + 2, 1, 1); }));
    return cv.toDataURL('image/png');
}

const TOWN_CSS = `
@keyframes dt-arrow { 0%,100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -7px); } }
@keyframes dt-ring { 0% { opacity: .9; transform: scale(.94); } 100% { opacity: 0; transform: scale(1.12); } }
@keyframes dt-hop { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14%); } }
@keyframes dt-in { 0% { opacity: 0; transform: translateY(10px); } 100% { opacity: 1; transform: none; } }
.dt-tag { transition: transform .12s ease; }
.dt-hit:hover .dt-tag { transform: translate(-50%, -3px) scale(1.06); }
`;

export function Town({ spots, next, lang, top, under }: { spots: TownSpot[]; next: string; lang: Lang; top?: React.ReactNode; under?: React.ReactNode }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const [map, setMap] = useState('');
    const [hero, setHero] = useState('');
    const [pos, setPos] = useState<[number, number]>(START);
    const [moving, setMoving] = useState(false);
    const [face, setFace] = useState(1);
    const timers = useRef<number[]>([]);
    const posRef = useRef(pos); posRef.current = pos;
    const busy = useRef(false);
    useEffect(() => { setMap(drawTown()); setHero(drawHero()); return () => timers.current.forEach(t => window.clearTimeout(t)); }, []);
    const byKey = useMemo(() => Object.fromEntries(spots.map(s => [s.key, s])), [spots]);
    const STEP = 85;   // 1マス進む時間(ms)
    const go = (key: string) => {
        const s = byKey[key], pl = PLACE[key];
        if (!s || !pl) return;
        if (busy.current) { timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; busy.current = false; s.on(); return; }   // 歩いている途中でもう1回押したら、すぐ入る
        const path = route(posRef.current, pl.at);
        if (!path.length) { s.on(); return; }
        busy.current = true; setMoving(true);
        path.forEach((p, i) => timers.current.push(window.setTimeout(() => { if (p[0] !== posRef.current[0]) setFace(p[0] > posRef.current[0] ? 1 : -1); setPos(p); }, i * STEP)));
        timers.current.push(window.setTimeout(() => { busy.current = false; setMoving(false); s.on(); }, path.length * STEP + 160));
    };
    // 矢印キー・WASD で歩く。行き先のマスに乗ったら入る
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const d = ({ ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] } as Record<string, [number, number]>)[e.key];
            if (!d || busy.current) return;
            const [x, y] = posRef.current, nx = x + d[0], ny = y + d[1];
            // 立て札(ルール)は道の上にあるので、その前で上を押したら読む
            if (x === PLACE.guide.at[0] && y === PLACE.guide.at[1] && d[1] === -1 && byKey.guide) { e.preventDefault(); byKey.guide.on(); return; }
            if (!walk(nx, ny)) return;
            e.preventDefault();
            if (d[0]) setFace(d[0]);
            setPos([nx, ny]);
            const hit = Object.entries(PLACE).find(([k, p]) => k !== 'guide' && p.at[0] === nx && p.at[1] === ny);   // 戸口のマスに乗ったら入る
            if (hit && byKey[hit[0]]) { busy.current = true; timers.current.push(window.setTimeout(() => { busy.current = false; byKey[hit[0]].on(); }, 220)); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [byKey]);
    const pct = (v: number, n: number) => `${(v / n) * 100}%`;
    return (
        <div data-act="town" style={{ width: '100%', maxWidth: 'min(860px, max(320px, calc((100dvh - 330px) * 1.538)))', margin: '0 auto' }}>
            <style>{TOWN_CSS}</style>
            {top}
            <div style={{ position: 'relative', width: '100%', aspectRatio: `${COLS * T} / ${ROWS * T}`, borderRadius: 14, overflow: 'hidden', border: '3px solid #D4AF37', boxShadow: '0 16px 40px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,246,200,0.3)', background: '#62AB5C' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {map && <img src={map} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />}
                {/* 押せる建物と、名札 */}
                {spots.filter(s => PLACE[s.key]).map(s => {
                    const pl = PLACE[s.key], isNext = s.key === next;
                    return (
                        <button key={s.key} data-town={s.key} className="dt-hit" onClick={() => go(s.key)} style={{ position: 'absolute', left: pct(pl.box[0] - 0.4, COLS), top: pct(pl.box[1] - 0.9, ROWS), width: pct(pl.box[2] + 0.8, COLS), height: pct(pl.box[3] + 1.9, ROWS), border: 'none', background: 'transparent', padding: 0, cursor: 'pointer' }}>
                            {isNext && <span style={{ position: 'absolute', inset: '14% 4% 20%', borderRadius: 12, border: '3px solid #FFF6C8', boxShadow: '0 0 18px 4px rgba(246,200,95,0.9)', animation: 'dt-ring 1.3s ease-out infinite', pointerEvents: 'none' }} />}
                        </button>
                    );
                })}
                {spots.filter(s => PLACE[s.key]).map(s => {
                    const pl = PLACE[s.key], isNext = s.key === next;
                    return (
                        <div key={s.key} style={{ position: 'absolute', left: pct(pl.tag[0], COLS), top: pct(pl.tag[1], ROWS), pointerEvents: 'none', zIndex: 3 }}>
                            {isNext && <div style={{ position: 'absolute', left: 0, bottom: '100%', marginBottom: 2, transform: 'translate(-50%, 0)', animation: 'dt-arrow .9s ease-in-out infinite', whiteSpace: 'nowrap', fontSize: 'clamp(9px, 1.7vw, 13px)', fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '1px 9px' }}>{J('つぎはここ ▼', 'GO HERE ▼')}</div>}
                            <div className="dt-tag" style={{ transform: 'translate(-50%, 0)', whiteSpace: 'nowrap', fontSize: 'clamp(9px, 1.9vw, 14px)', fontWeight: 900, letterSpacing: 1, color: '#FFF6C8', background: 'rgba(20,14,4,0.86)', border: `1.5px solid ${isNext ? '#FFF6C8' : '#D4AF37'}`, borderRadius: 7, padding: '1px 8px', boxShadow: '0 3px 8px rgba(0,0,0,0.5)' }}>
                                {s.label[lang === 'ja' ? 0 : 1]}{s.badge && <span style={{ marginLeft: 5, fontSize: '0.78em', color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '0 5px' }}>{s.badge}</span>}
                            </div>
                        </div>
                    );
                })}
                {/* 運び屋 */}
                {hero && (
                    <div data-town-hero style={{ position: 'absolute', left: 0, top: 0, width: pct(1, COLS), height: pct(1, ROWS), transform: `translate(${pos[0] * 100}%, ${pos[1] * 100 - 18}%)`, transition: `transform ${STEP}ms linear`, zIndex: 2, pointerEvents: 'none' }}>
                        <div style={{ position: 'absolute', left: '12%', right: '12%', bottom: '-6%', height: '22%', borderRadius: '50%', background: 'rgba(0,0,0,0.3)' }} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <div style={{ position: 'absolute', inset: 0, animation: moving ? 'dt-hop .17s linear infinite' : undefined }}><img src={hero} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated', transform: `scaleX(${face})` }} /></div>
                    </div>
                )}
            </div>
            {under}
        </div>
    );
}
