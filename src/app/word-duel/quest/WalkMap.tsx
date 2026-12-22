'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { renderMap, grassFeet, personSprite, type Pal, type Look } from './MapArt';

/**
 * 野原を歩く。本人(2026-12-07)「最初からいるんじゃなくて、精密な詳細なマップを歩いていると飛び出してくるんでしょ？そこがおもしろいんでしょ？目的地とかちゃんと作ってよ」。
 * 土地ごとに決まった1枚の地図(種から作るので毎回同じ形)。草むらを1歩ずつ歩くと、ときどき野生が飛び出す。
 * 目的地: ジム(上の奥)・住人の家(手紙)・次の土地への出口・鳴き声のする草むら・伝説の祠。
 * 歩き方: 行きたいマスを押す(道を自分で探して歩く)か、下の十字キー。パソコンは矢印キーでも歩ける。
 */

type Tile = ',' | '.' | 'g' | 'T' | 'w' | 'B' | 'f';
type P = { x: number; y: number };
/** 草むらに姿が見える野生。dark = まだ封じていない(影で出す) */
export type Wild = { k: string; img: string; dark: boolean };
type Roam = { id: number; k: string; img: string; dark: boolean; x: number; y: number; face: number };
/** 地図に立つ人。ぶつかると on(台詞や対戦)。alert = まだ話していない */
export type Npc = { id: string; at: 'rival' | 'dan' | 'elder' | 'boss'; look: Look | 'kol' | 'isa'; label: string; alert?: boolean; red?: boolean; on: () => void };
export type Dest = { at: 'gym' | 'house' | 'exit' | 'cry' | 'legend' | 'town'; label: string; sub?: string; img?: string; lit?: boolean; locked?: boolean; on: () => void };

const W = 18, H = 26;
const TS = 32;   // 1マスの大きさ(16ドットの絵を2倍で出す)

const PAL: Record<number, Pal> = {
    500: { ground: '#86B860', dot: '#9CC872', path: '#D9C08A', pathEdge: '#BFA36B', grass: '#3E8E3A', grassDark: '#2A6A2A', tip: '#7FD35A', tree: 'tree', leaf: '#2F7A34', leafDark: '#1D5223', water: '#4BA3C9', water2: '#7CC6E2', flower: '#F2D14B' },
    600: { ground: '#8FB0A2', dot: '#A4C2B4', path: '#B98E5E', pathEdge: '#8E6A42', grass: '#4E7F68', grassDark: '#355C4A', tip: '#9ED0B4', tree: 'rock', leaf: '#6E767E', leafDark: '#4A5158', water: '#2F6E96', water2: '#5C9CC4', flower: '#F4F1E8' },
    700: { ground: '#D6BC80', dot: '#E2CC96', path: '#EEDDB0', pathEdge: '#CBB27A', grass: '#A8862F', grassDark: '#7E6420', tip: '#E2C463', tree: 'crag', leaf: '#9C7442', leafDark: '#6E4F2A', water: '#3D9AAE', water2: '#74C4D2', flower: '#E66A4A' },
    800: { ground: '#EAF1F8', dot: '#FFFFFF', path: '#B4C4D6', pathEdge: '#8FA3B8', grass: '#5E8A9E', grassDark: '#3F6577', tip: '#FFFFFF', tree: 'pine', leaf: '#2E5E52', leafDark: '#1C4038', water: '#7DB4D2', water2: '#C4E4F3', flower: '#8CC8F0' },
    900: { ground: '#CDBA88', dot: '#DCCB9E', path: '#E9DFC4', pathEdge: '#C7B48A', grass: '#86993F', grassDark: '#5F6E2A', tip: '#E8D27A', tree: 'pillar', leaf: '#C7A964', leafDark: '#8E7438', water: '#4B7EA2', water2: '#7FAED0', flower: '#F6C85F' },
};

/** 絵を data URL に(相棒の足もとにかぶせる草) */
export function toUrl(img: ImageData): string {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    c.getContext('2d')?.putImageData(img, 0, 0);
    return c.toDataURL();
}

