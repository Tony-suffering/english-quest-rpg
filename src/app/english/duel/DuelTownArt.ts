/**
 * カード対戦(単語パック)の街のドット絵。絵のファイルは使わず、ここで1ドットずつ描く。
 * 本人(2026-11-30)「ドットアートを作るなら最高品質に。わざと2Dにしているんだから、質が最高でないと3Dでいいじゃんとなる。超精密に」
 *   - 1マス32ドット、20×13マス = 640×416 ドット
 *   - 光は左上から。色は段(ramp)で持ち、段の境目は網点(Bayer)でつなぐ。物には輪郭線と落ち影
 *   - 動くもの(水面・煙・旗・蝶・灯り・住人)は 8コマ。コマは先に全部描いておく
 * iwasaki とトニオラボで同じファイルを置く。
 */

export const TILE = 32, COLS = 20, ROWS = 13, TW = COLS * TILE, TH = ROWS * TILE, FRAMES = 8;
export const HERO_W = 20, HERO_H = 28;

// 街の地図。T=木 g=草 p=道 w=池 #=建物(通れない)
export const MAP = [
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
export const walk = (x: number, y: number) => y >= 0 && y < ROWS && x >= 0 && x < COLS && MAP[y][x] === 'p';

// ── 色と点 ──
type RGB = [number, number, number];
const cache = new Map<string, RGB>();
export const rgb = (h: string): RGB => { let c = cache.get(h); if (!c) { const n = parseInt(h.slice(1), 16); c = [n >> 16, (n >> 8) & 255, n & 255]; cache.set(h, c); } return c; };
export const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v;
/** 0〜1 の、位置で決まる乱数 */
export const h2 = (x: number, y: number, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** なめらかな乱数(大きな むら に使う) */
export const vnoise = (x: number, y: number, sc: number, s = 0) => {
    const fx = x / sc, fy = y / sc, xi = Math.floor(fx), yi = Math.floor(fy);
    const u = fx - xi, v = fy - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
/** 段の中から1色。境目は網点でつなぐ */
export const tone = (ramp: string[], v: number, x: number, y: number, spread = 0.6) => ramp[clamp(Math.floor(v + (bay(x, y) - 0.5) * spread), 0, ramp.length - 1)];
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

export class Layer {
    d: Uint8ClampedArray;
    constructor(public w: number, public h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
    px(x: number, y: number, col: string, a = 1) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
        const i = (y * this.w + x) * 4, c = rgb(col), d = this.d;
        if (a >= 1 || d[i + 3] === 0) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a >= 1 ? 255 : Math.round(a * 255); return; }
        d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; d[i + 3] = Math.max(d[i + 3], Math.round(a * 255));
    }
    rect(x: number, y: number, w: number, h: number, col: string, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, col, a); }
    ell(cx: number, cy: number, rx: number, ry: number, col: string, a = 1) {
        for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1) this.px(x, y, col, a); }
    }
    line(x0: number, y0: number, x1: number, y1: number, col: string) {
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
        for (; ;) { this.px(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    }
    has(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 200; }
    /** 絵のふちに1ドットの輪郭線を足す */
    outline(col: string) {
        const add: number[] = [];
        for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) add.push(x, y);
        for (let i = 0; i < add.length; i += 2) this.px(add[i], add[i + 1], col);
        return this;
    }
    /** 文字で描いた小さな絵を置く。pal に無い文字は透明 */
    art(x: number, y: number, rows: string[], pal: Record<string, string>) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) this.px(x + i, y + j, c); } }); }
    stamp(dst: Layer, dx: number, dy: number) {
        dx = Math.round(dx); dy = Math.round(dy);
        for (let y = 0; y < this.h; y++) { const ty = y + dy; if (ty < 0 || ty >= dst.h) continue;
            for (let x = 0; x < this.w; x++) { const tx = x + dx; if (tx < 0 || tx >= dst.w) continue;
                const i = (y * this.w + x) * 4, a = this.d[i + 3]; if (!a) continue;
                const o = (ty * dst.w + tx) * 4, s = this.d, t = dst.d;
                if (a === 255 || t[o + 3] === 0) { t[o] = s[i]; t[o + 1] = s[i + 1]; t[o + 2] = s[i + 2]; t[o + 3] = a; }
                else { const f = a / 255; t[o] += (s[i] - t[o]) * f; t[o + 1] += (s[i + 1] - t[o + 1]) * f; t[o + 2] += (s[i + 2] - t[o + 2]) * f; t[o + 3] = Math.max(t[o + 3], a); }
            } }
    }
    clone() { const l = new Layer(this.w, this.h); l.d.set(this.d); return l; }
    canvas() { const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h; cv.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(this.d), this.w, this.h), 0, 0); return cv; }
}

// ── 色の段(暗 → 明) ──
export const OUT = '#231a26';
export const GRASS = ['#479447', '#55a34f', '#64b158', '#76c063', '#8bcf70'];
export const DEEP = ['#225a38', '#2a6a3f', '#337a47', '#3d8a4f'];
export const LEAF = ['#1c4b36', '#27693f', '#38894a', '#5aab55', '#8fd06a'];
const LEAF2 = ['#2b5a2c', '#3f7a34', '#5c9b3c', '#84bb4a', '#b8dc6a'];
const PINE = ['#143c36', '#1d5544', '#2a7152', '#3f8f5e', '#62ad6c'];
const BLOSSOM = ['#8a3a5e', '#b8527a', '#dd7fa0', '#f3a9c0', '#fbd7e2'];
export const WOOD = ['#3f2718', '#5e3c22', '#80552f', '#a97841', '#cfa35e'];
export const STONE = ['#4c4a5a', '#6b6979', '#8e8c99', '#b3b1ba', '#d8d6da'];
const COBBLE = ['#bda477', '#ccb588', '#d9c699', '#e5d5ab'];
const WATER = ['#2b74ad', '#3a8fc6', '#52aadb', '#7cc9ea', '#b4e6f5'];
export const PLASTER = ['#b39c7e', '#d3bf9c', '#eadab9', '#f8eed5'];
export const DIRT = ['#a9844f', '#bd9a63', '#cfae78', '#dcc08d'];
export const R_RED = ['#5a1422', '#861e2e', '#b02f3c', '#d4544e', '#ee8a6c'];
export const R_BLUE = ['#1b2c5a', '#264485', '#3665b0', '#5a8ed6', '#93bff0'];
export const R_GOLD = ['#6a3d10', '#955e1b', '#c1852b', '#e3b04e', '#f6da8a'];
export const R_PURPLE = ['#2b1b4c', '#443078', '#6548a6', '#8b6ece', '#b8a2e8'];
export const CLOTH = ['#7a1626', '#a8243a', '#cf3d4c', '#ea6a66'];
export const GOLD = ['#8a5a12', '#c4882a', '#e9b84e', '#fbe08c'];
export const IRON = ['#2c2733', '#453f50', '#6a6377'];

// ── 地面 ──
function pathMask(): Uint8Array {
    const m = new Uint8Array(TW * TH);
    for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) if (walk(tx, ty)) {
        const up = !walk(tx, ty - 1), dn = !walk(tx, ty + 1), lf = !walk(tx - 1, ty), rt = !walk(tx + 1, ty);
        for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) {
            const x = tx * TILE + i, y = ty * TILE + j;
            // ふちは、まっすぐ切らずに少し食い込ませる
            if (up && j < 1 + Math.floor(vnoise(x, ty * 7, 5, 31) * 3)) continue;
            if (dn && TILE - 1 - j < 1 + Math.floor(vnoise(x, ty * 7 + 3, 5, 32) * 3)) continue;
            if (lf && i < 1 + Math.floor(vnoise(tx * 7, y, 5, 33) * 3)) continue;
            if (rt && TILE - 1 - i < 1 + Math.floor(vnoise(tx * 7 + 3, y, 5, 34) * 3)) continue;
            // 外向きの角は丸める
            const cx = (lf && i < 7) ? 7 - i : (rt && i > TILE - 8) ? i - (TILE - 8) : 0, cy = (up && j < 7) ? 7 - j : (dn && j > TILE - 8) ? j - (TILE - 8) : 0;
            if (cx && cy && cx * cx + cy * cy > 46) continue;
            m[y * TW + x] = 1;
        }
    }
    return m;
}
function ground(l: Layer, path: Uint8Array) {
    const isP = (x: number, y: number) => x >= 0 && y >= 0 && x < TW && y < TH && path[y * TW + x] === 1;
    // 草。大きなむら + 小さなむら
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
        const inset = Math.min(x - TILE, TW - TILE - 1 - x, y - TILE, TH - TILE - 1 - y);
        const edge = inset < vnoise(x, y, 11, 90) * 16 - 4 + (bay(x, y) - 0.5) * 5;
        const n = vnoise(x, y, 60, 1) * 0.55 + vnoise(x, y, 18, 2) * 0.45;
        l.px(x, y, edge ? tone(DEEP, n * 4.6 - 0.4, x, y, 1) : tone(GRASS, n * 5.6 - 0.5, x, y, 0.9));
    }
    // 石畳。石は、ばらけた点にいちばん近い所どうしで1枚になる
    const kind = new Int8Array(TW * TH).fill(-1);
    const CX = 10, CY = 8;
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (isP(x, y)) {
        const gx = Math.floor(x / CX), gy = Math.floor(y / CY); let d1 = 1e9, d2 = 1e9, id = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
            const cx = gx + i, cy = gy + j, px = cx * CX + 1 + h2(cx, cy, 5) * (CX - 2) + ((cy & 1) ? CX / 2 : 0), py = cy * CY + 1 + h2(cx, cy, 6) * (CY - 2);
            const dx = x - px, dy = (y - py) * 1.25, d = Math.sqrt(dx * dx + dy * dy);
            if (d < d1) { d2 = d1; d1 = d; id = Math.floor(h2(cx, cy, 7) * 100); } else if (d < d2) d2 = d;
        }
        kind[y * TW + x] = d2 - d1 < 1.25 ? 0 : 1 + (id % 4);
    }
    const K = (x: number, y: number) => (x < 0 || y < 0 || x >= TW || y >= TH) ? -1 : kind[y * TW + x];
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
        const k = K(x, y); if (k < 0) continue;
        const rim = !isP(x - 1, y) || !isP(x + 1, y) || !isP(x, y - 1) || !isP(x, y + 1);
        if (rim) { l.px(x, y, h2(x, y, 8) < 0.5 ? '#8b7650' : '#7a6644'); continue; }
        if (k === 0) { l.px(x, y, h2(x, y, 9) < 0.06 ? '#6d9a4c' : '#9a845c'); continue; }
        const wear = vnoise(x, y, 40, 11);            // 道のまん中ほど、踏まれて明るい
        let c = COBBLE[clamp(k - 1 + (wear > 0.62 ? 1 : 0), 0, 3)];
        if (K(x, y - 1) === 0 || K(x - 1, y) === 0) c = '#f1e6c2';
        else if (K(x, y + 1) === 0 || K(x + 1, y) === 0) c = '#a8915f';
        else if (h2(x, y, 10) < 0.035) c = '#b79f72';
        l.px(x, y, c);
    }
    // 道のきわの草は濃く(草が道にかぶさる)
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (!isP(x, y) && MAP[y >> 5][x >> 5] !== 'T') {
        const n1 = isP(x - 1, y) || isP(x + 1, y) || isP(x, y - 1) || isP(x, y + 1);
        const n2 = isP(x - 2, y) || isP(x + 2, y) || isP(x, y - 2) || isP(x, y + 2);
        if (n1 && h2(x, y, 12) < 0.85) l.px(x, y, isP(x, y - 1) ? '#357a40' : '#3f8a45');
        else if (n2 && h2(x, y, 13) < 0.4) l.px(x, y, '#479447');
    }
}
/** 草むら・花・小石 */
function meadow(l: Layer, path: Uint8Array, blocked: (x: number, y: number) => boolean) {
    const r = rng(2026);
    const free = (x: number, y: number) => x > 34 && y > 34 && x < TW - 34 && y < TH - 34 && !path[y * TW + x] && !path[(y + 2) * TW + x] && !path[(y - 2) * TW + x] && !path[y * TW + x + 2] && !path[y * TW + x - 2] && !blocked(x, y);
    for (let i = 0; i < 2600; i++) {
        const x = Math.floor(r() * TW), y = Math.floor(r() * TH), k = r();
        if (!free(x, y)) continue;
        if (k < 0.5) { l.px(x, y - 1, GRASS[4]); l.px(x - 1, y, GRASS[4]); l.px(x + 1, y, GRASS[3]); l.px(x, y + 1, GRASS[0]); l.px(x + 1, y + 1, GRASS[0]); }          // 明るい葉先
        else if (k < 0.78) { l.px(x, y, GRASS[0]); l.px(x + 1, y - 1, GRASS[0]); l.px(x - 1, y - 1, GRASS[0]); l.px(x, y - 2, '#3f8a45'); }                                  // 濃い株
        else if (k < 0.9) {                                                                                                                                                     // 花
            const col = [['#ffffff', '#f6d04a'], ['#f7a8c4', '#fff3b0'], ['#f6d04a', '#e8842c'], ['#b9a2ea', '#fff3b0'], ['#f06a5e', '#ffe08a']][Math.floor(r() * 5)];
            l.px(x, y + 2, '#2f7a3f'); l.px(x, y + 3, '#2f7a3f'); l.px(x + 1, y + 2, '#55a34f');
            l.px(x, y, col[0]); l.px(x - 1, y + 1, col[0]); l.px(x + 1, y + 1, col[0]); l.px(x, y + 2, col[0]); l.px(x, y + 1, col[1]);
        }
        else if (k < 0.95) { l.px(x, y, '#3d8a4f'); l.px(x + 1, y, '#3d8a4f'); l.px(x, y + 1, '#2a6a3f'); l.px(x + 2, y + 1, '#3d8a4f'); l.px(x + 1, y - 1, '#8bcf70'); }     // クローバー
        else { l.rect(x, y, 3, 2, STONE[3]); l.px(x, y, STONE[4]); l.px(x + 1, y, STONE[4]); l.px(x + 2, y + 1, STONE[1]); l.px(x, y + 2, '#3f8a45'); l.px(x + 1, y + 2, '#3f8a45'); l.px(x + 2, y + 2, '#3f8a45'); }   // 小石
    }
}

