'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * 野原を歩く。本人(2026-12-07)「最初からいるんじゃなくて、精密な詳細なマップを歩いていると飛び出してくるんでしょ？そこがおもしろいんでしょ？目的地とかちゃんと作ってよ」。
 * 土地ごとに決まった1枚の地図(種から作るので毎回同じ形)。草むらを1歩ずつ歩くと、ときどき野生が飛び出す。
 * 目的地: ジム(上の奥)・住人の家(手紙)・次の土地への出口・鳴き声のする草むら・伝説の祠。
 * 歩き方: 行きたいマスを押す(道を自分で探して歩く)か、下の十字キー。パソコンは矢印キーでも歩ける。
 */

type Tile = ',' | '.' | 'g' | 'T' | 'w' | 'B' | 'f';
type P = { x: number; y: number };
export type Dest = { at: 'gym' | 'house' | 'exit' | 'cry' | 'legend' | 'town'; label: string; sub?: string; img?: string; lit?: boolean; locked?: boolean; on: () => void };

const W = 18, H = 26;
const TS = 46;   // 1マスの大きさ

type Pal = { ground: string; dot: string; path: string; pathEdge: string; grass: string; grassDark: string; tip: string; tree: 'tree' | 'rock' | 'crag' | 'pine' | 'pillar'; leaf: string; leafDark: string; water: string; water2: string; flower: string };
const PAL: Record<number, Pal> = {
    500: { ground: '#86B860', dot: '#9CC872', path: '#D9C08A', pathEdge: '#BFA36B', grass: '#3E8E3A', grassDark: '#2A6A2A', tip: '#7FD35A', tree: 'tree', leaf: '#2F7A34', leafDark: '#1D5223', water: '#4BA3C9', water2: '#7CC6E2', flower: '#F2D14B' },
    600: { ground: '#8FB0A2', dot: '#A4C2B4', path: '#B98E5E', pathEdge: '#8E6A42', grass: '#4E7F68', grassDark: '#355C4A', tip: '#9ED0B4', tree: 'rock', leaf: '#6E767E', leafDark: '#4A5158', water: '#2F6E96', water2: '#5C9CC4', flower: '#F4F1E8' },
    700: { ground: '#D6BC80', dot: '#E2CC96', path: '#EEDDB0', pathEdge: '#CBB27A', grass: '#A8862F', grassDark: '#7E6420', tip: '#E2C463', tree: 'crag', leaf: '#9C7442', leafDark: '#6E4F2A', water: '#3D9AAE', water2: '#74C4D2', flower: '#E66A4A' },
    800: { ground: '#EAF1F8', dot: '#FFFFFF', path: '#B4C4D6', pathEdge: '#8FA3B8', grass: '#5E8A9E', grassDark: '#3F6577', tip: '#FFFFFF', tree: 'pine', leaf: '#2E5E52', leafDark: '#1C4038', water: '#7DB4D2', water2: '#C4E4F3', flower: '#8CC8F0' },
    900: { ground: '#CDBA88', dot: '#DCCB9E', path: '#E9DFC4', pathEdge: '#C7B48A', grass: '#86993F', grassDark: '#5F6E2A', tip: '#E8D27A', tree: 'pillar', leaf: '#C7A964', leafDark: '#8E7438', water: '#4B7EA2', water2: '#7FAED0', flower: '#F6C85F' },
};