function mulberry(a: number) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** 土地ごとの地図。同じ土地はいつも同じ形 */
export function buildMap(land: number) {
    const r = mulberry(land * 7919 + 17);
    const g: Tile[][] = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 'T' : ',') as Tile));
    const start: P = { x: 9, y: H - 3 };
    const gym: P = { x: 9, y: 4 };
    const houseLeft = r() < .5;
    const house: P = { x: houseLeft ? 3 : W - 4, y: 12 + Math.floor(r() * 4) };
    const exit: P = { x: houseLeft ? W - 2 : 1, y: 6 + Math.floor(r() * 3) };
    const legend: P = { x: houseLeft ? W - 3 : 2, y: H - 4 };
    const path = new Set<string>();
    const k = (p: P) => `${p.x},${p.y}`;
    const carve = (a: P, b: P, wig = .35) => {
        const c = { ...a }; const out: P[] = [{ ...c }];
        let guard = 0;
        while ((c.x !== b.x || c.y !== b.y) && guard++ < 400) {
            const dx = Math.sign(b.x - c.x), dy = Math.sign(b.y - c.y);
            if (dy && (!dx || r() > .45)) { if (r() < wig && c.x > 2 && c.x < W - 3) c.x += r() < .5 ? -1 : 1; else c.y += dy; }
            else c.x += dx;
            c.x = Math.max(1, Math.min(W - 2, c.x)); c.y = Math.max(1, Math.min(H - 2, c.y));
            out.push({ ...c });
        }
        out.forEach(p => { path.add(k(p)); g[p.y][p.x] = '.'; });
        return out;
    };
    const main = carve(start, { x: gym.x, y: gym.y + 1 }, .3);
    main.forEach(p => { if (p.x + 1 < W - 1 && p.y > gym.y + 1) { g[p.y][p.x + 1] = '.'; path.add(`${p.x + 1},${p.y}`); } });   // 本道は2マス幅
    const mid = (f: number) => main[Math.floor(main.length * f)];
    carve(mid(.35), { x: house.x, y: house.y + 1 }, .15);
    carve(mid(.7), { x: exit.x + (exit.x === 1 ? 1 : -1), y: exit.y }, .2);
    carve(mid(.15), { x: legend.x, y: legend.y - 1 }, .2);
    // 町の門: 出発点の横、南のふち。乱数を使わずに道を引く(土地の形を変えない)
    const town: P = { x: houseLeft ? 5 : 12, y: H - 2 };
    for (let x = Math.min(start.x, town.x); x <= Math.max(start.x, town.x); x++) { g[start.y][x] = '.'; path.add(`${x},${start.y}`); }
    g[town.y][town.x] = '.'; path.add(k(town));
    // 建物は通れない(扉のマスだけ通れる)
    for (let x = gym.x - 2; x <= gym.x + 2; x++) for (let y = gym.y - 2; y <= gym.y - 1; y++) g[y][x] = 'B';
    g[gym.y][gym.x - 2] = 'B'; g[gym.y][gym.x + 2] = 'B'; g[gym.y][gym.x - 1] = 'B'; g[gym.y][gym.x + 1] = 'B';
    g[gym.y][gym.x] = '.'; path.add(k(gym));
    for (let x = house.x - 1; x <= house.x + 1; x++) g[house.y - 1][x] = 'B';
    g[house.y][house.x - 1] = 'B'; g[house.y][house.x + 1] = 'B';
    g[house.y][house.x] = '.'; path.add(k(house));
    g[exit.y][exit.x] = '.'; path.add(k(exit));
    g[legend.y][legend.x] = ','; path.add(k(legend));
    const free = (x: number, y: number) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && g[y][x] === ',' && !path.has(`${x},${y}`);
    // 池
    const pond = { x: houseLeft ? 13 : 4, y: 18 + Math.floor(r() * 2) };
    for (let y = pond.y - 2; y <= pond.y + 2; y++) for (let x = pond.x - 3; x <= pond.x + 3; x++) {
        const d = ((x - pond.x) / 3.2) ** 2 + ((y - pond.y) / 2.2) ** 2;
        if (d < 1 && free(x, y)) g[y][x] = 'w';
    }
    // 草むら: 道をまたぐ帯を2本(通らないと奥へ行けない)+散らばった茂み
    const bands = [Math.floor(H * .62), Math.floor(H * .33)];
    bands.forEach(by => { for (let y = by; y < by + 3; y++) for (let x = 2; x < W - 2; x++) if (g[y][x] === ',' || (g[y][x] === '.' && r() < .9)) g[y][x] = 'g'; });
    for (let n = 0; n < 7; n++) {
        const cx = 2 + Math.floor(r() * (W - 4)), cy = 3 + Math.floor(r() * (H - 6)), rx = 1.5 + r() * 2, ry = 1.2 + r() * 1.6;
        for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 && free(x, y)) g[y][x] = 'g';
    }
    // 鳴き声の草むら: 道から少し外れた茂みの中
    let cry: P = { x: houseLeft ? W - 5 : 4, y: Math.floor(H * .45) };
    for (let y = cry.y - 1; y <= cry.y + 1; y++) for (let x = cry.x - 1; x <= cry.x + 1; x++) if (g[y][x] === ',' || g[y][x] === 'f') g[y][x] = 'g';
    g[cry.y][cry.x] = 'g';
    // 木・岩: 道と草むら以外に、かたまりで
    for (let n = 0; n < 26; n++) {
        const cx = 1 + Math.floor(r() * (W - 2)), cy = 1 + Math.floor(r() * (H - 2));
        const m = 1 + Math.floor(r() * 3);
        for (let i = 0; i < m; i++) { const x = cx + Math.floor(r() * 3) - 1, y = cy + Math.floor(r() * 2); if (free(x, y) && !(Math.abs(x - start.x) <= 1 && Math.abs(y - start.y) <= 1) && !(Math.abs(x - cry.x) <= 1 && Math.abs(y - cry.y) <= 1)) g[y][x] = 'T'; }
    }
    // 祠のまわりは木で囲む(入口は道の1マス)
    for (let y = legend.y - 1; y <= legend.y + 1; y++) for (let x = legend.x - 1; x <= legend.x + 1; x++) if (free(x, y) && !(x === legend.x && y === legend.y - 1)) g[y][x] = 'T';
    // 花
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (free(x, y) && r() < .07) g[y][x] = 'f';
    // 出口の両わきの外枠を開ける見た目
    g[exit.y][exit.x] = '.';
    // 道を確実につなぐ(念のため、行けないマスがあれば道を通し直す)
    cry = { ...cry };
    g[town.y][town.x] = '.';
    const rp = main[Math.floor(main.length * .5)];
    const spots = {
        elder: { x: start.x + (town.x < start.x ? 2 : -2), y: start.y - 1 },   // 下の並木に足が隠れないよう1段上
        rival: { x: rp.x + 1, y: rp.y },
        dan: { x: exit.x + (exit.x === 1 ? 2 : -2), y: exit.y },
        boss: { x: gym.x, y: gym.y + 2 },
    };
    g[spots.elder.y][spots.elder.x] = ','; g[spots.rival.y][spots.rival.x] = '.'; g[spots.dan.y][spots.dan.x] = '.'; g[spots.boss.y][spots.boss.x] = '.';
    // ことばの箱: 道から外れた所に3つ(上・中・下に1つずつ)。歩いて行ける所だけ
    const taken = new Set([start, gym, house, exit, cry, legend, town, spots.elder, spots.rival, spots.dan, spots.boss].map(p => `${p.x},${p.y}`));
    const pathCells = [...path].map(k => k.split(',').map(Number));
    const boxes: P[] = [];
    for (let band = 0; band < 3; band++) {
        const y0 = 2 + Math.floor((H - 4) * band / 3), y1 = 2 + Math.floor((H - 4) * (band + 1) / 3);
        for (const far of [4, 3, 2, 1]) {
            const cand: P[] = [];
            for (let y = y0; y < y1; y++) for (let x = 1; x < W - 1; x++) {
                const t = g[y][x], k = `${x},${y}`;
                if ((t !== ',' && t !== 'f') || path.has(k) || taken.has(k)) continue;
                if (pathCells.some(([px, py]) => Math.abs(px - x) + Math.abs(py - y) < far)) continue;
                if (!route(g, start, { x, y }).length) continue;
                cand.push({ x, y });
            }
            if (cand.length) { const p = cand[Math.floor(r() * cand.length)]; boxes.push(p); taken.add(`${p.x},${p.y}`); break; }
        }
    }
    return { g, start, gym, house, exit, cry, legend, town, spots, boxes };
}

const walkable = (t: Tile | undefined) => t !== undefined && t !== 'T' && t !== 'w' && t !== 'B';

function route(g: Tile[][], a: P, b: P, block?: Set<string>): P[] {
    if (!walkable(g[b.y]?.[b.x])) return [];
    const prev = new Map<string, string>(); const q: P[] = [a]; const key = (p: P) => `${p.x},${p.y}`; prev.set(key(a), '');
    while (q.length) {
        const c = q.shift()!;
        if (c.x === b.x && c.y === b.y) break;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            const n = { x: c.x + dx, y: c.y + dy };
            if (!walkable(g[n.y]?.[n.x]) || prev.has(key(n)) || (block?.has(key(n)) && !(n.x === b.x && n.y === b.y))) continue;
            prev.set(key(n), key(c)); q.push(n);
        }
    }
    if (!prev.has(key(b))) return [];
    const out: P[] = []; let s = key(b);
    while (s && s !== key(a)) { const [x, y] = s.split(',').map(Number); out.unshift({ x, y }); s = prev.get(s)!; }
    return out;
}