// ── 池 ──
const PONDS: [number, number, number][] = [[7 * TILE, 9 * TILE - 3, 1], [13 * TILE, 9 * TILE - 3, 2]];
const pondR = (th: number, s: number) => 25 * (1 + 0.07 * Math.sin(3 * th + s) + 0.045 * Math.sin(5 * th + s * 2.3));
function pond(l: Layer, cx: number, cy: number, s: number) {
    for (let y = cy - 40; y <= cy + 40; y++) for (let x = cx - 40; x <= cx + 40; x++) {
        const dx = x - cx, dy = (y - cy) * 1.08, d = Math.sqrt(dx * dx + dy * dy), th = Math.atan2(dy, dx), r = pondR(th, s);
        if (d > r + 7) continue;
        if (d > r + 6) { if (h2(x, y, 20) < 0.8) l.px(x, y, '#357a40'); continue; }
        if (d > r) {                                   // ふちの石
            const seg = Math.floor((th + Math.PI) / (Math.PI * 2) * 22), f = ((th + Math.PI) / (Math.PI * 2) * 22) % 1;
            const base = 1 + Math.floor(h2(seg, s, 21) * 3);
            let c = STONE[base];
            if (f < 0.1 || d > r + 5.2) c = STONE[0];
            else if (d < r + 1) c = STONE[Math.max(0, base - 1)];
            else if (dx + dy < 0 && d > r + 3.4) c = STONE[Math.min(4, base + 1)];
            l.px(x, y, c); continue;
        }
        const depth = 1 - d / r;
        let v = depth < 0.1 ? 3.2 : depth < 0.28 ? 2.4 : depth < 0.55 ? 1.5 : 0.6;
        if (d > r - 5 && dx + dy < -6) v -= 1.2;       // 左上のふちが落とす影
        l.px(x, y, tone(WATER, v, x, y, 1));
    }
    // 睡蓮
    const pads: [number, number, boolean][] = s === 1 ? [[9, 8, true], [-12, 11, false], [14, -4, false]] : [[-10, 7, true], [10, 12, false], [-14, -6, false]];
    for (const [ox, oy, fl] of pads) {
        const X = cx + ox, Y = cy + oy;
        l.ell(X + 1, Y + 1, 4.2, 2.8, WATER[0], 0.7); l.ell(X, Y, 4.2, 2.8, '#2f7a3f'); l.ell(X - 0.5, Y - 0.5, 3, 1.8, '#4fa35a'); l.px(X - 2, Y - 1, '#7cc97f'); l.px(X - 1, Y - 2, '#7cc97f'); l.px(X + 2, Y, WATER[1]); l.px(X + 3, Y, WATER[1]);
        if (fl) { l.px(X, Y - 1, '#fbd7e2'); l.px(X - 1, Y, '#f3a9c0'); l.px(X + 1, Y, '#f3a9c0'); l.px(X, Y, '#f6d04a'); l.px(X, Y + 1, '#dd7fa0'); }
    }
    // 葦
    const rx = cx + (s === 1 ? -22 : 20), ry = cy + 6;
    for (let k = 0; k < 5; k++) { const x = rx + k * 2 - (k & 1), hgt = 9 + ((k * 5) % 6); for (let j = 0; j < hgt; j++) l.px(x + (j > hgt - 3 && k % 2 ? 1 : 0), ry - j, j % 3 === 2 ? '#3f8a45' : '#27693f'); if (k % 2 === 0) { l.rect(x, ry - hgt - 3, 1, 4, '#6b4222'); l.px(x, ry - hgt - 4, '#8a5a2e'); } }
}
function pondAnim(l: Layer, cx: number, cy: number, s: number, f: number) {
    // 水面の光。横に短い線が、ゆっくり流れる
    for (let k = 0; k < 9; k++) {
        const ph = (f / FRAMES + h2(k, s, 40)) % 1, bx = cx - 18 + h2(k, s, 41) * 36, by = cy - 16 + h2(k, s, 42) * 32;
        const x = Math.round(bx + ph * 5), y = Math.round(by), len = ph < 0.25 || ph > 0.75 ? 2 : 4;
        const dx = x - cx, dy = (y - cy) * 1.08; if (Math.sqrt(dx * dx + dy * dy) > 19) continue;
        for (let i = 0; i < len; i++) l.px(x + i, y, WATER[4], ph > 0.3 && ph < 0.7 ? 0.95 : 0.55);
        if (len === 4) l.px(x + 1, y - 1, '#ffffff', 0.8);
    }
    // 鯉。小さな輪を描いて泳ぐ
    const a = (f / FRAMES) * Math.PI * 2 * (s === 1 ? 1 : -1) + s, kx = Math.round(cx + Math.cos(a) * 9 - 2), ky = Math.round(cy - 3 + Math.sin(a) * 6), dir = Math.sin(a) * (s === 1 ? 1 : -1) > 0 ? -1 : 1;
    const body = s === 1 ? '#f0803a' : '#f4f1e8', spot = s === 1 ? '#fff3e0' : '#e0452f';
    l.rect(kx, ky, 5, 2, body); l.px(kx + 2, ky, spot); l.px(kx + (dir > 0 ? 4 : 0), ky + 1, spot); l.px(kx + (dir > 0 ? -1 : 5), ky - (f & 1), body); l.px(kx + (dir > 0 ? -1 : 5), ky + 1 + (f & 1), body); l.px(kx + (dir > 0 ? 4 : 0), ky, '#231a26');
    l.px(kx + (dir > 0 ? -3 : 7), ky + 1, WATER[4], 0.6);
}

// ── 木・やぶ ──
const treeCache = new Map<string, Layer>();
export function treeSprite(kind: number, seed: number): Layer {
    const key = `${kind}:${seed}`; const hit = treeCache.get(key); if (hit) return hit;
    const l = new Layer(48, 58), r = rng(seed * 97 + 13);
    // 幹
    for (let y = 30; y < 55; y++) { const fl = y > 50 ? y - 50 : 0; for (let x = 21 - fl; x <= 26 + fl; x++) l.px(x, y, x < 23 - fl / 2 ? WOOD[3] : x > 25 ? WOOD[0] : WOOD[1]); }
    l.px(24, 42, WOOD[0]); l.px(24, 43, WOOD[0]); l.px(23, 47, WOOD[0]); l.px(25, 38, WOOD[2]); l.px(22, 39, WOOD[4]); l.px(22, 44, WOOD[4]);
    if (kind === 2) {                                  // 針葉樹。段を重ねる
        for (let t = 3; t >= 0; t--) {
            const top = 1 + t * 9, hgt = 17, mw = 9 + t * 3.6;
            for (let yy = 0; yy < hgt; yy++) { const hw = Math.round((yy + 1) / hgt * mw);
                for (let x = 24 - hw; x <= 24 + hw; x++) {
                    if (yy === hgt - 1 && ((x + t) % 4 === 0)) continue;
                    const rel = (x - 24) / (hw + 0.01); let v = rel < -0.45 ? 3.3 : rel < 0.1 ? 2.4 : rel < 0.55 ? 1.5 : 0.6;
                    if (yy > hgt - 4) v -= 1; if (yy < 3) v += 0.6; v += (h2(x, top + yy, seed) - 0.5) * 0.9;
                    l.px(x, top + yy, PINE[clamp(Math.round(v), 0, 4)]);
                } }
        }
        l.outline(OUT); treeCache.set(key, l); return l;
    }
    const ramp = kind === 1 ? LEAF2 : kind === 3 ? BLOSSOM : LEAF;
    const cl: [number, number, number][] = [[24, 21, 14], [14, 26, 10], [34, 26, 10], [18, 13, 9], [31, 12, 9], [24, 30, 11], [9, 20, 6], [39, 19, 6]];
    for (const c of cl) { c[0] += (r() - 0.5) * 3; c[1] += (r() - 0.5) * 3; c[2] += (r() - 0.5) * 1.6; }
    for (let y = 0; y < 44; y++) for (let x = 0; x < 48; x++) {
        let bz = -1e9, nx = 0, ny = 0, nz = 0;
        for (const [cx, cy, cr] of cl) { const dx = x - cx, dy = y - cy, q = cr * cr - dx * dx - dy * dy; if (q < 0) continue; const z = Math.sqrt(q) + cy * 0.42; if (z > bz) { bz = z; nx = dx / cr; ny = dy / cr; nz = Math.sqrt(q) / cr; } }
        if (bz < -1e8) continue;
        let lum = -nx * 0.46 - ny * 0.62 + nz * 0.34 + (vnoise(x, y, 2.6, seed + 50) - 0.5) * 0.62 + (y < 16 ? 0.12 : y > 30 ? -0.16 : 0);
        if (nz < 0.3) lum -= 0.18;
        l.px(x, y, ramp[lum < -0.24 ? 0 : lum < 0.1 ? 1 : lum < 0.44 ? 2 : lum < 0.74 ? 3 : 4]);
    }
    if (kind === 1) for (let i = 0; i < 6; i++) { const x = 10 + Math.floor(r() * 28), y = 12 + Math.floor(r() * 22); if (l.has(x, y) && l.has(x + 1, y + 1)) { l.px(x, y, '#e0452f'); l.px(x + 1, y, '#b82f2a'); l.px(x, y - 1, '#f58a6c'); } }   // 実
    l.outline(OUT); treeCache.set(key, l); return l;
}
export function bush(seed: number, flower?: string): Layer {
    const l = new Layer(22, 16), r = rng(seed * 31 + 5);
    const cl: [number, number, number][] = [[7, 9, 5.5], [14, 9, 5.5], [10.5, 6.5, 5.5]];
    for (let y = 0; y < 15; y++) for (let x = 0; x < 22; x++) {
        let bz = -1e9, nx = 0, ny = 0, nz = 0;
        for (const [cx, cy, cr] of cl) { const dx = x - cx, dy = y - cy, q = cr * cr - dx * dx - dy * dy; if (q < 0) continue; const z = Math.sqrt(q) + cy * 0.4; if (z > bz) { bz = z; nx = dx / cr; ny = dy / cr; nz = Math.sqrt(q) / cr; } }
        if (bz < -1e8) continue;
        const lum = -nx * 0.46 - ny * 0.62 + nz * 0.34 + (h2(x, y, seed) - 0.5) * 0.5;
        l.px(x, y, LEAF[lum < -0.2 ? 0 : lum < 0.12 ? 1 : lum < 0.5 ? 2 : lum < 0.8 ? 3 : 4]);
    }
    if (flower) for (let i = 0; i < 7; i++) { const x = 3 + Math.floor(r() * 16), y = 3 + Math.floor(r() * 9); if (l.has(x, y)) { l.px(x, y, flower); l.px(x + 1, y, flower); l.px(x, y - 1, '#ffffff'); } }
    return l.outline(OUT);
}