const enc = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
function art(p: Pal) {
    const groundDots = enc(`<svg xmlns='http://www.w3.org/2000/svg' width='46' height='46'><circle cx='9' cy='12' r='1.6' fill='${p.dot}'/><circle cx='31' cy='7' r='1.2' fill='${p.dot}'/><circle cx='24' cy='30' r='1.8' fill='${p.dot}'/><circle cx='40' cy='38' r='1.2' fill='${p.dot}'/><circle cx='6' cy='39' r='1' fill='${p.dot}'/></svg>`);
    const tuft = (x: number, y: number, s: number) => `<g transform='translate(${x} ${y}) scale(${s})'><path d='M0 14 L3 0 L6 14 Z' fill='${p.grassDark}'/><path d='M5 14 L10 -2 L13 14 Z' fill='${p.grass}'/><path d='M11 14 L16 2 L18 14 Z' fill='${p.grassDark}'/><path d='M9 3 L10 -2 L11 3 Z' fill='${p.tip}'/><path d='M2.4 3 L3 0 L3.6 3 Z' fill='${p.tip}'/></g>`;
    const grass = enc(`<svg xmlns='http://www.w3.org/2000/svg' width='46' height='46'>${tuft(0, 4, 1.1)}${tuft(23, 1, 1.15)}${tuft(9, 23, 1.25)}${tuft(28, 25, 1.1)}</svg>`);
    const flower = enc(`<svg xmlns='http://www.w3.org/2000/svg' width='46' height='46'><g fill='${p.flower}'><circle cx='12' cy='14' r='2.6'/><circle cx='32' cy='30' r='2.6'/><circle cx='20' cy='36' r='2'/></g><g fill='#fff' opacity='.8'><circle cx='12' cy='14' r='1'/><circle cx='32' cy='30' r='1'/></g></svg>`);
    const tree = p.tree === 'tree'
        ? `<ellipse cx='23' cy='54' rx='17' ry='5' fill='rgba(0,0,0,.25)'/><rect x='19' y='38' width='8' height='16' rx='2' fill='#6B4A2A'/><circle cx='23' cy='24' r='19' fill='${p.leafDark}'/><circle cx='18' cy='20' r='13' fill='${p.leaf}'/><circle cx='29' cy='26' r='11' fill='${p.leaf}'/><circle cx='15' cy='15' r='4' fill='#fff' opacity='.18'/>`
        : p.tree === 'pine'
            ? `<ellipse cx='23' cy='55' rx='14' ry='4' fill='rgba(0,0,0,.2)'/><rect x='20' y='44' width='6' height='11' fill='#5A3E26'/><path d='M23 2 L38 26 L30 26 L42 46 L4 46 L16 26 L8 26 Z' fill='${p.leaf}'/><path d='M23 2 L38 26 L30 26 L42 46 L23 46 Z' fill='${p.leafDark}'/><path d='M23 2 L30 13 L16 13 Z M14 28 L32 28 L28 33 L18 33 Z M8 44 L38 44 L34 47 L12 47 Z' fill='#fff' opacity='.9'/>`
            : p.tree === 'pillar'
                ? `<ellipse cx='23' cy='55' rx='15' ry='4' fill='rgba(0,0,0,.25)'/><rect x='9' y='48' width='28' height='7' fill='${p.leafDark}'/><rect x='13' y='10' width='20' height='39' fill='${p.leaf}'/><rect x='13' y='10' width='5' height='39' fill='#fff' opacity='.25'/><rect x='27' y='10' width='6' height='39' fill='rgba(0,0,0,.18)'/><rect x='9' y='4' width='28' height='7' fill='${p.leafDark}'/><rect x='9' y='4' width='28' height='2' fill='#F6E7B0'/>`
                : p.tree === 'crag'
                    ? `<ellipse cx='23' cy='54' rx='19' ry='5' fill='rgba(0,0,0,.25)'/><path d='M4 52 L9 22 L19 10 L31 14 L41 30 L43 52 Z' fill='${p.leaf}'/><path d='M23 12 L31 14 L41 30 L43 52 L26 52 Z' fill='${p.leafDark}'/><path d='M10 24 L19 12 L22 20 Z' fill='#fff' opacity='.2'/>`
                    : `<ellipse cx='23' cy='54' rx='18' ry='5' fill='rgba(0,0,0,.25)'/><path d='M5 52 C3 34 12 20 24 20 C37 20 44 34 42 52 Z' fill='${p.leaf}'/><path d='M24 20 C37 20 44 34 42 52 L26 52 Z' fill='${p.leafDark}'/><path d='M12 32 C14 26 19 24 23 24' stroke='#fff' stroke-opacity='.25' stroke-width='3' fill='none'/>`;
    const treeImg = enc(`<svg xmlns='http://www.w3.org/2000/svg' width='46' height='58'>${tree}</svg>`);
    return { groundDots, grass, flower, treeImg };
}