const POS_KEY = 'duel:quest:pos:v1';

export default function WalkMap({ land, walker, dests, npcs, wilds, boxes, onBox, onStep, onEncounter, sfx, hint, paused, target, targetLabel, fill, onBuddy, buddyLabel }: {
    /** 画面いっぱいに敷く(PaintMap と同じ)。十字キーは出さず、目的地へ歩くは地図の上に重ねる */
    fill?: { top: number; bottom: number };
    onBuddy?: () => void;
    buddyLabel?: string;
    npcs?: Npc[];                                     // 地図に立つ人
    target?: Dest['at'] | 'grass';                    // いまの目的地。地図の上に光の柱、画面の外なら端に矢印、「目的地へ歩く」で自分で歩く
    targetLabel?: string;
    paused?: boolean;                                 // 出会いと一騎のあいだは歩かない
    land: number;
    walker: string;                                   // 歩く相棒の絵
    dests: Partial<Record<Dest['at'], Dest>>;
    onEncounter: (k?: string) => void;                // 草むらで飛び出したとき(k = 見えていた子。無ければ呼ぶ側が決める)
    wilds?: Wild[];                                   // 草むらに姿が見える子の候補
    onStep?: () => void;                              // 最初の1歩(足あと用)
    boxes?: boolean[];                                // ことばの箱(3つ)。true = もう開けた
    onBox?: (i: number) => void;
    sfx?: (n: string) => void;
    hint?: string;
}) {
    const map = useMemo(() => buildMap(land), [land]);
    const pal = PAL[land] || PAL[500];
    const [feet, setFeet] = useState('');
    useEffect(() => { setFeet(toUrl(grassFeet(pal))); }, [pal]);
    const [pos, setPos] = useState<P>(() => {
        try { const s = JSON.parse(localStorage.getItem(POS_KEY) || '{}')[land]; if (s && walkable(map.g[s.y]?.[s.x])) return s; } catch { /* 読めなければ入口から */ }
        return map.start;
    });
    const [face, setFace] = useState(1);
    const [stepN, setStepN] = useState(0);            // 歩いた数(歩く揺れの切りかえ)
    const [bang, setBang] = useState(false);          // 「!」
    const [rustle, setRustle] = useState<string | null>(null);
    const [goal, setGoal] = useState<P | null>(null);
    const [vw, setVw] = useState(360);
    const box = useRef<HTMLDivElement>(null);
    const walking = useRef<P[]>([]);
    const timer = useRef<number | null>(null);
    const posRef = useRef(pos); posRef.current = pos;
    const pausedRef = useRef(!!paused); pausedRef.current = !!paused;
    const since = useRef(0);                          // 前に飛び出してから草むらを歩いた数
    const frozen = useRef(false);
    const [VH0] = useState(() => { const ih = typeof window === 'undefined' ? 760 : window.innerHeight, wide = typeof window !== 'undefined' && window.innerWidth >= 980; return Math.round(wide ? Math.min(960, Math.max(420, ih - 130)) : Math.min(860, Math.max(380, ih * .8))); });
    const [VH, setVH] = useState(VH0);
    const pt = fill?.top || 0, pb = fill?.bottom || 0;
    useEffect(() => {   // PaintMap と同じ: 下のボタンが画面の下に出たら、その分だけ地図を縮める
        if (fill) { const f = () => setVH(window.innerHeight); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }
        const fit = () => {
            const ds = [...document.querySelectorAll('[data-dock-btn]')]; if (!ds.length) return;
            let sc: HTMLElement | null = ds[0].parentElement, top = window.scrollY; while (sc) { if (/auto|scroll/.test(getComputedStyle(sc).overflowY)) top += sc.scrollTop; sc = sc.parentElement; }
            const over = Math.max(...ds.map(x => x.getBoundingClientRect().bottom + top)) - window.innerHeight + 8;
            setVH(v => { const n = Math.round(Math.max(200, Math.min(VH0, v - over))); return Math.abs(n - v) < 2 ? v : n; });
        };
        fit(); const t = window.setInterval(fit, 700); window.addEventListener('resize', fit);
        return () => { window.clearInterval(t); window.removeEventListener('resize', fit); };
    }, [VH0, !!fill]);   // eslint-disable-line react-hooks/exhaustive-deps
    const cv = useRef<HTMLCanvasElement>(null);
    const hold = useRef<number | null>(null);
    const cvTop = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        if (!cv.current || !cvTop.current) return;
        const art = renderMap(map.g, W, H, pal, land, map);
        for (const [el, img] of [[cv.current, art.base], [cvTop.current, art.top]] as const) { el.width = art.w; el.height = art.h; el.getContext('2d')?.putImageData(img, 0, 0); }
    }, [map, pal, land]);
    useEffect(() => () => { if (hold.current) window.clearInterval(hold.current); }, []);

    useEffect(() => {
        const el = box.current; if (!el) return;
        const ro = new ResizeObserver(() => setVw(el.clientWidth)); ro.observe(el); setVw(el.clientWidth);
        return () => ro.disconnect();
    }, []);
    useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
    useEffect(() => { try { const all = JSON.parse(localStorage.getItem(POS_KEY) || '{}'); all[land] = pos; localStorage.setItem(POS_KEY, JSON.stringify(all)); } catch { /* 保存できなくても歩ける */ } }, [pos, land]);

    const destAt = useCallback((p: P): Dest | undefined => {
        const m = map;
        if (p.x === m.gym.x && p.y === m.gym.y) return dests.gym;
        if (p.x === m.house.x && p.y === m.house.y) return dests.house;
        if (p.x === m.exit.x && p.y === m.exit.y) return dests.exit;
        if (p.x === m.cry.x && p.y === m.cry.y) return dests.cry;
        if (p.x === m.legend.x && p.y === m.legend.y) return dests.legend;
        if (p.x === m.town.x && p.y === m.town.y) return dests.town;
        return undefined;
    }, [map, dests]);

    const npcRef = useRef(npcs); npcRef.current = npcs;
    const npcAt = (p: P) => (npcRef.current || []).find(n => map.spots[n.at].x === p.x && map.spots[n.at].y === p.y);
    const [looks, setLooks] = useState<Record<string, string>>({});
    useEffect(() => { const o: Record<string, string> = {}; (['kai', 'dan', 'elder', 'boss'] as Look[]).forEach(l => { o[l] = toUrl(personSprite(l, land)); }); setLooks(o); }, [land]);
    // 草むらの気配: ときどき、近くの草むらが揺れる
    const [stir, setStir] = useState<{ x: number; y: number; k: number } | null>(null);
    useEffect(() => {
        const t = window.setInterval(() => {
            if (document.hidden || pausedRef.current) return;
            const c = posRef.current, c2: P[] = [];
            for (let y = c.y - 5; y <= c.y + 5; y++) for (let x = c.x - 5; x <= c.x + 5; x++) if (map.g[y]?.[x] === 'g' && !(x === c.x && y === c.y)) c2.push({ x, y });
            if (c2.length) { const p = c2[Math.floor(Math.random() * c2.length)]; setStir({ ...p, k: Date.now() }); }
        }, 2600);
        return () => window.clearInterval(t);
    }, [map]);
    const stop = () => { walking.current = []; if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } setGoal(null); };
    // 野生の姿: 草むらに3体。ときどき隣の草むらへ動く。触れると、その子との出会いになる
    const [roam, setRoam] = useState<Roam[]>([]);
    const roamRef = useRef<Roam[]>([]); roamRef.current = roam;
    const wildsRef = useRef(wilds); wildsRef.current = wilds;
    const rid = useRef(1);
    const hit = useCallback((w: Roam) => {
        walking.current = []; if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } setGoal(null);
        since.current = 0; frozen.current = true; setBang(true); sfx?.('swing');
        setRoam(rs => rs.filter(r => r.id !== w.id));
        window.setTimeout(() => { setBang(false); frozen.current = false; onEncounter(w.k); }, 650);
    }, [onEncounter, sfx]);
    const hitRef = useRef(hit); hitRef.current = hit;
    useEffect(() => {
        const spawn = (rs: Roam[]): Roam | null => {
            const ws = wildsRef.current || []; if (!ws.length) return null;
            const c = posRef.current, cand: P[] = [];
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map.g[y][x] === 'g' && Math.abs(x - c.x) + Math.abs(y - c.y) >= 4 && !rs.some(r => r.x === x && r.y === y)) cand.push({ x, y });
            if (!cand.length) return null;
            const near = cand.filter(p => Math.abs(p.x - c.x) + Math.abs(p.y - c.y) <= 9), from = near.length >= 3 ? near : cand;
            const p = from[Math.floor(Math.random() * from.length)], free = ws.filter(w => !rs.some(r => r.k === w.k)), w = (free.length ? free : ws)[Math.floor(Math.random() * (free.length ? free.length : ws.length))];
            return { id: rid.current++, ...w, ...p, face: Math.random() < .5 ? 1 : -1 };
        };
        const t = window.setInterval(() => {
            if (document.hidden || pausedRef.current || frozen.current) return;
            let rs = roamRef.current.slice();
            if (rs.length < 3) { const n = spawn(rs); if (n) rs.push(n); }
            const c = posRef.current;
            rs = rs.map(r => {
                if (Math.random() < .45) return r;
                const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: r.x + dx, y: r.y + dy })).filter(p => map.g[p.y]?.[p.x] === 'g' && !rs.some(o => o !== r && o.x === p.x && o.y === p.y));
                if (!opts.length) return r;
                const p = opts[Math.floor(Math.random() * opts.length)];
                return { ...r, ...p, face: p.x !== r.x ? (p.x > r.x ? 1 : -1) : r.face };
            });
            roamRef.current = rs; setRoam(rs);
            const on = rs.find(r => r.x === c.x && r.y === c.y);
            if (on) hitRef.current(on);
        }, 1300);
        return () => window.clearInterval(t);
    }, [map]);
    const boxRef = useRef(boxes); boxRef.current = boxes; const onBoxRef = useRef(onBox); onBoxRef.current = onBox;
    const stepped = useRef(false); const onStepRef = useRef(onStep); onStepRef.current = onStep;
    const tick = useCallback(() => {
        const n = walking.current.shift();
        if (!n || frozen.current) { timer.current = null; setGoal(null); return; }
        const c = posRef.current;
        if (n.x !== c.x) setFace(n.x > c.x ? 1 : -1);
        const np = npcAt(n);
        if (np) { stop(); sfx?.('draw'); window.setTimeout(() => np.on(), 160); return; }   // 人にはぶつかって話す(マスには入らない)
        setPos(n); posRef.current = n; setStepN(s => s + 1);
        if (!stepped.current) { stepped.current = true; onStepRef.current?.(); }
        const t = map.g[n.y][n.x];
        const d = destAt(n);
        if (d) { stop(); if (!d.locked) sfx?.('draw'); window.setTimeout(() => d.on(), 220); return; }
        const bx = map.boxes.findIndex(b => b.x === n.x && b.y === n.y);
        if (bx >= 0 && boxRef.current && !boxRef.current[bx]) { stop(); sfx?.('draw'); window.setTimeout(() => onBoxRef.current?.(bx), 200); return; }
        const wd = roamRef.current.find(r => r.x === n.x && r.y === n.y);
        if (wd) { hit(wd); return; }
        if (t === 'g') {
            setRustle(`${n.x},${n.y}`);
            since.current += 1;
            const p = since.current < 3 ? 0 : Math.min(1, .04 + since.current * .02);
            if (since.current >= 16 || Math.random() < p) {
                since.current = 0; stop(); frozen.current = true; setBang(true); sfx?.('swing');
                window.setTimeout(() => { setBang(false); frozen.current = false; onEncounter(); }, 650);
                return;
            }
        }
        timer.current = window.setTimeout(tick, 165);
    }, [map, destAt, onEncounter, sfx, hit]);

    const go = useCallback((b: P) => {
        if (frozen.current || pausedRef.current) return;
        const r = route(map.g, posRef.current, b, new Set((npcRef.current || []).map(n => `${map.spots[n.at].x},${map.spots[n.at].y}`)));
        if (!r.length) return;
        walking.current = r; setGoal(b);
        if (!timer.current) timer.current = window.setTimeout(tick, 10);
    }, [map, tick]);
    const nudge = useCallback((dx: number, dy: number) => {
        const c = posRef.current; const n = { x: c.x + dx, y: c.y + dy };
        if (dx) setFace(dx);
        if (!walkable(map.g[n.y]?.[n.x])) return;
        go(n);
    }, [map, go]);
    useEffect(() => {
        const k = (e: KeyboardEvent) => {
            const m: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
            const v = m[e.key]; if (!v) return; e.preventDefault(); nudge(v[0], v[1]);
        };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    }, [nudge]);

    // いまの目的地のマス。草むらが目的なら、いちばん近い草むら
    const tp: P | null = (() => {
        if (!target) return null;
        if (target !== 'grass') return dests[target] ? map[target] : null;
        let best: P | null = null, bd = 1e9;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map.g[y][x] === 'g') { const d = Math.abs(x - pos.x) + Math.abs(y - pos.y); if (d < bd) { bd = d; best = { x, y }; } }
        return best;
    })();
    const worldW = W * TS, worldH = H * TS;
    const camX = Math.max(0, Math.min(worldW - vw, pos.x * TS + TS / 2 - vw / 2));
    const pbc = pb + (fill && tp && !(target === 'grass' && map.g[pos.y]?.[pos.x] === 'g') ? 66 : 0);   // 目的地へ行く の帯の分も空ける
    const camY = Math.max(-pt, Math.min(worldH - VH + pbc, pos.y * TS + TS / 2 - (pt + (VH - pt - pbc) / 2)));
    const tsx = tp ? tp.x * TS + TS / 2 - camX : 0, tsy = tp ? tp.y * TS + TS / 2 - camY : 0;
    const off = !!tp && (tsx < 16 || tsx > vw - 16 || tsy < pt + 16 || tsy > VH - pb - 16);
    const onGrass = map.g[pos.y]?.[pos.x] === 'g';
    const D = (p: P, at: Dest['at']) => ({ p, d: dests[at], at });
    const signs = [D(map.gym, 'gym'), D(map.house, 'house'), D(map.exit, 'exit'), D(map.cry, 'cry'), D(map.legend, 'legend'), D(map.town, 'town')].filter(s => s.d);

    return (
        <div>
            <style>{WM_CSS}</style>
            <div ref={box} data-walkmap style={{ position: 'relative', isolation: 'isolate', width: '100%', height: VH, overflow: 'hidden', ...(fill ? {} : { borderRadius: 18, border: '2px solid rgba(246,200,95,.6)', boxShadow: '0 14px 40px rgba(0,0,0,.55), inset 0 0 0 1px rgba(0,0,0,.4)' }), background: pal.ground, touchAction: 'manipulation' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, transform: `translate(${-camX}px, ${-camY}px)`, transition: 'transform .165s linear' }}
                    onClick={e => {
                        const rc = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                        const t = { x: Math.floor((e.clientX - rc.left) / TS), y: Math.floor((e.clientY - rc.top) / TS) };
                        if (walkable(map.g[t.y]?.[t.x])) { go(t); return; }
                        // 建物や看板を押したら、その入口まで歩く
                        const near = signs.map(s2 => s2.p).find(q => Math.abs(q.x - t.x) <= 2 && t.y <= q.y && t.y >= q.y - 3);
                        if (near) go(near);
                    }}>
                    <canvas ref={cv} style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, pointerEvents: 'none', imageRendering: 'pixelated' }} />
                    {/* 水のきらめき */}
                    {map.g.map((row, y) => row.map((t, x) => t === 'w' && (x * 5 + y * 3) % 3 === 0 ? <span key={`s${x},${y}`} style={{ position: 'absolute', left: x * TS + 6 + (x * 13) % 14, top: y * TS + 8 + (y * 7) % 14, width: 8, height: 2, background: '#fff', opacity: 0, animation: `wm-glint ${2.4 + (x % 3) * .7}s ease-in-out ${(x + y) % 5 * .5}s infinite`, pointerEvents: 'none' }} /> : null))}
                    {/* 踏んだ草むらが揺れる */}
                    {rustle && feet && (() => { const [rx2, ry2] = rustle.split(',').map(Number); return <div key={`r${rustle}${stepN}`} style={{ position: 'absolute', left: rx2 * TS, top: ry2 * TS + TS - 22, width: TS, height: 16, backgroundImage: `url(${feet})`, backgroundSize: '100% 100%', imageRendering: 'pixelated', zIndex: 4 + ry2 * 2, pointerEvents: 'none', transformOrigin: '50% 100%', animation: 'wm-rustle .45s ease-out' }} />; })()}
                    {stir && feet && <div key={stir.k} style={{ position: 'absolute', left: stir.x * TS, top: stir.y * TS + TS - 24, width: TS, height: 16, backgroundImage: `url(${feet})`, backgroundSize: '100% 100%', imageRendering: 'pixelated', zIndex: 4 + stir.y * 2, pointerEvents: 'none', transformOrigin: '50% 100%', animation: 'wm-stir .9s ease-in-out' }} />}
                    {/* 地図に立つ人 */}
                    {(npcs || []).map(n => { const p = map.spots[n.at]; return (
                        <div key={n.id} data-npc={n.id} style={{ position: 'absolute', left: p.x * TS, top: p.y * TS - 12, width: TS, height: TS + 8, zIndex: 3 + p.y * 2, pointerEvents: 'none' }}>
                            {looks[n.look] && <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${looks[n.look]})`, backgroundSize: '100% 100%', imageRendering: 'pixelated', animation: 'wm-idle 1.1s steps(2) infinite' }} />}
                            {n.alert && <div style={{ position: 'absolute', left: '50%', top: -20, marginLeft: -9, width: 18, height: 20, borderRadius: '50% 50% 50% 3px', background: n.red ? '#B91C1C' : '#FFF6C8', color: n.red ? '#fff' : '#B91C1C', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 14, lineHeight: '20px', textAlign: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.5)', animation: 'wm-bob .8s ease-in-out infinite' }}>!</div>}
                        </div>
                    ); })}
                    {/* 手紙が来ている家 */}
                    {dests.house?.lit && <div style={{ position: 'absolute', left: map.house.x * TS + TS + 2, top: map.house.y * TS - 10, width: 18, height: 13, borderRadius: 2, background: '#FFFDF2', border: '2px solid #8A6A1C', zIndex: 70, pointerEvents: 'none', animation: 'wm-bob .8s ease-in-out infinite' }}><span style={{ position: 'absolute', left: 5, top: 2, width: 4, height: 4, borderRadius: '50%', background: '#B91C1C' }} /></div>}
                    {/* ことばの箱 */}
                    {boxes && map.boxes.map((b, i) => { const open = !!boxes[i]; return (
                        <div key={`box${i}`} data-box={i} data-open={open ? 1 : 0} style={{ position: 'absolute', left: b.x * TS + 4, top: b.y * TS + 6, width: TS - 8, height: TS - 10, zIndex: 3 + b.y * 2, pointerEvents: 'none', opacity: open ? .55 : 1 }}>
                            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%', borderRadius: 3, background: 'linear-gradient(180deg, #A8651F, #6E3F10)', border: '2px solid #3A2108', boxShadow: '0 3px 4px rgba(0,0,0,.45)' }} />
                            <div style={{ position: 'absolute', left: -1, right: -1, top: open ? -7 : 0, height: '46%', borderRadius: '7px 7px 2px 2px', background: 'linear-gradient(180deg, #D08A34, #9A5A1A)', border: '2px solid #3A2108', transform: open ? 'rotate(-14deg)' : undefined, transformOrigin: '0 100%' }} />
                            <div style={{ position: 'absolute', left: '50%', top: '34%', marginLeft: -4, width: 8, height: 9, borderRadius: 2, background: open ? '#8A6A1C' : '#F6C85F', border: '1px solid #3A2108' }} />
                            {!open && <div style={{ position: 'absolute', left: '50%', top: -12, marginLeft: -4, width: 8, height: 8, background: '#FFF6C8', transform: 'rotate(45deg)', boxShadow: '0 0 8px #F6C85F', animation: 'wm-bob .8s ease-in-out infinite' }} />}
                        </div>
                    ); })}
                    {dests.cry && <Cry p={map.cry} d={dests.cry} />}
                    {dests.legend && <Shrine p={map.legend} d={dests.legend} />}
                    {/* 行き先の印 */}
                    {goal && <div style={{ position: 'absolute', left: goal.x * TS + 9, top: goal.y * TS + 9, width: TS - 18, height: TS - 18, borderRadius: '50%', border: '3px solid #FFF6C8', boxShadow: '0 0 10px #F6C85F', zIndex: 1 + goal.y * 2, animation: 'wm-goal .8s ease-in-out infinite', pointerEvents: 'none' }} />}
                    {tp && target !== 'grass' && (
                        <div aria-hidden style={{ position: 'absolute', left: tp.x * TS - 6, top: tp.y * TS - 150, width: TS + 12, height: 196, zIndex: 88, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent, rgba(246,200,95,.16) 35%, rgba(255,246,200,.5))', borderRadius: '50% 50% 12px 12px / 30% 30% 12px 12px', animation: 'wm-goal 1.5s ease-in-out infinite' }} />
                            <svg width={26} height={20} viewBox="0 0 26 20" style={{ position: 'absolute', left: '50%', top: 104, marginLeft: -13, animation: 'wm-bob .8s ease-in-out infinite', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.6))' }}><path d="M2 2 L24 2 L13 18 Z" fill="#F6C85F" stroke="#3A2A10" strokeWidth="2" /></svg>
                        </div>
                    )}
                    {/* 草むらの野生(足は草に隠れる。まだ封じていない子は影) */}
                    {roam.map(r => (
                        <div key={r.id} data-wild={r.k} style={{ position: 'absolute', left: r.x * TS - 6, top: r.y * TS - 20, width: TS + 12, height: TS + 12, zIndex: 3 + r.y * 2, transition: 'left .5s ease-in-out, top .5s ease-in-out', pointerEvents: 'none', animation: 'wm-pop .35s ease-out' }}>
                            <img src={r.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scaleX(${-r.face})`, filter: r.dark ? 'brightness(0) drop-shadow(0 0 1px #fff) drop-shadow(0 0 3px rgba(255,255,255,.9))' : 'drop-shadow(0 2px 2px rgba(0,0,0,.5))', opacity: 1, animation: 'wm-hop 1.3s ease-in-out infinite' }} />
                            {feet && <div style={{ position: 'absolute', left: 6, bottom: 2, width: TS, height: 14, backgroundImage: `url(${feet})`, backgroundSize: '100% 100%', imageRendering: 'pixelated' }} />}
                        </div>
                    ))}
                    {/* 歩く相棒 */}
                    <div data-walker style={{ position: 'absolute', left: pos.x * TS - 8, top: pos.y * TS - 24, width: TS + 16, height: TS + 16, zIndex: 3 + pos.y * 2, transition: 'left .165s linear, top .165s linear', pointerEvents: 'none' }}>
                        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 2, height: 12, borderRadius: '50%', background: 'radial-gradient(rgba(0,0,0,.45), transparent 70%)' }} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={walker} alt="" width={TS + 16} height={TS + 16} style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scaleX(${-face})`, animation: stepN % 2 ? 'wm-stepA .165s ease-out' : 'wm-stepB .165s ease-out', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.5))' }} />
                        {map.g[pos.y]?.[pos.x] === 'g' && feet && <div style={{ position: 'absolute', left: 8, bottom: 6, width: TS, height: 16, backgroundImage: `url(${feet})`, backgroundSize: '100% 100%', imageRendering: 'pixelated' }} />}
                        {bang && <div style={{ position: 'absolute', left: '50%', top: -26, marginLeft: -13, width: 26, height: 30, borderRadius: '50% 50% 50% 4px', background: '#FFF6C8', color: '#B91C1C', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, lineHeight: '30px', textAlign: 'center', boxShadow: '0 3px 8px rgba(0,0,0,.5)', animation: 'wm-bang .3s cubic-bezier(.2,1.6,.4,1) both' }}>!</div>}
                    </div>
                    {/* 木のてっぺん・屋根・門(相棒より上) */}
                    <canvas ref={cvTop} style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, pointerEvents: 'none', imageRendering: 'pixelated', zIndex: 60 }} />
                    {(npcs || []).map(n => { const p = map.spots[n.at]; return <div key={`l${n.id}`} style={{ position: 'absolute', left: Math.max(64, Math.min(W * TS - 64, p.x * TS + TS / 2)), top: p.y * TS + TS + 1, transform: 'translateX(-50%)', zIndex: 89, pointerEvents: 'none', whiteSpace: 'nowrap', padding: '0 6px', borderRadius: 99, background: n.red ? 'rgba(127,29,29,.9)' : 'rgba(11,9,7,.8)', color: '#FFF8E2', border: `1px solid ${n.red ? '#FCA5A5' : 'rgba(246,200,95,.7)'}`, fontSize: 10, fontWeight: 900 }}>{n.label}</div>; })}
                    {/* 目的地の札(いちばん上に) */}
                    {signs.map(s => (
                        <div key={s.at} data-dest={s.at} style={{ position: 'absolute', left: s.p.x * TS + TS / 2, top: s.p.y * TS + (s.at === 'gym' ? -3.5 * TS : s.at === 'house' ? -2.5 * TS : s.at === 'exit' ? -46 : s.at === 'town' ? -54 : -30), transform: 'translateX(-50%)', zIndex: 90, pointerEvents: 'none', whiteSpace: 'nowrap', padding: '2px 9px', borderRadius: 99, background: s.d!.locked ? 'rgba(11,9,7,.72)' : s.at === 'legend' ? 'linear-gradient(180deg, #F6C85F, #B8941E)' : 'rgba(11,9,7,.86)', color: s.d!.locked ? 'rgba(255,246,200,.6)' : s.at === 'legend' ? '#2A1F08' : '#FFF8E2', border: `1px solid ${s.d!.locked ? 'rgba(255,246,200,.3)' : s.at === 'cry' ? '#86EFAC' : '#F6C85F'}`, fontSize: 11.5, fontWeight: 900, boxShadow: '0 3px 8px rgba(0,0,0,.45)', animation: s.d!.lit ? 'wm-goal 1.2s ease-in-out infinite' : undefined }}>
                            {s.d!.label}{s.d!.sub && <span style={{ fontWeight: 700, opacity: .75, marginLeft: 5 }}>{s.d!.sub}</span>}
                        </div>
                    ))}
                </div>
                <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 95, overflow: 'hidden' }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: '-60%', top: `${8 + i * 30}%`, width: '70%', height: '34%', borderRadius: '50%', background: 'radial-gradient(rgba(10,20,40,.2), transparent 68%)', filter: 'blur(10px)', animation: `wm-cloud ${46 + i * 17}s linear ${-i * 21}s infinite` }} />)}
                    <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 46px rgba(0,0,0,.4), inset 0 -30px 40px -20px rgba(0,0,0,.25)', borderRadius: 16 }} />
                </div>
                {/* 方角(小さな地図) */}
                <MiniMap bottom={pb + 8} map={map} pos={pos} pal={pal} tp={tp} left={!fill && pos.x * TS - camX > vw - (W * 4 + 40) && pos.y * TS - camY > VH - (H * 4 + 60)} dots={(npcs || []).map(n => ({ ...map.spots[n.at], red: !!n.red }))} wild={roam} />
                {tp && off && !(target === 'grass' && onGrass) && (() => {
                    const cx2 = Math.max(30, Math.min(vw - 30, tsx)), cy2 = Math.max(pt + 34, Math.min(VH - pb - 34, tsy));
                    const ang = Math.atan2(tsy - (pt + (VH - pt - pb) / 2), tsx - vw / 2) * 180 / Math.PI + 90;
                    return (
                        <div data-arrow style={{ position: 'absolute', left: cx2, top: cy2, transform: 'translate(-50%, -50%)', zIndex: 101, pointerEvents: 'none', textAlign: 'center' }}>
                            <div style={{ width: 40, height: 40, margin: '0 auto', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF6C8, #F6C85F 55%, #8A6A1C)', border: '2px solid #3A2A10', boxShadow: '0 0 16px rgba(246,200,95,.9), 0 4px 10px rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'wm-goal 1s ease-in-out infinite' }}>
                                <svg width={20} height={20} viewBox="0 0 20 20" style={{ transform: `rotate(${ang}deg)` }}><path d="M10 2 L18 16 L10 12 L2 16 Z" fill="#2A1F08" /></svg>
                            </div>
                            {targetLabel && <div style={{ marginTop: 3, padding: '1px 8px', borderRadius: 99, background: 'rgba(11,9,7,.86)', color: '#FFF6C8', fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap' }}>{targetLabel}</div>}
                        </div>
                    );
                })()}
                {hint && <div style={{ position: 'absolute', left: 10, right: 92, bottom: pb + (fill && tp ? 72 : 10), padding: '6px 10px', borderRadius: 10, background: 'rgba(11,9,7,.78)', color: '#FFF8E2', fontSize: 12, fontWeight: 700, lineHeight: 1.5, pointerEvents: 'none', zIndex: 100 }}>{hint}</div>}
                {fill && onBuddy && <button data-buddy-mark onClick={onBuddy} style={{ position: 'absolute', left: Math.max(70, Math.min(vw - 70, pos.x * TS + TS / 2 - camX)), top: pos.y * TS - 30 - camY, translate: '-50% -100%', zIndex: 102, display: 'flex', alignItems: 'center', gap: 4, padding: '3px 9px 3px 4px', borderRadius: 99, border: '1.5px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontFamily: 'inherit', fontSize: 11, fontWeight: 900, whiteSpace: 'nowrap', cursor: 'pointer', boxShadow: '0 0 14px rgba(246,200,95,.9)', transition: 'left .165s linear, top .165s linear' }}><span style={{ width: 16, height: 16, borderRadius: '50%', background: '#FFF6C8', color: '#B91C1C', fontFamily: 'Georgia, serif', fontSize: 12, lineHeight: '16px', textAlign: 'center' }}>!</span>{buddyLabel || '札が光っている'}</button>}
                {fill && tp && !(target === 'grass' && onGrass) && <button data-goto onClick={() => go(tp)} style={{ position: 'absolute', ...(vw >= 760 ? { left: '50%', width: 480, marginLeft: -240 } : { left: 10, right: W * 4 + 24 }), bottom: pb + 10, zIndex: 101, minHeight: 50, border: '2px solid #F6C85F', borderRadius: 14, background: 'linear-gradient(180deg, rgba(120,90,20,.92), rgba(20,14,4,.95))', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', padding: '6px 8px', lineHeight: 1.35, boxShadow: '0 6px 14px rgba(0,0,0,.45)' }}><span style={{ display: 'block', fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>目的地へ行く</span><span style={{ display: 'block', fontSize: 13.5, fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{targetLabel}</span></button>}
            </div>
            {/* 十字キー(画面いっぱいのときは出さない。本人「方向キー不要」) */}
            {!fill && <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, margin: '8px 0 10px' }}>
                {tp && !(target === 'grass' && onGrass) && <button data-goto onClick={() => go(tp)} style={{ flex: '1 1 0', maxWidth: 150, minWidth: 0, minHeight: 60, border: '2px solid #F6C85F', borderRadius: 14, background: 'linear-gradient(180deg, rgba(120,90,20,.92), rgba(20,14,4,.95))', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', padding: '6px 8px', lineHeight: 1.35 }}><span style={{ display: 'block', fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>目的地へ歩く</span><b style={{ fontSize: 13.5 }}>{targetLabel}</b></button>}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 54px)', gridTemplateRows: 'repeat(2, 46px)', gap: 4 }}>
                    {([['', 0, 0], ['up', 0, -1], ['', 0, 0], ['left', -1, 0], ['down', 0, 1], ['right', 1, 0]] as [string, number, number][]).map(([n, dx, dy], i) => n
                        ? <button key={i} data-pad={n} aria-label={n}
                            onPointerDown={e => { e.preventDefault(); nudge(dx, dy); if (hold.current) window.clearInterval(hold.current); hold.current = window.setInterval(() => nudge(dx, dy), 172); }}
                            onPointerUp={() => { if (hold.current) { window.clearInterval(hold.current); hold.current = null; } }}
                            onPointerLeave={() => { if (hold.current) { window.clearInterval(hold.current); hold.current = null; } }}
                            onPointerCancel={() => { if (hold.current) { window.clearInterval(hold.current); hold.current = null; } }}
                            onContextMenu={e => e.preventDefault()}
                            style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', border: '1px solid rgba(246,200,95,.6)', borderRadius: 10, background: 'rgba(11,9,7,.82)', color: '#F6C85F', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width={18} height={18} viewBox="0 0 18 18" style={{ transform: `rotate(${n === 'up' ? 0 : n === 'right' ? 90 : n === 'down' ? 180 : 270}deg)` }}><path d="M9 3 L16 13 L2 13 Z" fill="currentColor" /></svg>
                        </button>
                        : <span key={i} />)}
                </div>
            </div>}
        </div>
    );
}

function MiniMap({ map, pos, pal, tp, left, dots, wild, bottom = 8 }: { bottom?: number; map: ReturnType<typeof buildMap>; pos: P; pal: Pal; tp?: P | null; left?: boolean; dots?: (P & { red: boolean })[]; wild?: P[] }) {
    const s = 4;
    const col = (t: Tile) => t === '.' ? pal.path : t === 'g' ? pal.grass : t === 'T' ? pal.leafDark : t === 'w' ? pal.water : t === 'B' ? '#8A6A1C' : pal.ground;
    return (
        <div aria-hidden style={{ position: 'absolute', ...(left ? { left: 8 } : { right: 8 }), bottom, width: W * s + 4, height: H * s + 4, padding: 2, borderRadius: 6, background: 'rgba(11,9,7,.7)', zIndex: 100, pointerEvents: 'none' }}>
            <svg width={W * s} height={H * s} style={{ display: 'block', opacity: .9 }}>
                {map.g.map((row, y) => row.map((t, x) => <rect key={`${x},${y}`} x={x * s} y={y * s} width={s} height={s} fill={col(t)} />))}
                {[map.gym, map.house, map.exit, map.town].map((p, i) => <rect key={i} x={p.x * s - 1} y={p.y * s - 1} width={s + 2} height={s + 2} fill="#F6C85F" />)}
                {tp && <circle cx={tp.x * s + s / 2} cy={tp.y * s + s / 2} r={4.5} fill="none" stroke="#FFF6C8" strokeWidth={1.6}><animate attributeName="r" values="3;7;3" dur="1.2s" repeatCount="indefinite" /></circle>}
                {(wild || []).map((d, i) => <circle key={`w${i}`} cx={d.x * s + s / 2} cy={d.y * s + s / 2} r={1.6} fill="#FDE68A" />)}
                {(dots || []).map((d, i) => <rect key={`n${i}`} x={d.x * s} y={d.y * s} width={s} height={s} fill={d.red ? '#F87171' : '#93C5FD'} stroke="#0B0907" strokeWidth={.6} />)}
                <circle cx={pos.x * s + s / 2} cy={pos.y * s + s / 2} r={3} fill="#EF4444" stroke="#fff" strokeWidth={1} />
            </svg>
        </div>
    );
}

const abs = (p: P, w: number, h: number, dy = 0): React.CSSProperties => ({ position: 'absolute', left: p.x * TS + TS / 2 - w / 2, top: p.y * TS + TS - h + dy, width: w, height: h, zIndex: 2 + p.y * 2, pointerEvents: 'none' });

function Cry({ p, d }: { p: P; d: Dest }) {
    return (
        <div style={{ ...abs(p, TS, TS), zIndex: 3 + p.y * 2 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {d.img && <img src={d.img} alt="" style={{ position: 'absolute', left: 6, top: -8, width: TS - 12, height: TS - 12, objectFit: 'contain', filter: 'brightness(0) drop-shadow(0 0 6px rgba(134,239,172,.95))', animation: 'wm-peek 2.4s ease-in-out infinite' }} />}
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: '0 0 18px rgba(134,239,172,.8)', animation: 'wm-goal 1.2s ease-in-out infinite' }} />
        </div>
    );
}
function Shrine({ p, d }: { p: P; d: Dest }) {
    return (
        <div style={{ ...abs(p, TS * 1.6, TS * 1.6), zIndex: 3 + p.y * 2 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(rgba(246,200,95,.7), transparent 65%)', animation: 'wm-goal 1.6s ease-in-out infinite' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {d.img && <img src={d.img} alt="" style={{ position: 'absolute', inset: 4, width: 'calc(100% - 8px)', height: 'calc(100% - 8px)', objectFit: 'contain', filter: 'drop-shadow(0 0 10px #F6C85F)', animation: 'q-float 3s ease-in-out infinite' }} />}
        </div>
    );
}

const WM_CSS = `
@keyframes wm-hop { 0%,100% { translate: 0 0; } 50% { translate: 0 -3px; } }
@keyframes wm-pop { from { opacity: 0; scale: .5; } to { opacity: 1; scale: 1; } }
@keyframes wm-idle { 0% { transform: translateY(0); } 50% { transform: translateY(-1px); } }
@keyframes wm-stir { 0%,100% { transform: none; opacity: 0; } 15% { opacity: 1; } 25% { transform: skewX(-14deg) scaleY(1.25); } 50% { transform: skewX(12deg) scaleY(1.1); } 75% { transform: skewX(-8deg); opacity: 1; } }
@keyframes wm-glint { 0%,100% { opacity: 0; transform: translateX(-4px) scaleX(.5); } 50% { opacity: .85; transform: none; } }
@keyframes wm-cloud { from { transform: translateX(0); } to { transform: translateX(260%); } }
@keyframes wm-sway { from { transform: skewX(-2deg); } to { transform: skewX(2.5deg); } }
@keyframes wm-rustle { 0% { transform: scaleY(1); } 25% { transform: scaleY(.82) skewX(-8deg); filter: brightness(1.25); } 55% { transform: scaleY(1.06) skewX(6deg); } 100% { transform: none; } }
@keyframes wm-stepA { 0% { translate: 0 0; } 50% { translate: 0 -5px; } 100% { translate: 0 0; } }
@keyframes wm-stepB { 0% { translate: 0 0; } 50% { translate: 0 -5px; } 100% { translate: 0 0; } }
@keyframes wm-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(9px); } }
@keyframes wm-goal { 0%,100% { opacity: .65; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.04); } }
@keyframes wm-bang { from { opacity: 0; transform: translateY(8px) scale(.3); } to { opacity: 1; transform: none; } }
@keyframes wm-peek { 0%,60%,100% { transform: translateY(10px); opacity: 0; } 70%,90% { transform: translateY(0); opacity: 1; } }
`;