// ── 建物 ──
const ICONS: Record<string, string[]> = {
    // 依頼所: 札と剣
    duel: ['..gggggg..', '.gwwwwwwg.', '.gwrwwrwg.', '.gwwrrwwg.', '.gwwrrwwg.', '.gwrwwrwg.', '.gwwwwwwg.', '..gggggg..'],
    // 図鑑: 開いた本
    zukan: ['..........', '.ww....ww.', 'wwwwwwwwww', 'wkkwwwwkkw', 'wwwwwwwwww', 'wkkwwwwkkw', 'wwwwggwwww', '.bbbbbbbb.'],
    // 印刷室: 星
    daily: ['....gg....', '....gg....', 'gggggggggg', '.gggggggg.', '..gggggg..', '.ggg..ggg.', '.gg....gg.', '..........'],
    // 物語と鞄: 羽ペン
    record: ['.......ww.', '.....wwww.', '....wwww..', '...wwww...', '..wwkw....', '.wkw......', 'kk........', 'k.........'],
    // 練習: 的
    practice: ['..rrrrrr..', '.rwwwwwwr.', 'rwwrrrrwwr', 'rwrwggwrwr', 'rwrwggwrwr', 'rwwrrrrwwr', '.rwwwwwwr.', '..rrrrrr..'],
    // ルール: ?
    guide: ['..kkkkkk..', '.kk....kk.', '.......kk.', '.....kkk..', '....kk....', '....kk....', '..........', '....kk....'],
};
const ICON_PAL = { g: GOLD[2], w: '#fbf6e6', r: '#c92f3a', k: '#3a2a22', b: '#3665b0' };