const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
/** 地面を1枚の絵に描く: 土の色むら・道(ふち付きで角が丸い)・水辺・草むらの下地・土地ごとの模様 */
function paint(cv: HTMLCanvasElement, g: Tile[][], pal: Pal, land: number) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * TS * dpr; cv.height = H * TS * dpr;
    const c = cv.getContext('2d'); if (!c) return;
    c.scale(dpr, dpr);
    const r = mulberry(land * 31 + 5);
    const is = (x: number, y: number, f: (t: Tile) => boolean) => g[y]?.[x] !== undefined && f(g[y][x]);
    const m = (v: number) => v * TS + TS / 2;
    const region = (f: (t: Tile) => boolean, w: number, style: string) => {
        // 1回の線で全部描く(重ねて描くと、半透明の所に丸い跡が残る)
        c.strokeStyle = style; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            if (!is(x, y, f)) continue;
            c.moveTo(m(x), m(y)); c.lineTo(m(x) + .01, m(y));
            if (is(x + 1, y, f)) { c.moveTo(m(x), m(y)); c.lineTo(m(x + 1), m(y)); }
            if (is(x, y + 1, f)) { c.moveTo(m(x), m(y)); c.lineTo(m(x), m(y + 1)); }
        }
        c.stroke();
    };
    const each = (f: (t: Tile) => boolean, fn: (x: number, y: number) => void) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (is(x, y, f)) fn(x * TS, y * TS); };
    // 土
    c.fillStyle = pal.ground; c.fillRect(0, 0, W * TS, H * TS);
    for (let i = 0; i < 60; i++) {
        const x = r() * W * TS, y = r() * H * TS, rad = 36 + r() * 90, light = r() < .55;
        const gr = c.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, light ? rgba(pal.dot, .5) : 'rgba(0,0,0,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 1500; i++) {
        const x = r() * W * TS, y = r() * H * TS;
        c.fillStyle = r() < .5 ? rgba(pal.dot, .75) : 'rgba(0,0,0,.08)';
        c.beginPath(); c.ellipse(x, y, .8 + r() * 1.8, .6 + r() * 1.2, 0, 0, Math.PI * 2); c.fill();
    }
    // 土地ごとの地面の模様
    c.lineCap = 'round';
    for (let i = 0; i < 700; i++) {
        const x = r() * W * TS, y = r() * H * TS;
        if (land === 500 || land === 900) { c.strokeStyle = rgba(pal.grassDark, .32); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x - 1.5, y - 5); c.moveTo(x, y); c.lineTo(x + .5, y - 6.5); c.moveTo(x + 3, y); c.lineTo(x + 2, y - 4.5); c.stroke(); }
        else if (land === 700) { c.strokeStyle = 'rgba(120,84,30,.22)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 3.5, x + 18, y); c.stroke(); }
        else if (land === 800) { c.fillStyle = 'rgba(120,160,200,.22)'; c.beginPath(); c.ellipse(x, y, 5 + r() * 9, 1.6 + r() * 2, 0, 0, Math.PI * 2); c.fill(); if (i % 4 === 0) { c.fillStyle = '#fff'; c.fillRect(x + 8, y - 6, 1.6, 1.6); } }
        else { c.strokeStyle = 'rgba(40,60,56,.2)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 5 + r() * 4, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    }
    // 木の下は暗い土
    region(t => t === 'T', TS + 14, 'rgba(0,0,0,.07)');
    // 草むらの下地
    region(t => t === 'g', TS + 8, rgba(pal.grassDark, .28));
    region(t => t === 'g', TS + 1, rgba(pal.grass, .5));
    // 水辺: 岸 → 水 → 光
    const isW = (t: Tile) => t === 'w';
    region(isW, TS + 14, land === 800 ? 'rgba(150,180,205,.55)' : 'rgba(92,70,40,.35)');
    region(isW, TS + 7, land === 800 ? '#DCEBF5' : rgba(pal.path, .9));
    region(isW, TS + 1, pal.water);
    each(isW, (x, y) => {
        if (land === 800) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.1; c.beginPath(); const ax = x + r() * TS, ay = y + r() * TS; c.moveTo(ax, ay); c.lineTo(ax + 10 - r() * 20, ay + 8); c.lineTo(ax + 16 - r() * 30, ay + 15); c.stroke(); }
        else for (let k = 0; k < 2; k++) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; const ax = x + 6 + r() * (TS - 22), ay = y + 8 + r() * (TS - 14); c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + 5, ay - 3, ax + 10, ay); c.stroke(); }
    });
    // 道: ふち → 道 → 明るい芯 → 小石や板の目
    const isP = (t: Tile) => t === '.';
    region(isP, TS + 7, 'rgba(0,0,0,.16)');
    region(isP, TS + 3, pal.pathEdge);
    region(isP, TS - 3, pal.path);
    region(isP, TS - 22, 'rgba(255,255,255,.13)');
    each(isP, (x, y) => {
        if (land === 600) { c.strokeStyle = rgba(pal.pathEdge, .75); c.lineWidth = 1.3; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + 5, y + k * 11.5); c.lineTo(x + TS - 5, y + k * 11.5); c.stroke(); } c.fillStyle = 'rgba(40,24,10,.5)'; c.fillRect(x + 8, y + 5, 2, 2); c.fillRect(x + TS - 10, y + 28, 2, 2); }
        else if (land === 900) { c.strokeStyle = rgba(pal.pathEdge, .7); c.lineWidth = 1.2; c.strokeRect(x + 5, y + 5, TS / 2 - 6, TS / 2 - 6); c.strokeRect(x + TS / 2 + 1, y + TS / 2 + 1, TS / 2 - 6, TS / 2 - 6); }
        else for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? rgba(pal.pathEdge, .6) : 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x + 6 + r() * (TS - 12), y + 6 + r() * (TS - 12), 1.2 + r() * 2.2, 1 + r() * 1.4, r() * 3, 0, Math.PI * 2); c.fill(); }
    });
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
    return { g, start, gym, house, exit, cry, legend, town };
}