export function windowAt(l: Layer, x: number, y: number, w: number, h: number, lit: boolean, box: boolean, seed: number, shut?: string[]) {
    if (shut) for (const sx of [x - 7, x + w + 2]) { l.rect(sx, y - 2, 5, h + 4, shut[0]); l.rect(sx + 1, y - 1, 3, h + 2, shut[1]); for (let j = 1; j < h + 1; j += 3) l.rect(sx + 1, y - 1 + j, 3, 1, shut[2]); l.px(sx + (sx < x ? 3 : 1), y + (h >> 1), GOLD[3]); }
    l.rect(x - 2, y - 2, w + 4, h + 4, WOOD[0]); l.rect(x - 1, y - 1, w + 2, h + 2, WOOD[2]); l.rect(x - 1, y - 1, w + 2, 1, WOOD[3]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        let c: string;
        if (lit) { const d = Math.abs(i - w / 2 + 0.5) / (w / 2); c = j < 2 ? '#e9a63f' : d < 0.45 ? '#fff0b0' : '#f8d264'; if (i < 2 || i >= w - 2) c = j < h - 3 ? '#c66a4c' : '#a24a38'; if ((i === 2 || i === w - 3) && j < h - 3) c = '#e08a68'; }
        else { c = j < h * 0.3 ? '#34609a' : j < h * 0.65 ? '#4a82c0' : '#77afe0'; const s = i + j; if (s === 3 || s === 4) c = '#cfe8fa'; else if (s === 7) c = '#9fcdf0'; if (j === 0 || i === 0) c = '#274b7a'; }
        l.px(x + i, y + j, c);
    }
    l.rect(x + Math.floor(w / 2) - (w % 2 ? 0 : 1), y, w % 2 ? 1 : 2, h, WOOD[1]); l.rect(x, y + Math.floor(h / 2), w, 1, WOOD[1]);
    l.rect(x - 3, y + h + 1, w + 6, 2, WOOD[4]); l.rect(x - 3, y + h + 3, w + 6, 1, WOOD[1]);
    if (box) {
        l.rect(x - 2, y + h + 4, w + 4, 4, WOOD[2]); l.rect(x - 2, y + h + 4, w + 4, 1, WOOD[3]); l.rect(x - 2, y + h + 7, w + 4, 1, WOOD[0]);
        for (let i = -2; i < w + 2; i++) { const k = h2(i, seed, 60); l.px(x + i, y + h + 3, k < 0.5 ? '#38894a' : '#5aab55'); if (k > 0.3) l.px(x + i, y + h + 2, k < 0.6 ? '#27693f' : '#5aab55'); if (i % 3 === 0) { const fc = ['#f06a5e', '#f6d04a', '#ffffff', '#f7a8c4'][(i + seed + 9) % 4]; l.px(x + i, y + h + 1, fc); l.px(x + i + 1, y + h + 2, fc); } }
    }
}
function doorAt(l: Layer, x: number, y: number, w: number, h: number, dbl: boolean) {
    const D = ['#452a16', '#684021', '#885a2d', '#a97940'];
    l.rect(x - 3, y - 3, w + 6, h + 3, STONE[1]); l.rect(x - 2, y - 2, w + 4, h + 2, STONE[3]); l.rect(x - 2, y - 2, w + 4, 1, STONE[4]);
    for (let k = 0; k < h; k += 6) { l.px(x - 2, y + k + 3, STONE[1]); l.px(x - 1, y + k + 3, STONE[1]); l.px(x + w, y + k, STONE[1]); l.px(x + w + 1, y + k, STONE[1]); }
    l.rect(x - 2, y - 2, 1, 1, STONE[1]); l.rect(x + w + 1, y - 2, 1, 1, STONE[1]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (j < 2 && (i < 2 - j || i >= w - 2 + j)) { l.px(x + i, y + j, STONE[2]); continue; }       // 上の角を丸く
        let c = D[2]; const li = dbl ? i % (w / 2) : i;
        if (li % 4 === 0) c = D[0]; else if (li % 4 === 1) c = D[3];
        if (j < 2) c = D[1]; if (j > h - 3) c = D[1];
        if (i >= w - 2) c = D[0];
        l.px(x + i, y + j, c);
    }
    for (const by of [Math.round(h * 0.26), Math.round(h * 0.7)]) { l.rect(x, y + by, w, 2, IRON[0]); l.rect(x, y + by, w, 1, IRON[1]); for (let i = 2; i < w; i += 4) l.px(x + i, y + by, IRON[2]); }
    if (dbl) { l.rect(x + w / 2 - 1, y + 1, 2, h - 1, D[0]); for (const kx of [x + w / 2 - 4, x + w / 2 + 2]) { l.rect(kx, y + Math.round(h * 0.48), 2, 3, GOLD[2]); l.px(kx, y + Math.round(h * 0.48), GOLD[3]); l.px(kx + 1, y + Math.round(h * 0.48) + 2, GOLD[0]); } }
    else { l.rect(x + w - 5, y + Math.round(h * 0.5), 2, 2, GOLD[2]); l.px(x + w - 5, y + Math.round(h * 0.5), GOLD[3]); l.rect(x + 3, y + 5, w - 7, 4, '#f8d264'); l.rect(x + 3, y + 5, w - 7, 1, '#e9a63f'); l.px(x + Math.floor(w / 2) - 1, y + 5, D[0]); l.px(x + Math.floor(w / 2) - 1, y + 6, D[0]); l.px(x + Math.floor(w / 2) - 1, y + 7, D[0]); l.px(x + Math.floor(w / 2) - 1, y + 8, D[0]); }
}
export function lantern(l: Layer, x: number, y: number) {
    l.rect(x - 3, y, 4, 1, IRON[0]); l.px(x - 3, y + 1, IRON[0]);
    l.rect(x - 5, y + 2, 5, 1, IRON[0]); l.rect(x - 5, y + 3, 5, 5, '#ffd76a'); l.rect(x - 4, y + 4, 3, 3, '#fff6cf'); l.px(x - 5, y + 3, IRON[1]); l.px(x - 1, y + 3, IRON[1]); l.px(x - 5, y + 7, IRON[1]); l.px(x - 1, y + 7, IRON[1]); l.rect(x - 5, y + 8, 5, 1, IRON[0]); l.px(x - 3, y + 9, IRON[0]);
}
type HouseOpt = { w: number; h: number; shut?: string[]; ivy?: boolean; roof: string[]; dbl?: boolean; lit?: boolean; icon: string; chimney?: number; gable?: boolean; seed: number; wins: number[]; banners?: boolean; wall?: string[] };
const HM = 10, HTOP = 26;
function house(o: HouseOpt): Layer {
    const l = new Layer(o.w + HM * 2, o.h + HTOP + 6);
    const X = HM, Y = HTOP, W = o.w, H = o.h, rh = Math.round(H * 0.5), wy = Y + rh, wallH = H - rh, base = wallH >= 44 ? 8 : 6, P = o.wall || PLASTER;
    // 壁(しっくい)
    for (let y = wy; y < Y + H - base; y++) for (let x = X; x < X + W; x++) {
        const n = h2(x >> 1, y >> 1, o.seed + 9); let v = n < 0.07 ? 1 : n > 0.93 ? 3 : 2;
        if (y < wy + 4) v = 0.9; else if (y < wy + 8) v = bay(x, y) < 0.5 ? 1 : 2;       // のきの影
        if (x > X + W - 9) v -= bay(x, y) < 0.55 ? 1 : 0;                                // 右は少し陰る
        l.px(x, y, P[clamp(Math.round(v), 0, 3)]);
    }
    // 土台の石
    for (let y = Y + H - base; y < Y + H; y++) for (let x = X; x < X + W; x++) {
        const row = Math.floor((y - (Y + H - base)) / 4), lx = (x - X + (row & 1) * 5) % 10, ly = (y - (Y + H - base)) % 4, id = Math.floor((x - X + (row & 1) * 5) / 10);
        let c = STONE[1 + Math.floor(h2(id, row, o.seed + 3) * 3)]; if (lx === 0 || ly === 3) c = STONE[0]; else if (ly === 0) c = STONE[4];
        l.px(x, y, c);
    }
    // 柱と梁(木組み)
    const post = (px: number) => { l.rect(px, wy, 4, wallH - base, WOOD[1]); l.rect(px, wy, 1, wallH - base, WOOD[3]); l.rect(px + 3, wy, 1, wallH - base, WOOD[0]); };
    post(X); post(X + W - 4);
    l.rect(X, Y + H - base - 3, W, 3, WOOD[1]); l.rect(X, Y + H - base - 3, W, 1, WOOD[3]); l.rect(X, Y + H - base - 1, W, 1, WOOD[0]);
    // 戸
    const dw = o.dbl ? 32 : 18, dh = Math.min(o.dbl ? 36 : 28, wallH - 5), dx = X + Math.round((W - dw) / 2), dy = Y + H - dh;
    if (o.dbl) { post(dx - 10); post(dx + dw + 6); }
    doorAt(l, dx, dy, dw, dh, !!o.dbl);
    // 窓
    const wh = Math.min(o.dbl ? 18 : 16, wallH - base - 18), ww = o.dbl ? 16 : 14, wtop = wy + (wallH >= 44 ? 11 : 8);
    o.wins.forEach((wx, i) => windowAt(l, X + wx, wtop, ww, wh, !!o.lit, wallH >= 44, o.seed + i, o.shut));
    // つた(壁の角をのぼる)
    if (o.ivy) { const r = rng(o.seed * 7 + 1); for (let i = 0; i < 150; i++) { const t = r(), yy = Y + H - base - 2 - Math.floor(t * (wallH - base - 2)), xx = X + W - 3 - Math.floor(r() * (5 + (1 - t) * 15)); l.px(xx, yy, LEAF[1 + Math.floor(r() * 3)]); if (r() < 0.5) l.px(xx - 1, yy + 1, LEAF[1]); if (r() < 0.12) l.px(xx, yy - 1, LEAF[4]); } }
    // 旗(戸の両わき)
    if (o.banners) for (const bx of [dx - 22, dx + dw + 13]) {
        l.rect(bx - 1, wy + 7, 12, 2, GOLD[1]); l.rect(bx - 1, wy + 7, 12, 1, GOLD[3]);
        for (let j = 0; j < 30; j++) for (let i = 0; i < 10; i++) { if (j > 25 && Math.abs(i - 4.5) < (j - 25)) continue; let c = CLOTH[i < 2 ? 3 : i > 7 ? 1 : 2]; if (i === 0 || i === 9) c = GOLD[2]; if (j % 9 === 8) c = CLOTH[1]; l.px(bx + i, wy + 9 + j, c); }
        l.art(bx + 2, wy + 15, ['..gg..', '.gwwg.', 'gwwwwg', 'gwwwwg', '.gwwg.', '..gg..'], ICON_PAL);
    }
    // 看板(戸の上)
    { const sx = X + Math.round(W / 2) - 8, sy = dy - 17; l.rect(sx - 1, sy - 1, 18, 14, WOOD[0]); l.rect(sx, sy, 16, 12, WOOD[4]); l.rect(sx, sy, 16, 1, '#e6c98a'); l.rect(sx, sy + 11, 16, 1, WOOD[2]); l.art(sx + 3, sy + 2, ICONS[o.icon], ICON_PAL); for (const cx of [sx, sx + 15]) { l.px(cx, sy, GOLD[2]); l.px(cx, sy + 11, GOLD[2]); } }
    lantern(l, dx - 4, dy + 3); if (o.dbl) { const m = new Layer(12, 12); lantern(m, 6, 0); for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const i = (y * 12 + x) * 4; if (m.d[i + 3]) l.px(dx + dw + 4 + (6 - x) + 3, dy + 3 + y, `#${[m.d[i], m.d[i + 1], m.d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('')}`); } }
    // 屋根。瓦を1枚ずつ
    const rx0 = X - 7, rw = W + 14, R = o.roof;
    for (let ry = 0; ry < rh; ry++) { const inset = Math.max(0, 10 - ry);
        for (let x = inset; x < rw - inset; x++) {
            const row = Math.floor(ry / 6), ly = ry % 6, off = (row & 1) * 5, col = Math.floor((x + off) / 10), lx = (x + off) % 10, k = h2(col, row, o.seed);
            let t = 2 + (k < 0.16 ? -0.9 : k > 0.86 ? 0.9 : 0);
            const g = ry / rh; t += g < 0.28 ? 0.7 : g > 0.72 ? -0.7 : 0;
            if (ly === 5) t -= 1.7; else if (ly === 0) t += 0.9;
            if (lx === 0 && ly < 5) t -= 1.1; if (ly === 4 && (lx === 1 || lx === 9)) t -= 1.1;
            if (x < inset + 2) t += 1; else if (x >= rw - inset - 2) t -= 1.4;
            if (k > 0.965 && ly > 0 && ly < 4 && lx > 2 && lx < 7) { l.px(rx0 + x, Y + ry, '#5a8a4a'); continue; }      // 苔
            l.px(rx0 + x, Y + ry, tone(R, t, x, ry, 0.25));
        } }
    for (let x = 10; x < rw - 10; x++) { l.px(rx0 + x, Y - 1, R[3]); l.px(rx0 + x, Y, R[4]); l.px(rx0 + x, Y + 1, x % 9 === 0 ? R[1] : R[3]); l.px(rx0 + x, Y + 2, R[1]); }   // 棟
    for (let x = 0; x < rw; x++) { l.px(rx0 + x, Y + rh - 1, R[0]); l.px(rx0 + x, Y + rh, x % 10 < 5 ? WOOD[0] : WOOD[1]); }                                                   // のき先
    // 切妻(依頼所の正面)
    if (o.gable) {
        const g = new Layer(l.w, l.h), cx = X + W / 2, gw = 46, gy0 = Y - 18, gh = rh + 20;
        for (let yy = 0; yy <= gh; yy++) { const half = Math.round(yy / gh * gw);
            for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half - 1); x++) {
                const e = Math.min(x - (cx - half), cx + half - 1 - x), py = gy0 + yy; let c: string;
                if (e < 6) c = e === 0 ? R[1] : e < 2 ? R[4] : e < 4 ? (((x + yy) % 4 < 2) ? R[3] : R[2]) : R[e === 5 ? 0 : 1];
                else if (yy > gh - 4) c = yy === gh - 3 ? WOOD[3] : yy === gh ? WOOD[0] : WOOD[1];
                else { c = P[e < 9 ? 1 : (h2(x >> 1, py >> 1, 77) < 0.07 ? 1 : 2)]; if (Math.abs(x - cx + 0.5) < 2) c = WOOD[x < cx ? 2 : 1]; }
                g.px(x, py, c);
            } }
        const ey = gy0 + Math.round(gh * 0.66);
        g.ell(cx - 0.5, ey, 10, 10, GOLD[0]); g.ell(cx - 0.5, ey, 9, 9, GOLD[2]); g.ell(cx - 1, ey - 1, 8, 8, GOLD[3]); g.ell(cx - 0.5, ey, 7, 7, '#1f2f5a'); g.ell(cx - 0.5, ey, 6, 6, '#2f4a8a');
        g.art(cx - 5, ey - 5, ['...wwww...', '..wwwwww..', '..wwrrww..', '..wrwwrw..', '..wwrrww..', '..wwwwww..', '..wwrrww..', '..wwwwww..', '...wwww...'], { w: '#fbf6e6', r: '#c92f3a' });
        g.px(cx - 4, ey - 5, '#9ccbf0'); g.px(cx - 5, ey - 3, '#9ccbf0');
        g.outline(OUT); g.stamp(l, 0, 0);
    }
    // 煙突
    if (o.chimney !== undefined) {
        const c = new Layer(18, 30), B = ['#7a3a2c', '#a5553f', '#c7765a'];
        for (let y = 4; y < 28; y++) for (let x = 3; x < 15; x++) { const row = Math.floor(y / 4), lx = (x + (row & 1) * 3) % 6; c.px(x, y, y % 4 === 3 || lx === 0 ? B[0] : x < 6 ? B[2] : B[1]); }
        c.rect(1, 1, 16, 4, STONE[2]); c.rect(1, 1, 16, 1, STONE[4]); c.rect(1, 4, 16, 1, STONE[0]); c.rect(5, 0, 8, 1, '#2c2733');
        c.outline(OUT); c.stamp(l, X + o.chimney, Y - 20);
    }
    return l.outline(OUT);
}