const walkable = (t: Tile | undefined) => t !== undefined && t !== 'T' && t !== 'w' && t !== 'B';

function route(g: Tile[][], a: P, b: P): P[] {
    if (!walkable(g[b.y]?.[b.x])) return [];
    const prev = new Map<string, string>(); const q: P[] = [a]; const key = (p: P) => `${p.x},${p.y}`; prev.set(key(a), '');
    while (q.length) {
        const c = q.shift()!;
        if (c.x === b.x && c.y === b.y) break;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            const n = { x: c.x + dx, y: c.y + dy };
            if (!walkable(g[n.y]?.[n.x]) || prev.has(key(n))) continue;
            prev.set(key(n), key(c)); q.push(n);
        }
    }
    if (!prev.has(key(b))) return [];
    const out: P[] = []; let s = key(b);
    while (s && s !== key(a)) { const [x, y] = s.split(',').map(Number); out.unshift({ x, y }); s = prev.get(s)!; }
    return out;
}

const POS_KEY = 'duel:quest:pos:v1';

export default function WalkMap({ land, walker, dests, onEncounter, sfx, hint, paused, target, targetLabel }: {
    target?: Dest['at'] | 'grass';                    // いまの目的地。地図の上に光の柱、画面の外なら端に矢印、「目的地へ歩く」で自分で歩く
    targetLabel?: string;
    paused?: boolean;                                 // 出会いと一騎のあいだは歩かない
    land: number;
    walker: string;                                   // 歩く相棒の絵
    dests: Partial<Record<Dest['at'], Dest>>;
    onEncounter: () => void;                          // 草むらで飛び出したとき(どの子かは呼ぶ側が決める)
    sfx?: (n: string) => void;
    hint?: string;
}) {
    const map = useMemo(() => buildMap(land), [land]);
    const pal = PAL[land] || PAL[500];
    const A = useMemo(() => art(pal), [pal]);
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
    const [VH] = useState(() => Math.round(Math.min(540, Math.max(380, (typeof window === 'undefined' ? 760 : window.innerHeight) * .56))));
    const cv = useRef<HTMLCanvasElement>(null);
    const hold = useRef<number | null>(null);
    useEffect(() => { if (cv.current) paint(cv.current, map.g, pal, land); }, [map, pal, land]);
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

    const stop = () => { walking.current = []; if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } setGoal(null); };
    const tick = useCallback(() => {
        const n = walking.current.shift();
        if (!n || frozen.current) { timer.current = null; setGoal(null); return; }
        const c = posRef.current;
        if (n.x !== c.x) setFace(n.x > c.x ? 1 : -1);
        setPos(n); posRef.current = n; setStepN(s => s + 1);
        const t = map.g[n.y][n.x];
        const d = destAt(n);
        if (d) { stop(); if (!d.locked) sfx?.('draw'); window.setTimeout(() => d.on(), 220); return; }
        if (t === 'g') {
            setRustle(`${n.x},${n.y}`);
            since.current += 1;
            const p = since.current < 2 ? 0 : Math.min(1, .1 + since.current * .035);
            if (since.current >= 10 || Math.random() < p) {
                since.current = 0; stop(); frozen.current = true; setBang(true); sfx?.('swing');
                window.setTimeout(() => { setBang(false); frozen.current = false; onEncounter(); }, 650);
                return;
            }
        }
        timer.current = window.setTimeout(tick, 165);
    }, [map, destAt, onEncounter, sfx]);

    const go = useCallback((b: P) => {
        if (frozen.current || pausedRef.current) return;
        const r = route(map.g, posRef.current, b);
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
    const camY = Math.max(0, Math.min(worldH - VH, pos.y * TS + TS / 2 - VH / 2));
    const tsx = tp ? tp.x * TS + TS / 2 - camX : 0, tsy = tp ? tp.y * TS + TS / 2 - camY : 0;
    const off = !!tp && (tsx < 16 || tsx > vw - 16 || tsy < 16 || tsy > VH - 16);
    const onGrass = map.g[pos.y]?.[pos.x] === 'g';
    const D = (p: P, at: Dest['at']) => ({ p, d: dests[at], at });
    const signs = [D(map.gym, 'gym'), D(map.house, 'house'), D(map.exit, 'exit'), D(map.cry, 'cry'), D(map.legend, 'legend'), D(map.town, 'town')].filter(s => s.d);

    return (
        <div>
            <style>{WM_CSS}</style>
            <div ref={box} data-walkmap style={{ position: 'relative', width: '100%', height: VH, overflow: 'hidden', borderRadius: 18, border: '2px solid rgba(246,200,95,.6)', boxShadow: '0 14px 40px rgba(0,0,0,.55), inset 0 0 0 1px rgba(0,0,0,.4)', background: pal.ground, touchAction: 'manipulation' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, transform: `translate(${-camX}px, ${-camY}px)`, transition: 'transform .165s linear' }}
                    onClick={e => {
                        const rc = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                        const t = { x: Math.floor((e.clientX - rc.left) / TS), y: Math.floor((e.clientY - rc.top) / TS) };
                        if (walkable(map.g[t.y]?.[t.x])) { go(t); return; }
                        // 建物や看板を押したら、その入口まで歩く
                        const near = signs.map(s2 => s2.p).find(q => Math.abs(q.x - t.x) <= 2 && t.y <= q.y && t.y >= q.y - 3);
                        if (near) go(near);
                    }}>
                    <canvas ref={cv} style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, pointerEvents: 'none' }} />
                    {/* 水のきらめき */}
                    {map.g.map((row, y) => row.map((t, x) => t === 'w' && (x * 5 + y * 3) % 3 === 0 ? <span key={`s${x},${y}`} style={{ position: 'absolute', left: x * TS + 10 + (x * 13) % 18, top: y * TS + 12 + (y * 7) % 16, width: 12, height: 2.5, borderRadius: 2, background: '#fff', opacity: 0, animation: `wm-glint ${2.4 + (x % 3) * .7}s ease-in-out ${(x + y) % 5 * .5}s infinite`, pointerEvents: 'none' }} /> : null))}
                    {/* 花・草むら */}
                    {map.g.map((row, y) => row.map((t, x) => t === 'f' ? <div key={`f${x},${y}`} style={{ position: 'absolute', left: x * TS, top: y * TS, width: TS, height: TS, background: A.flower, pointerEvents: 'none' }} />
                        : t === 'g' ? <div key={`g${x},${y}${rustle === `${x},${y}` ? stepN : ''}`} style={{ position: 'absolute', left: x * TS, top: y * TS - 6, width: TS, height: TS + 6, background: A.grass, backgroundSize: `${TS}px ${TS}px`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 6px', scale: (x * 3 + y) % 2 ? '-1 1' : undefined, zIndex: 2 + y * 2 + 1, pointerEvents: 'none', transformOrigin: '50% 100%', animation: rustle === `${x},${y}` ? 'wm-rustle .45s ease-out' : (x * 7 + y * 3) % 5 === 0 ? `wm-sway ${3 + (x % 3)}s ease-in-out ${(y % 4) * .3}s infinite alternate` : undefined }} /> : null))}
                    {/* 木・岩・柱 */}
                    {map.g.map((row, y) => row.map((t, x) => t === 'T' ? <div key={`t${x},${y}`} style={{ position: 'absolute', left: x * TS + ((x * 73 + y * 131) % 3 - 1) * 3, top: y * TS - 16, width: TS, height: TS + 12, background: A.treeImg, backgroundSize: '100% 100%', zIndex: 2 + y * 2, pointerEvents: 'none', transformOrigin: '50% 100%', scale: String(.94 + ((x * 31 + y * 17) % 5) * .07) }} /> : null))}
                    {/* 建物と目的地 */}
                    <Gym p={map.gym} land={land} d={dests.gym} />
                    <House p={map.house} d={dests.house} />
                    <Exit p={map.exit} d={dests.exit} left={map.exit.x === 1} />
                    {dests.town && <TownGate p={map.town} />}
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
                    {/* 歩く相棒 */}
                    <div data-walker style={{ position: 'absolute', left: pos.x * TS - 8, top: pos.y * TS - 24, width: TS + 16, height: TS + 16, zIndex: 3 + pos.y * 2, transition: 'left .165s linear, top .165s linear', pointerEvents: 'none' }}>
                        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 2, height: 12, borderRadius: '50%', background: 'radial-gradient(rgba(0,0,0,.45), transparent 70%)' }} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={walker} alt="" width={TS + 16} height={TS + 16} style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scaleX(${-face})`, animation: stepN % 2 ? 'wm-stepA .165s ease-out' : 'wm-stepB .165s ease-out', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.5))' }} />
                        {map.g[pos.y]?.[pos.x] === 'g' && <div style={{ position: 'absolute', left: 8, bottom: -8, width: TS, height: 24, background: A.grass, backgroundSize: `${TS}px ${TS}px`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 100%' }} />}
                        {bang && <div style={{ position: 'absolute', left: '50%', top: -26, marginLeft: -13, width: 26, height: 30, borderRadius: '50% 50% 50% 4px', background: '#FFF6C8', color: '#B91C1C', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, lineHeight: '30px', textAlign: 'center', boxShadow: '0 3px 8px rgba(0,0,0,.5)', animation: 'wm-bang .3s cubic-bezier(.2,1.6,.4,1) both' }}>!</div>}
                    </div>
                    {/* 目的地の札(いちばん上に) */}
                    {signs.map(s => (
                        <div key={s.at} data-dest={s.at} style={{ position: 'absolute', left: s.p.x * TS + TS / 2, top: s.p.y * TS + (s.at === 'gym' ? -2.6 * TS : s.at === 'house' ? -1.9 * TS : s.at === 'exit' ? -48 : s.at === 'town' ? -1.75 * TS : -30), transform: 'translateX(-50%)', zIndex: 90, pointerEvents: 'none', whiteSpace: 'nowrap', padding: '2px 9px', borderRadius: 99, background: s.d!.locked ? 'rgba(11,9,7,.72)' : s.at === 'legend' ? 'linear-gradient(180deg, #F6C85F, #B8941E)' : 'rgba(11,9,7,.86)', color: s.d!.locked ? 'rgba(255,246,200,.6)' : s.at === 'legend' ? '#2A1F08' : '#FFF8E2', border: `1px solid ${s.d!.locked ? 'rgba(255,246,200,.3)' : s.at === 'cry' ? '#86EFAC' : '#F6C85F'}`, fontSize: 11.5, fontWeight: 900, boxShadow: '0 3px 8px rgba(0,0,0,.45)', animation: s.d!.lit ? 'wm-goal 1.2s ease-in-out infinite' : undefined }}>
                            {s.d!.label}{s.d!.sub && <span style={{ fontWeight: 700, opacity: .75, marginLeft: 5 }}>{s.d!.sub}</span>}
                        </div>
                    ))}
                </div>
                <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 95, overflow: 'hidden' }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: '-60%', top: `${8 + i * 30}%`, width: '70%', height: '34%', borderRadius: '50%', background: 'radial-gradient(rgba(10,20,40,.2), transparent 68%)', filter: 'blur(10px)', animation: `wm-cloud ${46 + i * 17}s linear ${-i * 21}s infinite` }} />)}
                    <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 46px rgba(0,0,0,.4), inset 0 -30px 40px -20px rgba(0,0,0,.25)', borderRadius: 16 }} />
                </div>
                {/* 方角(小さな地図) */}
                <MiniMap map={map} pos={pos} pal={pal} tp={tp} />
                {tp && off && !(target === 'grass' && onGrass) && (() => {
                    const cx2 = Math.max(30, Math.min(vw - 30, tsx)), cy2 = Math.max(34, Math.min(VH - 34, tsy));
                    const ang = Math.atan2(tsy - VH / 2, tsx - vw / 2) * 180 / Math.PI + 90;
                    return (
                        <div data-arrow style={{ position: 'absolute', left: cx2, top: cy2, transform: 'translate(-50%, -50%)', zIndex: 101, pointerEvents: 'none', textAlign: 'center' }}>
                            <div style={{ width: 40, height: 40, margin: '0 auto', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF6C8, #F6C85F 55%, #8A6A1C)', border: '2px solid #3A2A10', boxShadow: '0 0 16px rgba(246,200,95,.9), 0 4px 10px rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'wm-goal 1s ease-in-out infinite' }}>
                                <svg width={20} height={20} viewBox="0 0 20 20" style={{ transform: `rotate(${ang}deg)` }}><path d="M10 2 L18 16 L10 12 L2 16 Z" fill="#2A1F08" /></svg>
                            </div>
                            {targetLabel && <div style={{ marginTop: 3, padding: '1px 8px', borderRadius: 99, background: 'rgba(11,9,7,.86)', color: '#FFF6C8', fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap' }}>{targetLabel}</div>}
                        </div>
                    );
                })()}
                {hint && <div style={{ position: 'absolute', left: 10, right: 92, bottom: 10, padding: '6px 10px', borderRadius: 10, background: 'rgba(11,9,7,.78)', color: '#FFF8E2', fontSize: 12, fontWeight: 700, lineHeight: 1.5, pointerEvents: 'none', zIndex: 100 }}>{hint}</div>}
            </div>
            {/* 十字キー */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, margin: '8px 0 10px' }}>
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
            </div>
        </div>
    );
}

function MiniMap({ map, pos, pal, tp }: { map: ReturnType<typeof buildMap>; pos: P; pal: Pal; tp?: P | null }) {
    const s = 4;
    const col = (t: Tile) => t === '.' ? pal.path : t === 'g' ? pal.grass : t === 'T' ? pal.leafDark : t === 'w' ? pal.water : t === 'B' ? '#8A6A1C' : pal.ground;
    return (
        <div aria-hidden style={{ position: 'absolute', right: 8, bottom: 8, width: W * s + 4, height: H * s + 4, padding: 2, borderRadius: 6, background: 'rgba(11,9,7,.7)', zIndex: 100, pointerEvents: 'none' }}>
            <svg width={W * s} height={H * s} style={{ display: 'block', opacity: .9 }}>
                {map.g.map((row, y) => row.map((t, x) => <rect key={`${x},${y}`} x={x * s} y={y * s} width={s} height={s} fill={col(t)} />))}
                {[map.gym, map.house, map.exit, map.town].map((p, i) => <rect key={i} x={p.x * s - 1} y={p.y * s - 1} width={s + 2} height={s + 2} fill="#F6C85F" />)}
                {tp && <circle cx={tp.x * s + s / 2} cy={tp.y * s + s / 2} r={4.5} fill="none" stroke="#FFF6C8" strokeWidth={1.6}><animate attributeName="r" values="3;7;3" dur="1.2s" repeatCount="indefinite" /></circle>}
                <circle cx={pos.x * s + s / 2} cy={pos.y * s + s / 2} r={3} fill="#EF4444" stroke="#fff" strokeWidth={1} />
            </svg>
        </div>
    );
}

const abs = (p: P, w: number, h: number, dy = 0): React.CSSProperties => ({ position: 'absolute', left: p.x * TS + TS / 2 - w / 2, top: p.y * TS + TS - h + dy, width: w, height: h, zIndex: 2 + p.y * 2, pointerEvents: 'none' });

function Gym({ p, land, d }: { p: P; land: number; d?: Dest }) {
    const badge: Record<number, string> = { 500: '森', 600: '港', 700: '塔', 800: '峠', 900: '城' };
    const roof = land === 800 ? '#5B7FA0' : land === 600 ? '#2F6E96' : land === 700 ? '#B4532A' : land === 900 ? '#B8941E' : '#C2410C';
    return (
        <svg style={abs(p, TS * 5, TS * 3)} viewBox="0 0 230 138" aria-hidden>
            <ellipse cx="115" cy="134" rx="108" ry="6" fill="rgba(0,0,0,.25)" />
            <rect x="12" y="54" width="206" height="80" fill="#F3EAD3" stroke="#8A6A1C" strokeWidth="2" />
            <rect x="12" y="54" width="206" height="10" fill="rgba(0,0,0,.08)" />
            <path d="M2 58 L115 6 L228 58 Z" fill={roof} stroke="#3A2A10" strokeWidth="2" />
            <path d="M115 6 L228 58 L115 58 Z" fill="rgba(0,0,0,.15)" />
            {land === 800 && <path d="M8 56 L115 8 L222 56 L200 50 L115 14 L30 50 Z" fill="#fff" opacity=".9" />}
            <circle cx="115" cy="36" r="14" fill="#F6C85F" stroke="#3A2A10" strokeWidth="2" />
            <text x="115" y="42" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2A1F08" fontFamily="serif">{badge[land] || '森'}</text>
            {[30, 64, 152, 186].map(x => <rect key={x} x={x} y="72" width="18" height="22" fill="#7CB8D8" stroke="#8A6A1C" strokeWidth="1.5" />)}
            <rect x="96" y="84" width="38" height="50" rx="3" fill={d?.locked ? '#3A2A10' : '#6B4A2A'} stroke="#3A2A10" strokeWidth="2" />
            <rect x="96" y="84" width="38" height="50" rx="3" fill="url(#gl)" opacity={d?.locked ? 0 : .6} />
            <defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6C85F" /><stop offset="1" stopColor="transparent" /></linearGradient></defs>
            <text x="115" y="72" textAnchor="middle" fontSize="11" fontWeight="900" fill="#8A6A1C" letterSpacing="3">GYM</text>
        </svg>
    );
}
function House({ p, d }: { p: P; d?: Dest }) {
    return (
        <svg style={abs(p, TS * 3, TS * 2.2)} viewBox="0 0 138 101" aria-hidden>
            <ellipse cx="69" cy="98" rx="64" ry="4" fill="rgba(0,0,0,.22)" />
            <rect x="12" y="44" width="114" height="54" fill="#F7EED6" stroke="#8A6A1C" strokeWidth="2" />
            <path d="M4 48 L69 8 L134 48 Z" fill="#9A3412" stroke="#3A2A10" strokeWidth="2" />
            <rect x="24" y="58" width="20" height="18" fill="#9BD0EA" stroke="#8A6A1C" strokeWidth="1.5" />
            <rect x="56" y="62" width="26" height="36" fill="#6B4A2A" stroke="#3A2A10" strokeWidth="1.5" />
            <rect x="98" y="60" width="16" height="22" rx="2" fill="#7F1D1D" />
            {d?.lit && <g><rect x="94" y="48" width="24" height="16" fill="#FFFDF2" stroke="#8A6A1C" /><path d="M94 48 L106 58 L118 48" fill="none" stroke="#8A6A1C" /><circle cx="106" cy="58" r="3" fill="#B91C1C" /></g>}
        </svg>
    );
}
/** 町の門: 石の柱2本と、瓦の屋根、金の看板。くぐると町 */
function TownGate({ p }: { p: P }) {
    return (
        <svg style={{ ...abs(p, TS * 2.4, TS * 1.9), zIndex: 3 + p.y * 2 }} viewBox="0 0 110 87" aria-hidden>
            <ellipse cx="55" cy="84" rx="50" ry="4" fill="rgba(0,0,0,.25)" />
            <rect x="10" y="30" width="16" height="54" rx="2" fill="#D9CDB0" stroke="#3A2A10" strokeWidth="2" />
            <rect x="84" y="30" width="16" height="54" rx="2" fill="#D9CDB0" stroke="#3A2A10" strokeWidth="2" />
            <rect x="10" y="44" width="16" height="4" fill="rgba(0,0,0,.14)" /><rect x="84" y="44" width="16" height="4" fill="rgba(0,0,0,.14)" />
            <rect x="10" y="62" width="16" height="4" fill="rgba(0,0,0,.14)" /><rect x="84" y="62" width="16" height="4" fill="rgba(0,0,0,.14)" />
            <rect x="26" y="40" width="58" height="44" fill="rgba(42,31,8,.5)" />
            <rect x="26" y="40" width="58" height="44" fill="url(#tg)" />
            <path d="M0 30 Q55 -2 110 30 L100 34 Q55 12 10 34 Z" fill="#1F5F4A" stroke="#3A2A10" strokeWidth="2" />
            <path d="M55 12 Q82 16 100 34 L110 30 Q84 8 55 4 Z" fill="rgba(0,0,0,.18)" />
            <rect x="30" y="24" width="50" height="15" rx="3" fill="#F6C85F" stroke="#3A2A10" strokeWidth="2" />
            <text x="55" y="35.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#2A1F08" fontFamily="serif" letterSpacing="2">TOWN</text>
            <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6C8" stopOpacity=".75" /><stop offset="1" stopColor="#F6C85F" stopOpacity=".1" /></linearGradient></defs>
        </svg>
    );
}
function Exit({ p, d, left }: { p: P; d?: Dest; left: boolean }) {
    return (
        <svg style={abs(p, TS, TS * 1.4)} viewBox="0 0 46 64" aria-hidden>
            <rect x="21" y="20" width="4" height="44" fill="#6B4A2A" />
            <path d={left ? 'M4 10 L12 2 L42 2 L42 18 L12 18 Z' : 'M4 2 L34 2 L42 10 L34 18 L4 18 Z'} fill={d?.locked ? '#57534E' : '#B8941E'} stroke="#3A2A10" strokeWidth="1.5" />
            <path d={left ? 'M26 6 L18 10 L26 14' : 'M20 6 L28 10 L20 14'} stroke="#FFF6C8" strokeWidth="2.4" fill="none" />
        </svg>
    );
}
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