// ── 小物 ──
export function lampPost(): Layer {
    const l = new Layer(14, 38);
    l.rect(6, 12, 2, 22, IRON[0]); l.rect(6, 12, 1, 22, IRON[2]); l.rect(4, 33, 6, 2, IRON[1]); l.rect(3, 35, 8, 2, IRON[0]); l.rect(5, 20, 4, 1, IRON[1]);
    l.rect(3, 3, 8, 1, IRON[0]); l.rect(4, 1, 6, 2, IRON[1]); l.rect(6, 0, 2, 1, IRON[0]);
    l.rect(3, 4, 8, 7, '#ffd76a'); l.rect(5, 5, 4, 5, '#fff6cf'); l.rect(3, 4, 1, 7, IRON[1]); l.rect(10, 4, 1, 7, IRON[1]); l.rect(3, 11, 8, 1, IRON[0]);
    return l.outline(OUT);
}
export function bench(): Layer {
    const l = new Layer(28, 16);
    l.rect(2, 1, 24, 5, WOOD[3]); l.rect(2, 1, 24, 1, WOOD[4]); l.rect(2, 3, 24, 1, WOOD[1]); l.rect(2, 5, 24, 1, WOOD[1]);
    l.rect(1, 7, 26, 4, WOOD[3]); l.rect(1, 7, 26, 1, WOOD[4]); l.rect(1, 10, 26, 1, WOOD[1]);
    for (const x of [3, 23]) { l.rect(x, 0, 2, 14, IRON[0]); l.rect(x, 0, 1, 14, IRON[1]); }
    return l.outline(OUT);
}
export function barrel(): Layer {
    const l = new Layer(14, 17);
    for (let y = 2; y < 16; y++) for (let x = 1; x < 13; x++) { const bulge = (y < 4 || y > 13) ? 1 : 0; if (x < 1 + bulge || x > 12 - bulge) continue; l.px(x, y, x < 4 ? WOOD[4] : x < 8 ? WOOD[3] : x < 11 ? WOOD[2] : WOOD[1]); if (x % 3 === 0) l.px(x, y, WOOD[1]); }
    l.ell(6.5, 2.5, 5, 2, WOOD[4]); l.ell(6.5, 2.5, 4, 1.2, WOOD[2]);
    for (const y of [5, 12]) { l.rect(1, y, 12, 2, IRON[0]); l.rect(2, y, 4, 1, IRON[2]); }
    return l.outline(OUT);
}
export function crate(): Layer {
    const l = new Layer(14, 14);
    l.rect(1, 1, 12, 12, WOOD[3]); l.rect(1, 1, 12, 2, WOOD[4]); l.rect(1, 11, 12, 2, WOOD[1]); l.rect(1, 1, 2, 12, WOOD[2]); l.rect(11, 1, 2, 12, WOOD[1]);
    for (let i = 0; i < 8; i++) l.px(3 + i, 3 + i, WOOD[1]); for (let i = 0; i < 8; i++) l.px(3 + i, 4 + i > 10 ? 10 : 4 + i, WOOD[4]);
    l.px(2, 2, IRON[2]); l.px(11, 2, IRON[2]); l.px(2, 11, IRON[2]); l.px(11, 11, IRON[2]);
    return l.outline(OUT);
}
function stall(): Layer {
    const l = new Layer(50, 44);
    for (const x of [3, 44]) { l.rect(x, 12, 3, 30, WOOD[1]); l.rect(x, 12, 1, 30, WOOD[3]); }
    // 台と品物
    l.rect(4, 26, 42, 4, WOOD[4]); l.rect(4, 26, 42, 1, '#e6c98a'); l.rect(4, 30, 42, 10, WOOD[2]); for (let x = 4; x < 46; x += 6) l.rect(x, 30, 1, 10, WOOD[1]); l.rect(4, 39, 42, 1, WOOD[0]);
    const fruit = (x: number, c: string[], n: number) => { for (let i = 0; i < n; i++) { const fx = x + (i % 3) * 4 + ((i / 3 | 0) & 1) * 2, fy = 23 - (i / 3 | 0) * 3; l.rect(fx, fy, 3, 3, c[1]); l.px(fx, fy, c[2]); l.px(fx + 2, fy + 2, c[0]); } };
    fruit(7, ['#b5321f', '#e0452f', '#f58a6c'], 6); fruit(20, ['#c66a12', '#f0932a', '#ffc46a'], 6); fruit(33, ['#3f7a34', '#6fb043', '#b8dc6a'], 6);
    // ひさし(縞)
    for (let y = 0; y < 13; y++) for (let x = 0; x < 50; x++) { const st = Math.floor((x + 1) / 6) & 1; if (y > 10 && (x % 6 === 5 || (y === 12 && (x % 6 === 0 || x % 6 === 4)))) continue; let c = st ? (y < 3 ? '#fffaf0' : y > 9 ? '#d9cfc0' : '#f4ecdc') : (y < 3 ? CLOTH[3] : y > 9 ? CLOTH[1] : CLOTH[2]); if (y === 10) c = st ? '#c9bfae' : CLOTH[0]; l.px(x, y, c); }
    return l.outline(OUT);
}
export function flowerbed(seed: number): Layer {
    const l = new Layer(30, 14);
    l.rect(1, 5, 28, 8, '#6b4a2e'); for (let x = 1; x < 29; x++) for (let y = 5; y < 12; y++) if (h2(x, y, seed) < 0.3) l.px(x, y, '#8a6238');
    for (let x = 0; x < 30; x += 5) { l.rect(x, 10, 5, 4, STONE[2 + ((x / 5) & 1)]); l.rect(x, 10, 5, 1, STONE[4]); l.px(x, 11, STONE[0]); l.px(x, 12, STONE[0]); l.rect(x, 13, 5, 1, STONE[0]); }
    for (let i = 0; i < 9; i++) { const x = 2 + i * 3, y = 3 + (i & 1) * 2, c = [['#f06a5e', '#ffd0c0'], ['#f6d04a', '#fff3b0'], ['#f7a8c4', '#ffffff'], ['#b9a2ea', '#ffffff']][(i + seed) % 4]; l.px(x + 1, y + 3, '#2f7a3f'); l.px(x, y + 3, '#55a34f'); l.px(x + 2, y + 4, '#38894a'); l.px(x + 1, y + 2, '#2f7a3f'); l.rect(x, y, 3, 2, c[0]); l.px(x + 1, y - 1, c[0]); l.px(x + 1, y, c[1]); }
    return l.outline(OUT);
}
function well(): Layer {
    const l = new Layer(30, 38);
    for (const x of [3, 24]) { l.rect(x, 8, 3, 22, WOOD[1]); l.rect(x, 8, 1, 22, WOOD[3]); }
    l.rect(5, 14, 20, 2, WOOD[2]); l.rect(14, 16, 1, 8, '#cdbb93'); l.rect(12, 23, 5, 4, WOOD[3]); l.rect(12, 23, 5, 1, IRON[1]);
    // 屋根
    for (let y = 0; y < 10; y++) { const half = 6 + y; for (let x = 15 - half; x < 15 + half; x++) { const t = y % 3 === 2 ? 0 : x < 15 ? 3 : 2; l.px(x, y, (WOOD)[t + (y < 2 ? 1 : 0)]); } }
    // 石の輪
    for (let y = 24; y < 37; y++) for (let x = 1; x < 29; x++) { const dx = (x - 14.5) / 13.5, dy = (y - 29) / 5; const top = dx * dx + dy * dy <= 1, body = Math.abs(dx) <= 1 && y >= 29 && y < 36 && (y < 33 || dx * dx + ((y - 32) / 4) ** 2 <= 1);
        if (!top && !body) continue;
        const inner = ((x - 14.5) / 10) ** 2 + ((y - 29) / 3.2) ** 2 <= 1;
        if (top && inner) { l.px(x, y, y < 28 ? '#17304f' : '#2b74ad'); continue; }
        const seg = Math.floor((x + (y > 31 ? 3 : 0)) / 5); let c = STONE[1 + Math.floor(h2(seg, y > 31 ? 1 : 0, 91) * 3)];
        if (top) c = STONE[x < 14 ? 4 : 3]; if ((x + (y > 31 ? 3 : 0)) % 5 === 0 && !top) c = STONE[0]; if (y === 32 && !top) c = STONE[0];
        l.px(x, y, c); }
    return l.outline(OUT);
}
function noticeBoard(): Layer {
    const l = new Layer(40, 40);
    for (const x of [5, 32]) { l.rect(x, 8, 3, 30, WOOD[1]); l.rect(x, 8, 1, 30, WOOD[3]); }
    l.rect(3, 8, 34, 22, WOOD[0]); l.rect(4, 9, 32, 20, WOOD[3]); for (let y = 13; y < 29; y += 5) l.rect(4, y, 32, 1, WOOD[2]); l.rect(4, 9, 32, 1, WOOD[4]);
    const paper = (x: number, y: number, w: number, h: number, pin: string) => { l.rect(x + 1, y + 1, w, h, WOOD[1]); l.rect(x, y, w, h, '#fbf6e6'); l.rect(x, y + h - 1, w, 1, '#d9cfc0'); for (let j = 3; j < h - 2; j += 2) l.rect(x + 1, y + j, w - 2 - (j % 4 ? 0 : 2), 1, '#a89a80'); l.px(x + (w >> 1), y, pin); l.px(x + (w >> 1), y + 1, pin); };
    paper(6, 11, 9, 12, '#c92f3a'); paper(27, 12, 8, 10, '#3665b0'); paper(6, 24, 8, 4, GOLD[2]);
    l.rect(16, 11, 10, 14, '#fff3c0'); l.art(16, 13, ICONS.guide, { k: '#8a2a22' }); l.rect(16, 24, 10, 1, '#d9c07a'); l.px(21, 11, '#c92f3a');
    for (let y = 0; y < 8; y++) { const half = 14 + y * 0.8; for (let x = Math.round(20 - half); x < Math.round(20 + half); x++) l.px(x, y, y === 7 ? R_RED[0] : y % 3 === 0 ? R_RED[3] : x % 6 === 0 ? R_RED[1] : R_RED[2]); }
    return l.outline(OUT);
}
function mailbox(): Layer {
    const l = new Layer(12, 20);
    l.rect(5, 9, 2, 10, WOOD[1]); l.rect(5, 9, 1, 10, WOOD[3]); l.rect(1, 2, 10, 8, CLOTH[2]); l.rect(1, 2, 10, 2, CLOTH[3]); l.rect(1, 8, 10, 2, CLOTH[1]); l.rect(2, 1, 8, 1, CLOTH[3]); l.rect(3, 5, 6, 1, '#2c2733'); l.px(9, 3, GOLD[3]); l.rect(10, 4, 1, 3, GOLD[2]);
    return l.outline(OUT);
}
export function target(): Layer {
    const l = new Layer(20, 28);
    l.line(4, 26, 9, 12, WOOD[1]); l.line(15, 26, 10, 12, WOOD[1]); l.line(9, 27, 9, 14, WOOD[2]);
    l.ell(9.5, 9.5, 8.4, 8.4, '#e9dcc0'); l.ell(9.5, 9.5, 7.4, 7.4, '#fbf6e6'); l.ell(9.5, 9.5, 5.9, 5.9, '#c92f3a'); l.ell(9.5, 9.5, 4.3, 4.3, '#fbf6e6'); l.ell(9.5, 9.5, 2.8, 2.8, '#c92f3a'); l.ell(9.5, 9.5, 1.2, 1.2, GOLD[3]);
    l.line(11, 8, 17, 2, WOOD[4]); l.px(17, 1, '#fbf6e6'); l.px(18, 2, '#fbf6e6'); l.px(18, 1, '#c92f3a'); l.px(11, 8, IRON[0]);
    return l.outline(OUT);
}
export function dummy(): Layer {
    const l = new Layer(20, 30);
    l.rect(9, 8, 2, 20, WOOD[1]); l.rect(5, 27, 10, 2, WOOD[2]); l.rect(2, 11, 16, 2, WOOD[2]); l.rect(2, 11, 16, 1, WOOD[4]);
    const S = ['#b08a3a', '#d4b04e', '#ecd277', '#f8e9a6'];
    for (let y = 9; y < 22; y++) for (let x = 5; x < 15; x++) { if ((y < 10 || y > 20) && (x < 6 || x > 13)) continue; l.px(x, y, x < 7 ? S[3] : x < 11 ? S[2] : S[1]); if ((x + y) % 5 === 0) l.px(x, y, S[0]); }
    l.rect(5, 14, 10, 1, WOOD[1]); l.rect(5, 18, 10, 1, WOOD[1]);
    l.ell(9.5, 5, 4.4, 4.4, S[2]); l.ell(8.6, 4.2, 2.6, 2.4, S[3]); l.px(8, 5, '#3a2a22'); l.px(11, 5, '#3a2a22'); l.rect(8, 7, 4, 1, '#8a2a22'); l.rect(6, 9, 8, 1, WOOD[1]);
    l.px(1, 10, S[2]); l.px(1, 13, S[2]); l.px(18, 10, S[2]); l.px(18, 13, S[2]);
    return l.outline(OUT);
}
export function fenceH(x0: number, x1: number): Layer {
    const l = new Layer(x1 - x0 + 4, 16), F = ['#8a6a45', '#b8946a', '#d9bd8e', '#f0dfba'];
    for (const y of [5, 10]) { l.rect(2, y, x1 - x0, 2, F[2]); l.rect(2, y, x1 - x0, 1, F[3]); l.rect(2, y + 2, x1 - x0, 1, F[0]); }
    for (let x = 2; x <= x1 - x0 - 1; x += 11) { l.rect(x, 2, 4, 13, F[2]); l.rect(x, 2, 1, 13, F[3]); l.rect(x + 3, 2, 1, 13, F[0]); l.rect(x + 1, 1, 2, 1, F[3]); l.rect(x, 14, 4, 1, F[0]); }
    return l.outline(OUT);
}
export function fenceV(len: number): Layer {
    const l = new Layer(8, len + 6), F = ['#8a6a45', '#b8946a', '#d9bd8e', '#f0dfba'];
    l.rect(3, 4, 2, len - 2, F[2]); l.rect(3, 4, 1, len - 2, F[3]);
    for (let y = 0; y <= len - 12; y += 13) { l.rect(2, y + 2, 4, 11, F[2]); l.rect(2, y + 2, 1, 11, F[3]); l.rect(5, y + 2, 1, 11, F[0]); l.rect(3, y + 1, 2, 1, F[3]); l.rect(2, y + 12, 4, 1, F[0]); }
    return l.outline(OUT);
}
function rock(): Layer {
    const l = new Layer(14, 11);
    l.ell(6.5, 6, 5.6, 4, STONE[2]); l.ell(5.5, 5, 4, 2.6, STONE[3]); l.ell(4.6, 4.2, 2, 1.2, STONE[4]); l.px(10, 8, STONE[1]); l.px(9, 9, STONE[1]); l.px(8, 9, STONE[1]); l.px(3, 9, '#5a8a4a'); l.px(4, 9, '#5a8a4a');
    return l.outline(OUT);
}
function mushroom(): Layer {
    const l = new Layer(9, 9);
    l.rect(3, 4, 3, 4, '#f4ecdc'); l.px(5, 5, '#d9cfc0'); l.px(5, 6, '#d9cfc0'); l.ell(4, 3, 3.6, 2.4, '#c92f3a'); l.px(2, 2, '#ffffff'); l.px(5, 3, '#ffffff'); l.px(4, 1, '#ee8a6c');
    return l.outline(OUT);
}
export const CAT = ['..k....k....', '.kok..kok...', '.kooookok...', '.kowoowok...', '.kooppook...', '..koooook.kk', '.koowwooookk', '.koowwooook.', '.kooooooook.', '.kkokkkokk..'];

// ── 人 ──
export type CharPal = { hair: string[]; skin: string[]; coat: string[]; legs: string[]; scarf?: string[]; bag?: boolean; long?: boolean; skirt?: boolean; hat?: string[] };
const HERO_PAL: CharPal = { hair: ['#2e1e16', '#4a3020', '#6e4a2e'], skin: ['#d99a78', '#f4c9a4', '#fde0c4'], coat: ['#bcb6a6', '#f1eee4', '#ffffff'], legs: ['#2f3848', '#48556b'], scarf: ['#8f1a2c', '#d7263d', '#f2606a'], bag: true };
/** 1コマ(20×28)。dir: 0=手前向き 1=奥向き 2=右向き。fr: 0,2=立ち 1,3=踏み出し */
export function charSprite(p: CharPal, dir: number, fr: number): Layer {
    const l = new Layer(HERO_W, HERO_H), step = fr === 1 ? 1 : fr === 3 ? -1 : 0, yb = step ? -1 : 0;
    const boot = '#3a2a22', C = p.coat, S = p.skin, Hc = p.hair;
    if (dir < 2) {
        // 脚
        for (const [lx, up] of [[7, step === 1], [11, step === -1]] as [number, boolean][]) { const o = up ? -1 : 0; l.rect(lx, 21, 3, 4 + o, p.legs[lx === 7 ? 1 : 0]); l.rect(lx, 25 + o, 3, 2, boot); l.px(lx, 25 + o, '#5a4234'); }
        // 胴
        const by = 14 + yb, bh = (p.skirt ? 10 : 8) - yb;
        l.rect(6, by, 9, bh, C[1]); l.rect(6, by, 1, bh, C[2]); l.rect(13, by, 2, bh, C[0]); l.rect(6, by + bh - 1, 9, 1, C[0]);
        if (p.skirt) { l.rect(5, by + 6, 11, bh - 6, C[1]); l.rect(14, by + 6, 2, bh - 6, C[0]); l.rect(5, by + bh - 1, 11, 1, C[0]); }
        else if (dir === 0) { l.px(10, by + 3, C[0]); l.px(10, by + 5, C[0]); }
        // 腕
        for (const [ax, sw] of [[4, step], [15, -step]] as [number, number][]) { l.rect(ax, 15 + yb + sw, 2, 5, ax === 4 ? C[1] : C[0]); l.px(ax, 15 + yb + sw, C[2]); l.rect(ax, 20 + yb + sw, 2, 1, S[1]); }
        // 鞄
        if (p.bag) { if (dir === 0) { l.line(13, 15 + yb, 7, 21 + yb, '#6b4222'); l.rect(13, 19 + yb, 5, 5, '#8a5a2e'); l.rect(13, 19 + yb, 5, 2, '#b07c46'); l.px(15, 21 + yb, GOLD[3]); l.rect(13, 23 + yb, 5, 1, '#5e3c22'); } else { l.line(6, 15 + yb, 12, 21 + yb, '#6b4222'); l.rect(2, 18 + yb, 6, 6, '#8a5a2e'); l.rect(2, 18 + yb, 6, 2, '#b07c46'); l.rect(2, 23 + yb, 6, 1, '#5e3c22'); } }
        // マフラー
        if (p.scarf) { const sc = p.scarf; l.rect(5, 13 + yb, 11, 2, sc[1]); l.rect(5, 13 + yb, 11, 1, sc[2]); l.px(15, 14 + yb, sc[0]);
            if (dir === 0) { l.rect(5 + (step === 1 ? -1 : 0), 15 + yb, 3, 5, sc[1]); l.rect(5 + (step === 1 ? -1 : 0), 19 + yb, 3, 1, sc[0]); l.px(5 + (step === 1 ? -1 : 0), 15 + yb, sc[2]); }
            else { l.rect(9 + step, 15 + yb, 3, 6, sc[1]); l.rect(9 + step, 20 + yb, 3, 1, sc[0]); l.px(9 + step, 15 + yb, sc[2]); } }
        // 頭
        const hy = 7 + yb;
        for (let y = -7; y <= 7; y++) for (let x = -8; x <= 8; x++) {
            const inHead = (x / 6.7) ** 2 + (y / 6.3) ** 2 <= 1, inHair = (x / 7.4) ** 2 + ((y + 0.5) / 6.9) ** 2 <= 1;
            const bang = [2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2][clamp(x + 6, 0, 12)];
            const hairHere = dir === 1 ? inHair : inHair && (y <= -3 + bang || (Math.abs(x) >= 6 && y <= 2) || (!!p.long && Math.abs(x) >= 5));
            if (hairHere) { let c = Hc[1]; if (x > 3 && y > -5) c = Hc[0]; if (y >= -6 && y <= -5 && x >= -4 && x <= 1) c = Hc[2]; if (dir === 1 && y > 3) c = Hc[0]; if (dir === 1 && y === -3 && x >= -5 && x <= 0) c = Hc[2]; l.px(10 + x, hy + y, c); }
            else if (inHead) l.px(10 + x, hy + y, (x * 0.6 + y > 4.4) ? S[0] : (y < 0 && x < 0) ? S[2] : S[1]);
        }
        if (p.long) for (const sx of [3, 15]) { l.rect(sx, hy + 4, 2, 6, Hc[sx === 3 ? 1 : 0]); }
        if (dir === 0) { l.rect(7, hy + 1, 1, 3, '#2a1f2e'); l.rect(13, hy + 1, 1, 3, '#2a1f2e'); l.px(7, hy + 1, '#5a4a66'); l.px(13, hy + 1, '#5a4a66'); l.px(5, hy + 4, '#f0a58f'); l.px(6, hy + 4, '#f0a58f'); l.px(14, hy + 4, '#f0a58f'); l.px(15, hy + 4, '#f0a58f'); l.px(10, hy + 5, '#b86a5a'); }
        if (p.hat) { l.rect(3, hy - 5, 15, 2, p.hat[0]); l.rect(5, hy - 8, 11, 4, p.hat[1]); l.rect(5, hy - 8, 11, 1, p.hat[2]); l.rect(5, hy - 5, 11, 1, p.hat[0]); }
    } else {
        // 右向き
        const back = p.legs[0], front = p.legs[1];
        if (step === 0) { l.rect(8, 21, 3, 4, back); l.rect(8, 25, 4, 2, boot); l.rect(10, 21, 3, 4, front); l.rect(10, 25, 4, 2, boot); l.px(10, 25, '#5a4234'); }
        else { const a = step === 1 ? front : back, b = step === 1 ? back : front; l.rect(6, 21, 3, 3, b); l.rect(5, 24, 4, 2, boot); l.rect(12, 21, 3, 4, a); l.rect(12, 25, 4, 2, boot); l.px(12, 25, '#5a4234'); }
        const by = 14 + yb, bh = 8 - yb;
        if (p.bag) { l.rect(3, 18 + yb, 5, 6, '#8a5a2e'); l.rect(3, 18 + yb, 5, 2, '#b07c46'); l.rect(3, 23 + yb, 5, 1, '#5e3c22'); }
        l.rect(7, by, 7, bh, C[1]); l.rect(7, by, 1, bh, C[0]); l.rect(12, by, 2, bh, C[2]); l.rect(7, by + bh - 1, 7, 1, C[0]);
        if (p.bag) l.line(12, 15 + yb, 7, 19 + yb, '#6b4222');
        const ax = 9 + step * 2; l.rect(ax, 15 + yb, 3, 5, C[1]); l.rect(ax, 15 + yb, 1, 5, C[0]); l.rect(ax, 19 + yb, 3, 1, C[0]); l.rect(ax + (step > 0 ? 1 : 0), 20 + yb, 2, 1, S[1]);
        if (p.scarf) { const sc = p.scarf, fl = step === 1 ? -1 : step === -1 ? 1 : 0; l.rect(6, 13 + yb, 9, 2, sc[1]); l.rect(6, 13 + yb, 9, 1, sc[2]); l.rect(1, 13 + yb + fl, 5, 2, sc[1]); l.px(1, 14 + yb + fl, sc[0]); l.px(0, 13 + yb + fl + (step ? 1 : 0), sc[1]); l.px(2, 13 + yb + fl, sc[2]); }
        const hy = 7 + yb;
        for (let y = -7; y <= 7; y++) for (let x = -8; x <= 8; x++) {
            const inHead = (x / 6.5) ** 2 + (y / 6.3) ** 2 <= 1, inHair = ((x + 0.6) / 7.2) ** 2 + ((y + 0.5) / 6.9) ** 2 <= 1;
            const hairHere = inHair && (x <= -1 + (y < 0 ? 2 : 0) || y <= -3 + (x % 2 === 0 ? 1 : 0) || (!!p.long && x <= 1));
            if (hairHere) { let c = Hc[1]; if (x < -3 && y > -2) c = Hc[0]; if (y >= -6 && y <= -5 && x >= -3 && x <= 3) c = Hc[2]; l.px(10 + x, hy + y, c); }
            else if (inHead) l.px(10 + x, hy + y, y > 4 ? S[0] : S[1]);
        }
        l.rect(14, hy + 1, 1, 3, '#2a1f2e'); l.px(14, hy + 1, '#5a4a66'); l.px(13, hy + 4, '#f0a58f'); l.px(14, hy + 4, '#f0a58f');
        if (p.hat) { l.rect(3, hy - 5, 16, 2, p.hat[0]); l.rect(4, hy - 8, 11, 4, p.hat[1]); l.rect(4, hy - 8, 11, 1, p.hat[2]); }
    }
    return l.outline(OUT);
}
/** 運び屋のコマの表。横に4コマ、縦に 手前・奥・右 */
function heroSheet(): Layer {
    const s = new Layer(HERO_W * 4, HERO_H * 3);
    for (let d = 0; d < 3; d++) for (let f = 0; f < 4; f++) charSprite(HERO_PAL, d, f).stamp(s, f * HERO_W, d * HERO_H);
    return s;
}
const NPCS: { at: [number, number]; pal: CharPal; dir: number; flip?: boolean }[] = [
    { at: [6 * TILE + 18, 5 * TILE - 2], dir: 0, pal: { hair: ['#7a3a1c', '#b5602a', '#e08a42'], skin: ['#d99a78', '#f4c9a4', '#fde0c4'], coat: ['#2f6e58', '#4a9a78', '#7cc9a0'], legs: ['#5e3c22', '#80552f'], long: true, skirt: true } },                                     // 屋台の娘
    { at: [11 * TILE + 6, 7 * TILE - 2], dir: 2, flip: true, pal: { hair: ['#8e8c99', '#c9c7d0', '#f0eef2'], skin: ['#c98a68', '#eab892', '#fbd5b5'], coat: ['#4a3a6a', '#6a56a0', '#9a86d0'], legs: ['#3a3340', '#5a5263'], hat: ['#3a2a22', '#5e3c22', '#80552f'] } },         // 池のそばの老人
    { at: [14 * TILE + 4, 5 * TILE - 2], dir: 0, pal: { hair: ['#1e1a24', '#35303f', '#5a5263'], skin: ['#b87a58', '#dba27c', '#f0c4a0'], coat: ['#8a5a12', '#c4882a', '#e9b84e'], legs: ['#2f3848', '#48556b'] } },                                                              // 印刷室の職人
    { at: [5 * TILE + 4, 10 * TILE - 4], dir: 2, pal: { hair: ['#a8782a', '#e0b04e', '#f8dc8a'], skin: ['#d99a78', '#f4c9a4', '#fde0c4'], coat: ['#27478a', '#3f6fc0', '#7fa8ea'], legs: ['#5e3c22', '#80552f'], scarf: ['#b8941e', '#f6c85f', '#fff2a8'] } },                   // 練習場の見物人
];

// ── 街をまるごと ──
type Obj = { y: number; draw: (l: Layer) => void };
export const shadow = (l: Layer, cx: number, cy: number, rx: number, ry: number, a = 0.26) => l.ell(cx, cy, rx, ry, '#12301f', a);

export type TownArt = { frames: HTMLCanvasElement[]; fg: HTMLCanvasElement; hero: HTMLCanvasElement };

export function buildLayers(): { frames: Layer[]; fg: Layer; hero: Layer } {
    const base = new Layer(TW, TH), path = pathMask();
    ground(base, path);
    // 練習場の土
    const YX = 2 * TILE, YY = 8 * TILE, YW = 96, YH = 64;
    for (let y = YY - 2; y < YY + YH + 2; y++) for (let x = YX - 2; x < YX + YW + 2; x++) {
        const ex = Math.min(x - YX, YX + YW - 1 - x), ey = Math.min(y - YY, YY + YH - 1 - y), e = Math.min(ex, ey);
        if (e < 0 || (ex < 3 && ey < 3 && (3 - ex) + (3 - ey) > 3)) { if (e >= -2 && h2(x, y, 70) < 0.7) base.px(x, y, '#3f8a45'); continue; }
        if (e < 1 + Math.floor(h2(x >> 1, y >> 1, 71) * 2)) { base.px(x, y, '#8b7044'); continue; }
        const n = vnoise(x, y, 14, 72) * 0.6 + vnoise(x, y, 5, 73) * 0.4;
        base.px(x, y, tone(DIRT, n * 4.4 - 0.3, x, y, 1));
        if (h2(x, y, 74) < 0.012) { base.px(x, y, DIRT[0]); base.px(x + 1, y, DIRT[0]); }
    }
    for (const [cx, cy, s] of PONDS) pond(base, cx, cy, s);

    const objs: Obj[] = [], fg: Obj[] = [];
    const put = (y: number, draw: (l: Layer) => void) => (y > TH - TILE + 6 ? fg : objs).push({ y, draw });
    /** 足元の中心 (cx, by) に置く */
    const prop = (sp: Layer, cx: number, by: number, sh = 0) => put(by, l => { if (sh) shadow(l, cx + 1, by - 1, sh, Math.max(2, sh * 0.34)); sp.stamp(l, cx - sp.w / 2, by - sp.h); });
    const tree = (tx: number, ty: number, kind: number, seed: number, ox = 0, oy = 0) => { const sp = treeSprite(kind, seed), cx = tx * TILE + 16 + ox, by = ty * TILE + 30 + oy; put(by, l => { shadow(l, cx + 2, by - 3, 17, 5.5, 0.3); sp.stamp(l, cx - 24, by - 55); }); };

    // ふちの森。奥に1列、手前に1列
    for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) if (MAP[ty][tx] === 'T') {
        const k = h2(tx, ty, 80), kind = k < 0.5 ? 0 : k < 0.72 ? 2 : k < 0.92 ? 1 : 0, seed = Math.floor(h2(tx, ty, 81) * 4);
        const ox = Math.round((h2(tx, ty, 82) - 0.5) * 8) + (tx === 0 ? -5 : tx === COLS - 1 ? 5 : 0), oy = Math.round((h2(tx, ty, 83) - 0.5) * 6) + (ty === 0 ? 4 : ty === ROWS - 1 ? 16 : 0);
        tree(tx, ty, kind, seed, ox, oy);
        if (ty === 0 || ty === ROWS - 1) tree(tx, ty, h2(tx, ty, 84) < 0.4 ? 2 : 0, (seed + 1) % 4, 16, oy - 14 + (ty === 0 ? -2 : 6));
        else tree(tx, ty, h2(tx, ty, 85) < 0.35 ? 2 : 0, (seed + 2) % 4, tx === 0 ? -16 : 16, 14);
    }
    // 街の中の木
    tree(6, 2, 0, 1, -2, -6); tree(13, 2, 0, 2, 2, -6); tree(6, 4, 1, 0, -6, -4); tree(13, 4, 1, 3, 6, -4);
    tree(5, 7, 3, 1, 0, -2); tree(14, 7, 3, 2, 0, -2); tree(1, 7, 2, 0, 0, -4); tree(18, 7, 0, 3, 2, -4); tree(1, 1, 2, 2, 4, 2); tree(18, 1, 2, 1, -4, 2); tree(18, 10, 3, 3, 0, -6); tree(1, 4, 0, 0, -2, 4);

    // 建物
    const build = (tx: number, ty: number, o: HouseOpt) => { const sp = house(o), X = tx * TILE, Y = ty * TILE; put(Y + o.h, l => {
        l.rect(X + 5, Y + o.h, o.w + 4, 5, '#12301f', 0.26); l.rect(X + o.w, Y + Math.round(o.h * 0.5) + 8, 8, o.h - Math.round(o.h * 0.5) - 8, '#12301f', 0.26);
        sp.stamp(l, X - HM, Y - HTOP);
        const dw = o.dbl ? 32 : 18, dx = X + Math.round((o.w - dw) / 2);                                    // 戸口の踏み石
        l.rect(dx - 5, Y + o.h, dw + 10, 4, STONE[3]); l.rect(dx - 5, Y + o.h, dw + 10, 1, STONE[4]); l.rect(dx - 5, Y + o.h + 3, dw + 10, 1, STONE[1]); l.rect(dx - 6, Y + o.h, 1, 4, OUT); l.rect(dx + dw + 5, Y + o.h, 1, 4, OUT); l.rect(dx - 5, Y + o.h + 4, dw + 10, 1, OUT);
        if (o.dbl) { l.rect(dx - 8, Y + o.h + 5, dw + 16, 4, STONE[2]); l.rect(dx - 8, Y + o.h + 5, dw + 16, 1, STONE[4]); l.rect(dx - 8, Y + o.h + 9, dw + 16, 1, OUT); l.rect(dx - 9, Y + o.h + 5, 1, 4, OUT); l.rect(dx + dw + 8, Y + o.h + 5, 1, 4, OUT); }
    }); };
    build(7, 1, { w: 192, h: 128, roof: R_RED, dbl: true, lit: true, icon: 'duel', gable: true, chimney: 20, seed: 1, wins: [12, 36, 140, 164], banners: true });
    build(2, 2, { w: 96, h: 96, roof: R_BLUE, icon: 'zukan', seed: 2, wins: [11, 71], shut: ['#1b2c5a', '#3665b0', '#264485'], ivy: true, wall: ['#a9a69a', '#cfccc0', '#e8e6dc', '#f7f6f0'] });
    build(15, 2, { w: 96, h: 96, roof: R_GOLD, icon: 'daily', seed: 3, wins: [11, 71], chimney: 66, lit: true, shut: ['#3f2718', '#80552f', '#5e3c22'] });
    build(15, 8, { w: 96, h: 64, roof: R_PURPLE, icon: 'record', seed: 4, wins: [11, 71], shut: ['#2b1b4c', '#6548a6', '#443078'], ivy: true, wall: ['#a9a69a', '#cfccc0', '#e8e6dc', '#f7f6f0'] });

    // 練習場
    put(YY + 2, l => fenceH(YX, YX + YW).stamp(l, YX - 2, YY - 12));
    put(YY + YH - 1, l => { fenceV(YH - 4).stamp(l, YX - 3, YY - 2); fenceV(YH - 4).stamp(l, YX + YW - 5, YY - 2); });
    put(YY + YH + 4, l => { fenceH(YX, YX + 34).stamp(l, YX - 2, YY + YH - 12); fenceH(YX + 62, YX + YW).stamp(l, YX + 60, YY + YH - 12); });
    prop(target(), YX + 22, YY + 36, 7); prop(target(), YX + 48, YY + 30, 7); prop(dummy(), YX + 76, YY + 40, 7);
    { const rack = new Layer(18, 14); rack.rect(1, 3, 16, 2, WOOD[2]); rack.rect(2, 3, 2, 10, WOOD[1]); rack.rect(14, 3, 2, 10, WOOD[1]); for (const x of [5, 8, 11]) { rack.rect(x, 0, 1, 12, STONE[4]); rack.px(x, 12, WOOD[3]); rack.px(x - 1, 9, GOLD[2]); rack.px(x + 1, 9, GOLD[2]); } rack.outline(OUT); prop(rack, YX + 48, YY + 56, 6); }
    // 立て札(ルール)
    prop(noticeBoard(), 12 * TILE + 18, 11 * TILE - 1, 12);
    // 街灯・ベンチ・樽・屋台・花壇・井戸
    const LAMPS: [number, number][] = [[8 * TILE + 20, 6 * TILE - 3], [11 * TILE + 12, 6 * TILE - 3], [8 * TILE + 22, 11 * TILE - 3], [4 * TILE + 26, 6 * TILE - 3], [15 * TILE + 6, 11 * TILE - 3]];
    for (const [x, y] of LAMPS) prop(lampPost(), x, y, 5);
    prop(bench(), 7 * TILE + 4, 8 * TILE - 7, 11); prop(bench(), 13 * TILE - 4, 8 * TILE - 7, 11);
    prop(stall(), 5 * TILE + 26, 6 * TILE - 5, 20);
    prop(barrel(), 18 * TILE + 8, 6 * TILE - 6, 6); prop(barrel(), 18 * TILE + 20, 6 * TILE - 3, 6); prop(crate(), 17 * TILE + 26, 6 * TILE - 3, 6); prop(crate(), 13 * TILE + 26, 5 * TILE + 22, 6);
    prop(barrel(), 1 * TILE + 14, 6 * TILE - 4, 6);
    prop(flowerbed(1), 7 * TILE + 34, 5 * TILE + 16); prop(flowerbed(2), 12 * TILE - 2, 5 * TILE + 16);
    prop(well(), 17 * TILE + 26, 8 * TILE - 6, 13);
    prop(mailbox(), 14 * TILE + 22, 11 * TILE - 4, 4);
    prop(bush(1, '#f7a8c4'), 1 * TILE + 20, 11 * TILE - 2, 8); prop(bush(2), 18 * TILE + 10, 6 * TILE + 44, 8); prop(bush(3, '#fff3b0'), 7 * TILE + 8, 11 * TILE - 2, 8); prop(bush(4), 14 * TILE + 16, 10 * TILE + 2, 8); prop(bush(5, '#f06a5e'), 1 * TILE + 18, 8 * TILE - 4, 8); prop(bush(6), 8 * TILE + 12, 10 * TILE + 2, 8); prop(bush(7, '#ffffff'), 11 * TILE + 18, 9 * TILE + 6, 8);
    prop(rock(), 5 * TILE + 12, 9 * TILE + 20, 6); prop(rock(), 14 * TILE + 20, 8 * TILE + 14, 6); prop(mushroom(), 1 * TILE + 10, 10 * TILE + 4); prop(mushroom(), 18 * TILE + 22, 5 * TILE - 20); prop(mushroom(), 18 * TILE + 16, 8 * TILE + 30);
    // 桜の下に散った花びら
    { const r = rng(77); for (const [cx, cy] of [[5 * TILE + 16, 8 * TILE], [14 * TILE + 16, 8 * TILE], [18 * TILE + 16, 11 * TILE - 4]]) for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 30, x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy - 6 + Math.sin(a) * d * 0.55); if (x < 34 || x > TW - 34 || y > TH - 36) continue; const c = r() < 0.5 ? '#fbd7e2' : '#f3a9c0'; put(0, l => { l.px(x, y, c); if ((x + y) % 3 === 0) l.px(x + 1, y, '#fbd7e2'); }); } }
    // 住人(立ち姿)。息をするコマは、あとで重ねる
    const npcSp = NPCS.map(n => [charSprite(n.pal, n.dir, 0), charSprite(n.pal, n.dir, 0)] as const);

    // 草むらと花は、物の足元を避けて散らす
    const occ = new Layer(TW, TH); [...objs].sort((a, b) => a.y - b.y).forEach(o => o.draw(occ));
    meadow(base, path, (x, y) => occ.has(x, y) || occ.has(x, y + 3) || (x >= YX - 3 && x < YX + YW + 3 && y >= YY - 3 && y < YY + YH + 3) || PONDS.some(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2 < 37 * 37));
    objs.sort((a, b) => a.y - b.y).forEach(o => o.draw(base));
    const fgL = new Layer(TW, TH); fg.sort((a, b) => a.y - b.y).forEach(o => o.draw(fgL));

    // ── 動くもの(8コマ) ──
    const flag = (l: Layer, x: number, y: number, f: number, ph: number) => {
        l.rect(x, y, 2, 22, IRON[0]); l.rect(x, y, 1, 22, IRON[2]); l.rect(x - 1, y - 2, 4, 2, GOLD[2]); l.px(x, y - 2, GOLD[3]);
        for (let i = 0; i < 15; i++) { const wv = Math.round(Math.sin((i / 4.2) - ((f + ph) / FRAMES) * Math.PI * 2) * (i / 9)), top = y + 1 + wv, hh = i > 11 ? 9 - (i - 11) * 2 : 9;
            for (let j = 0; j < hh; j++) { let c = CLOTH[(Math.sin((i / 4.2) - ((f + ph) / FRAMES) * Math.PI * 2) > 0.2) ? 3 : 2]; if (j === 0) c = GOLD[3]; else if (j === hh - 1) c = CLOTH[0]; else if (j === 4 && i > 2 && i < 10) c = GOLD[2]; l.px(x + 2 + i, top + j + (i > 11 ? i - 11 : 0), c); }
            l.px(x + 2 + i, top - 1, OUT); l.px(x + 2 + i, top + hh + (i > 11 ? i - 11 : 0), OUT); }
    };
    const smoke = (l: Layer, x: number, y: number, f: number) => { for (let k = 0; k < 4; k++) { const ph = ((f / FRAMES) + k / 4) % 1, r = 2 + ph * 4.5, px = x + Math.sin(ph * 5 + k) * 3 + ph * 7, py = y - ph * 26; l.ell(px + 1, py + 1, r, r * 0.85, '#b9b4c0', 0.5 * (1 - ph)); l.ell(px, py, r, r * 0.85, '#ffffff', 0.85 * (1 - ph * 0.9)); } };
    const frames: Layer[] = [];
    for (let f = 0; f < FRAMES; f++) {
        const l = base.clone();
        for (const [cx, cy, s] of PONDS) pondAnim(l, cx, cy, s, f);
        smoke(l, 7 * TILE + 29, 1 * TILE - 22, f); smoke(l, 15 * TILE + 75, 2 * TILE - 22, (f + 3) % FRAMES);
        flag(l, 7 * TILE + 60, 1 * TILE - 20, f, 0); flag(l, 13 * TILE - 64, 1 * TILE - 20, f, 3);
        // 灯りのにじみ
        LAMPS.forEach(([x, y], i) => { if ((f + i * 3) % FRAMES < 2) { l.rect(x - 2, y - 33, 4, 5, '#ffffff'); l.px(x - 3, y - 31, '#fff6cf'); l.px(x + 2, y - 31, '#fff6cf'); } });
        // 住人
        NPCS.forEach((n, i) => { const sp = npcSp[i][0], up = ((f + i * 3) % FRAMES) < 4 ? 0 : 1, x = n.at[0], y = n.at[1];
            shadow(l, x + 10, y + 27, 7, 2.4, 0.3);
            if (n.flip) { for (let yy = 0; yy < sp.h; yy++) for (let xx = 0; xx < sp.w; xx++) { const q = (yy * sp.w + xx) * 4; if (sp.d[q + 3]) l.px(x + sp.w - 1 - xx, y + yy + (yy < 20 ? up : 0), `#${[sp.d[q], sp.d[q + 1], sp.d[q + 2]].map(v => v.toString(16).padStart(2, '0')).join('')}`); } }
            else { for (let yy = 0; yy < sp.h; yy++) for (let xx = 0; xx < sp.w; xx++) { const q = (yy * sp.w + xx) * 4; if (sp.d[q + 3]) l.px(x + xx, y + yy + (yy < 20 ? up : 0), `#${[sp.d[q], sp.d[q + 1], sp.d[q + 2]].map(v => v.toString(16).padStart(2, '0')).join('')}`); } }
        });
        // 屋根の鳩。ときどき首を下げる
        ([[8 * TILE + 4, 1 * TILE - 5, 0], [8 * TILE + 13, 1 * TILE - 5, 3], [16 * TILE - 8, 8 * TILE - 5, 5], [3 * TILE + 6, 2 * TILE - 5, 6]] as [number, number, number][]).forEach(([x, y, ph]) => {
            const dn = (f + ph) % FRAMES < 2 ? 1 : 0, fl = ph % 2 ? -1 : 1;
            l.rect(x - 1, y + 1, 6, 3, '#f4f1e8'); l.rect(x, y + 4, 4, 1, '#cfc9b8'); l.px(x + (fl > 0 ? -2 : 5), y + 1, '#cfc9b8'); l.px(x + (fl > 0 ? -2 : 5), y + 2, '#f4f1e8');
            const hx = x + (fl > 0 ? 4 : -1); l.rect(hx, y - 1 + dn, 2, 2, '#f4f1e8'); l.px(hx + (fl > 0 ? 2 : -1), y + dn, '#f0932a'); l.px(hx + (fl > 0 ? 1 : 0), y - 1 + dn, OUT);
            l.px(x + 1, y + 5, '#f0932a'); l.px(x + 3, y + 5, '#f0932a');
        });
        // あひる(右の池)
        { const a = (f / FRAMES) * Math.PI * 2, x = Math.round(PONDS[1][0] + 3 + Math.cos(a) * 5), y = Math.round(PONDS[1][1] - 12 + Math.sin(a) * 2);
            l.rect(x - 4, y + 3, 9, 1, WATER[4], 0.7); l.rect(x - 3, y, 7, 3, '#ffffff'); l.rect(x - 2, y + 2, 5, 1, '#d9d6da'); l.px(x - 4, y, '#ffffff'); l.rect(x + 3, y - 3, 3, 3, '#ffffff'); l.px(x + 6, y - 2, '#f0932a'); l.px(x + 7, y - 2, '#f0932a'); l.px(x + 4, y - 2, OUT); l.px(x - 6 - (f & 1), y + 3, WATER[4], 0.6); }
        // 猫。しっぽだけ動く
        { const x = 14 * TILE + 2, y = 11 * TILE - 14; shadow(l, x + 6, y + 10, 6, 2, 0.3); l.art(x, y, CAT, { k: OUT, o: '#e8943a', w: '#fff3e0', p: '#f7a8c4' }); if (f % 4 < 2) { l.px(x + 11, y + 4, OUT); l.px(x + 11, y + 5, '#e8943a'); l.px(x + 12, y + 4, OUT); } l.px(x + 3, y + 3, f === 5 ? '#e8943a' : '#2f7a3f'); l.px(x + 6, y + 3, f === 5 ? '#e8943a' : '#2f7a3f'); }
        // 蝶
        ([[4 * TILE + 20, 7 * TILE + 14, '#fff3b0', 0], [12 * TILE + 4, 5 * TILE + 8, '#f7a8c4', 3], [16 * TILE + 10, 7 * TILE + 18, '#ffffff', 5], [9 * TILE - 14, 10 * TILE + 12, '#b4e6f5', 1]] as [number, number, string, number][]).forEach(([bx, by, c, ph]) => {
            const a = ((f + ph) / FRAMES) * Math.PI * 2, x = Math.round(bx + Math.cos(a) * 7), y = Math.round(by + Math.sin(a * 2) * 3), open = (f + ph) % 2 === 0;
            l.px(x, y + 5, '#12301f', 0.25); l.px(x + 1, y + 5, '#12301f', 0.25);
            l.px(x, y, OUT); l.px(x, y + 1, OUT);
            if (open) { l.rect(x - 2, y - 1, 2, 2, c); l.rect(x + 1, y - 1, 2, 2, c); l.px(x - 1, y + 1, c); l.px(x + 1, y + 1, c); } else { l.px(x - 1, y - 1, c); l.px(x + 1, y - 1, c); l.px(x - 1, y, c); l.px(x + 1, y, c); }
        });
        frames.push(l);
    }
    return { frames, fg: fgL, hero: heroSheet() };
}
export function buildTown(): TownArt { const a = buildLayers(); return { frames: a.frames.map(l => l.canvas()), fg: a.fg.canvas(), hero: a.hero.canvas() }; }
