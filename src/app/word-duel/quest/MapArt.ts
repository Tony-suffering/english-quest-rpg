/**
 * 旅の地図の絵。16ドットのタイルを、1ドットずつ計算で描く(絵の素材を持たない)。
 * 本人(2026-12-07)「ちゃんとマップもしあげてね？いまのままだとジョークだよ？」
 *   - それまでは丸と三角を重ねた絵で、道が丸い塊になり、池が四角く欠け、草が判子の列になっていた
 *   - ここでは昔の携帯ゲーム機の地図と同じ作りにする: 道・水辺・草むらは角を丸めた「面」で描き、ふちの1ドットを濃くする。
 *     木・岩・建物は光を左上から当てて、3〜4段の色で立体にする
 *   - 2枚に分けて描く。base = 歩く相棒より下(地面・幹・壁)。top = 相棒より上(木のてっぺん・屋根・門)。相棒が木の裏や門の下を通れる
 * 画面には2倍(1マス32px)で、にじませずに出す(WalkMap.tsx)。
 */

export const PX = 16;
export type Tile = ',' | '.' | 'g' | 'T' | 'w' | 'B' | 'f';
type P = { x: number; y: number };
export type MapPts = { gym: P; house: P; exit: P; town: P; legend: P; start: P };
type C = [number, number, number];
export type Pal = { ground: string; dot: string; path: string; pathEdge: string; grass: string; grassDark: string; tip: string; tree: 'tree' | 'rock' | 'crag' | 'pine' | 'pillar'; leaf: string; leafDark: string; water: string; water2: string; flower: string };

const hex = (h: string): C => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
/** f > 0 で白へ、f < 0 で黒へ寄せる */
const sh = (c: C, f: number): C => f >= 0 ? [c[0] + (255 - c[0]) * f, c[1] + (255 - c[1]) * f, c[2] + (255 - c[2]) * f] : [c[0] * (1 + f), c[1] * (1 + f), c[2] * (1 + f)];
const mixc = (a: C, b: C, t: number): C => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** 場所で決まる乱数(0〜1)。同じ土地は、いつも同じ絵 */
const hash = (x: number, y: number, s: number) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

class Buf {
    d: Uint8ClampedArray;
    constructor(public w: number, public h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
    set(x: number, y: number, c: C, a = 1) {
        x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
        const i = (y * this.w + x) * 4, d = this.d;
        if (a >= 1 || d[i + 3] === 0) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.max(d[i + 3], a * 255); if (a >= 1) d[i + 3] = 255; }
        else { d[i] = d[i] + (c[0] - d[i]) * a; d[i + 1] = d[i + 1] + (c[1] - d[i + 1]) * a; d[i + 2] = d[i + 2] + (c[2] - d[i + 2]) * a; }
    }
    img(): ImageData { const im = new ImageData(this.w, this.h); im.data.set(this.d); return im; }
    rect(x: number, y: number, w: number, h: number, c: C, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, a); }
}

/** タイルの集まりを、角の丸い1枚の面にする(1 = 面の中) */
function region(g: Tile[][], W: number, H: number, pred: (t: Tile) => boolean, r: number): Uint8Array {
    const WP = W * PX, HP = H * PX, m = new Uint8Array(WP * HP);
    const is = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && pred(g[y][x]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (is(x, y)) for (let j = 0; j < PX; j++) m.fill(1, (y * PX + j) * WP + x * PX, (y * PX + j) * WP + x * PX + PX);
    const out = (i: number, j: number) => (r - i - .5) ** 2 + (r - j - .5) ** 2 > r * r;   // 角から i, j ドット入った所が、丸の外か
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const cut = is(x, y) && !is(x + sx, y) && !is(x, y + sy);                                   // 出っぱった角: 削る
        const fill = !is(x, y) && is(x + sx, y) && is(x, y + sy) && is(x + sx, y + sy);                 // へこんだ角: 埋める
        if (!cut && !fill) continue;
        for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) {
            if (!out(i, j)) continue;
            const px = x * PX + (sx < 0 ? i : PX - 1 - i), py = y * PX + (sy < 0 ? j : PX - 1 - j);
            m[py * WP + px] = cut ? 0 : 1;
        }
    }
    return m;
}
/** 面を n ドット太らせる */
function grow(m: Uint8Array, WP: number, HP: number, n: number): Uint8Array {
    let a = m;
    for (let k = 0; k < n; k++) {
        const b = new Uint8Array(a);
        for (let y = 0; y < HP; y++) for (let x = 0; x < WP; x++) {
            if (a[y * WP + x]) continue;
            if ((x > 0 && a[y * WP + x - 1]) || (x < WP - 1 && a[y * WP + x + 1]) || (y > 0 && a[(y - 1) * WP + x]) || (y < HP - 1 && a[(y + 1) * WP + x])) b[y * WP + x] = 1;
        }
        a = b;
    }
    return a;
}

type Put = (x: number, y: number, c: C, a?: number) => void;
/** 光を左上から当てた丸いかたまり。tones は暗い順に4色 */
function blob(put: Put, cx: number, cy: number, rx: number, ry: number, tones: C[], seed: number, rough = .24) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, d = dx * dx + dy * dy;
        if (d > 1) continue;
        const v = (-dx * .5 - dy * .7) * .5 + .5 - d * .22 + (hash(x, y, seed) - .5) * rough;
        put(x, y, d > .8 && v < .62 ? tones[0] : v < .34 ? tones[0] : v < .52 ? tones[1] : v < .76 ? tones[2] : tones[3]);
    }
}

const BROWN: C = [107, 74, 42], BROWN_D: C = [62, 40, 20], INK: C = [42, 30, 14], CREAM: C = [243, 234, 211], GOLD: C = [246, 200, 95], STONE: C = [205, 196, 172];

/** 地図を2枚の絵にする */
export function renderMap(g: Tile[][], W: number, H: number, pal: Pal, land: number, pts: MapPts): { base: ImageData; top: ImageData; w: number; h: number } {
    const WP = W * PX, HP = H * PX;
    const base = new Buf(WP, HP), top = new Buf(WP, HP);
    const ground = hex(pal.ground), dot = hex(pal.dot), path = hex(pal.path), pathE = hex(pal.pathEdge), grass = hex(pal.grass), grassD = hex(pal.grassDark), tip = hex(pal.tip);
    const leaf = hex(pal.leaf), leafD = hex(pal.leafDark), water = hex(pal.water), water2 = hex(pal.water2), flower = hex(pal.flower);
    const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < W && y < H ? g[y][x] : 'T');
    const S = land * 13;

    // ── 地面: 大きな色むら + 細かい粒 + 土地ごとの模様 ──
    for (let y = 0; y < HP; y++) for (let x = 0; x < WP; x++) {
        const big = hash(x >> 5, y >> 5, S + 1) * .5 + hash((x + 16) >> 4, (y + 9) >> 4, S + 2) * .5;
        let c = sh(ground, (big - .5) * .1);
        const h = hash(x, y, S + 3);
        if (h < .07) c = mixc(c, dot, .7); else if (h < .12) c = sh(c, -.08);
        base.set(x, y, c);
    }
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) for (let k = 0; k < 3; k++) {
        if (hash(tx, ty, S + 10 + k) > .55) continue;
        const x = tx * PX + Math.floor(hash(tx, ty, S + 20 + k) * 12) + 2, y = ty * PX + Math.floor(hash(tx, ty, S + 30 + k) * 11) + 3;
        if (land === 500 || land === 900) { const c = mixc(ground, grassD, .5), l = mixc(ground, tip, .45); base.set(x - 1, y, c); base.set(x - 1, y - 1, l); base.set(x + 1, y, c); base.set(x + 1, y - 1, c); base.set(x, y - 2, l); base.set(x + 2, y - 2, l); }
        else if (land === 700) { const c = sh(ground, -.13); for (let i = 0; i < 6; i++) base.set(x + i, y + (i === 0 || i === 5 ? 0 : -1), c); for (let i = 1; i < 5; i++) base.set(x + i, y - 2, sh(ground, .18)); }
        else if (land === 800) { const c = mixc(ground, [150, 185, 215], .55); for (let i = 0; i < 5; i++) base.set(x + i, y, c); for (let i = 1; i < 4; i++) base.set(x + i, y + 1, c); if (k === 0) { base.set(x + 6, y - 3, [255, 255, 255]); base.set(x + 7, y - 2, sh(ground, -.1)); } }
        else { const c = sh(ground, -.16); base.set(x, y, c); base.set(x + 1, y - 1, c); base.set(x + 2, y - 1, c); base.set(x + 3, y, c); base.set(x + 1, y, sh(ground, .2)); base.set(x + 2, y, sh(ground, .2)); }
    }
    // 木や岩の足もとは、ひと回り暗い
    const tm = grow(region(g, W, H, t => t === 'T', 5), WP, HP, 2);
    for (let y = 0; y < HP; y++) for (let x = 0; x < WP; x++) if (tm[y * WP + x] && (x + y) % 2 === 0) base.set(x, y, [0, 0, 0], .16);

    // ── 草むら: 面のふちを濃く、中は葉先の列 ──
    const gm = region(g, W, H, t => t === 'g', 4);
    const gAt = (x: number, y: number) => x >= 0 && y >= 0 && x < WP && y < HP && gm[y * WP + x] === 1;
    for (let y = 0; y < HP; y++) for (let x = 0; x < WP; x++) {
        if (!gAt(x, y)) { if (gAt(x, y - 1) || gAt(x, y - 2)) base.set(x, y, [0, 0, 0], .2); continue; }   // 草むらの下に落ちる影
        const edge = !gAt(x - 1, y) || !gAt(x + 1, y) || !gAt(x, y + 1);
        const topE = !gAt(x, y - 1);
        // 8ドットごとの株: 葉が3本、V字に開く
        const cx = x & 7, cy = (y + ((x >> 3) & 1) * 4) & 7;
        let c = sh(grass, (hash(x >> 3, (y + ((x >> 3) & 1) * 4) >> 3, S + 40) - .5) * .12);
        if (cy >= 6) c = grassD;
        else if ((cx === 1 && cy >= 2) || (cx === 6 && cy >= 2) || (cx === 3 && cy >= 1) || (cx === 4 && cy >= 3)) c = sh(grass, .16);
        if ((cx === 3 && cy === 0) || (cx === 1 && cy === 1) || (cx === 6 && cy === 1)) c = tip;
        if ((cx === 2 && cy >= 3) || (cx === 5 && cy >= 3) || (cx === 0 && cy >= 4) || (cx === 7 && cy >= 4)) c = grassD;
        if (edge) c = sh(grassD, -.18);
        if (topE) c = hash(x, y, S + 41) < .5 ? tip : sh(grass, .16);
        base.set(x, y, c);
    }

    // ── 水: 岸の帯 → 水 → 白い波打ちぎわ → さざ波 ──
    const wm = region(g, W, H, t => t === 'w', 6);
    const shore = grow(wm, WP, HP, 3), shoreOut = grow(shore, WP, HP, 1);
    const shoreC: C = land === 800 ? [220, 235, 245] : mixc(path, ground, .25);
    const wAt = (x: number, y: number) => x >= 0 && y >= 0 && x < WP && y < HP && wm[y * WP + x] === 1;
    for (let y = 0; y < HP; y++) for (let x = 0; x < WP; x++) {
        const i = y * WP + x;
        if (!shoreOut[i]) continue;
        if (!shore[i]) { base.set(x, y, [0, 0, 0], .18); continue; }
        if (!wm[i]) { base.set(x, y, hash(x, y, S + 50) < .12 ? sh(shoreC, -.12) : shoreC); continue; }
        const e1 = !wAt(x - 1, y) || !wAt(x + 1, y) || !wAt(x, y - 1) || !wAt(x, y + 1);
        const e2 = !e1 && (!wAt(x - 2, y) || !wAt(x + 2, y) || !wAt(x, y - 2) || !wAt(x, y + 2));
        const deep = wAt(x - 5, y) && wAt(x + 5, y) && wAt(x, y - 5) && wAt(x, y + 5);
        let c = deep ? sh(water, -.1) : water;
        if (land === 800) { if ((x + y * 2) % 13 < 2 || (x * 2 - y + 400) % 29 === 0) c = sh(water2, .35); }      // 氷のすじ
        else if (((x + (y >> 2) * 5) % 12 < 4) && y % 4 === 1 && hash(x >> 2, y >> 2, S + 51) < .6) c = water2;   // さざ波
        if (e2) c = mixc(water, water2, .6);
        if (e1) c = !wAt(x, y - 1) ? sh(water, -.3) : [255, 255, 255];   // 奥の岸は影、手前は白い泡
        base.set(x, y, c);
    }

    // ── 道: ふちどり → 道 → 小石・板の目・敷石 ──
    const pm = region(g, W, H, t => t === '.', 4), pOut = grow(pm, WP, HP, 1);
    const pAt = (x: number, y: number) => x >= 0 && y >= 0 && x < WP && y < HP && pm[y * WP + x] === 1;
    for (let y = 0; y < HP; y++) for (let x = 0; x < WP; x++) {
        const i = y * WP + x;
        if (!pOut[i]) continue;
        if (gAt(x, y)) continue;                                               // 草むらが道にかぶる所は、草むらを残す
        if (!pm[i]) { base.set(x, y, sh(pathE, -.28)); continue; }
        const e1 = !pAt(x - 1, y) || !pAt(x + 1, y) || !pAt(x, y - 1) || !pAt(x, y + 1);
        let c = sh(path, (hash(x >> 2, y >> 2, S + 60) - .5) * .07);
        const h = hash(x, y, S + 61);
        if (land === 600) { if (y % 5 === 0) c = sh(pathE, -.12); else if (h < .1) c = sh(path, -.1); if (y % 5 === 2 && x % 16 === 3) c = sh(pathE, -.4); if (x % 16 === 9 && (y / 5 | 0) % 2 === 0 && y % 5 !== 0) c = sh(pathE, -.05); }
        else if (land === 900) { const row = (y / 8) | 0, bx = (x + (row % 2) * 6) % 12; if (y % 8 === 0 || bx === 0) c = pathE; else if (y % 8 === 1 || bx === 1) c = sh(path, .25); }
        else if (h < .06) c = sh(pathE, -.08); else if (h < .11) c = sh(path, .3);
        if (e1) c = pathE;
        else if (!pAt(x, y - 2) || !pAt(x - 2, y)) c = sh(c, -.05);
        else if (!pAt(x, y + 2) || !pAt(x + 2, y)) c = sh(c, .12);
        base.set(x, y, c);
    }

    // ── 花・小石・切り株 ──
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
        const t = g[ty][tx], ox = tx * PX, oy = ty * PX;
        if (t === 'f') for (let k = 0; k < 3; k++) {
            const x = ox + 2 + Math.floor(hash(tx, ty, S + 70 + k) * 11), y = oy + 3 + Math.floor(hash(tx, ty, S + 73 + k) * 10);
            const c = k === 1 ? sh(flower, .35) : flower;
            base.set(x, y + 2, mixc(ground, grassD, .7)); base.set(x, y + 1, mixc(ground, grassD, .7));
            base.set(x - 1, y, c); base.set(x + 1, y, c); base.set(x, y - 1, c); base.set(x, y + 1, c); base.set(x, y, [255, 252, 235]);
            base.set(x - 1, y + 1, sh(flower, -.25), .7);
        } else if (t === ',' && hash(tx, ty, S + 80) < .09) {
            const x = ox + 3 + Math.floor(hash(tx, ty, S + 81) * 8), y = oy + 6 + Math.floor(hash(tx, ty, S + 82) * 6);
            const st = land === 800 ? ([200, 215, 228] as C) : ([150, 146, 138] as C);
            base.rect(x, y, 4, 2, st); base.rect(x + 1, y - 1, 2, 1, sh(st, .3)); base.rect(x, y + 2, 4, 1, sh(st, -.35)); base.set(x + 4, y + 1, [0, 0, 0], .2); base.set(x + 4, y + 2, [0, 0, 0], .2);
        }
    }

    // ── 立っている物: 木・岩・柱。自分のマスより上は top へ(相棒がうしろを通れる) ──
    const cutPut = (cut: number): Put => (x, y, c, a) => (y < cut ? top : base).set(x, y, c, a);
    const L4: C[] = [sh(leafD, -.25), leafD, leaf, sh(leaf, .28)];
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
        if (g[ty][tx] !== 'T') continue;
        const ox = tx * PX + Math.round((hash(tx, ty, S + 90) - .5) * 3), oy = ty * PX, s = Math.floor(hash(tx, ty, S + 91) * 1000);
        const put = cutPut(oy - 1);
        // 足もとの影
        for (let y = 0; y < 4; y++) for (let x = -1; x < 18; x++) if (((x - 8.5) / 9) ** 2 + ((y - 1.5) / 2) ** 2 <= 1) base.set(ox + x + 1, oy + 12 + y, [0, 0, 0], .22);
        if (pal.tree === 'tree') {
            base.rect(ox + 6, oy + 7, 4, 8, BROWN); base.rect(ox + 6, oy + 7, 1, 8, BROWN_D); base.rect(ox + 9, oy + 7, 1, 8, BROWN_D); base.rect(ox + 5, oy + 14, 6, 1, BROWN_D); base.set(ox + 7, oy + 10, sh(BROWN, .25));
            const big = hash(tx, ty, S + 92) < .5 ? 1 : 0;
            blob(put, ox + 8, oy + 1 - big, 8.4, 8.6 + big, L4, s);
            blob(put, ox + 5.5, oy - 3 - big, 4.2, 3.6, [L4[1], L4[2], L4[3], sh(leaf, .42)], s + 1, .3);
            blob(put, ox + 11, oy + 2, 3.4, 3, [L4[1], L4[2], L4[2], L4[3]], s + 2, .3);
            if (hash(tx, ty, S + 93) < .22) { const fx = ox + 4 + (s % 8), fy = oy + 2 + (s % 4); put(fx, fy, [226, 72, 60]); put(fx + 1, fy, [180, 40, 36]); put(fx, fy - 1, [255, 170, 150]); }
        } else if (pal.tree === 'pine') {
            base.rect(ox + 7, oy + 10, 3, 5, BROWN_D);
            for (let k = 0; k < 3; k++) { const ay = oy - 12 + k * 6, hw0 = 2 + k * 1.2; for (let j = 0; j < 9; j++) { const hw = Math.round(hw0 + j * .72); for (let i = -hw; i <= hw; i++) { const snow = j < 2 + (hash(ox + i, ay + j, s) < .5 ? 1 : 0) && i <= hw * .4; put(ox + 8 + i, ay + j, snow ? [250, 252, 255] : i === -hw || i === hw || j === 8 ? sh(leafD, -.3) : i > 0 ? leafD : hash(ox + i, ay + j, s + 5) < .2 ? sh(leaf, .2) : leaf); } } }
        } else if (pal.tree === 'pillar') {
            const broken = hash(tx, ty, S + 94) < .35, t0 = broken ? oy - 2 + (s % 4) : oy - 10;
            const st = leaf, li = sh(leaf, .3), dk = leafD;
            for (let y = t0; y < oy + 13; y++) for (let x = 3; x < 13; x++) put(ox + x, y, x === 3 || x === 12 ? sh(dk, -.3) : x < 6 ? li : x > 9 ? dk : (x % 2 ? st : sh(st, -.07)));
            if (broken) for (let x = 3; x < 13; x++) { const j = Math.floor(hash(ox + x, 0, s) * 3); for (let y = 0; y < j; y++) put(ox + x, t0 + y, [0, 0, 0], 0); put(ox + x, t0 + j, sh(dk, -.3)); }
            else { for (let x = 1; x < 15; x++) { put(ox + x, t0, sh(dk, -.3)); put(ox + x, t0 + 1, li); put(ox + x, t0 + 2, st); put(ox + x, t0 + 3, sh(dk, -.3)); } }
            base.rect(ox + 1, oy + 12, 14, 3, st); base.rect(ox + 1, oy + 12, 14, 1, li); base.rect(ox + 1, oy + 15, 14, 1, sh(dk, -.3));
        } else if (pal.tree === 'crag') {
            const T4: C[] = [sh(leafD, -.25), leafD, leaf, sh(leaf, .3)];
            blob(put, ox + 8, oy + 8, 8, 7, T4, s, .16); blob(put, ox + 7, oy - 1, 5.5, 8, T4, s + 1, .16); blob(put, ox + 10.5, oy + 3, 3.5, 5, T4, s + 2, .16);
            for (let k = 0; k < 3; k++) { const y = oy - 4 + k * 5; for (let x = 3; x < 12; x++) if (hash(x, y, s) < .7) put(ox + x, y + ((x >> 2) & 1), sh(leafD, -.12), .55); }
        } else {
            const T4: C[] = [sh(leafD, -.3), leafD, leaf, sh(leaf, .35)];
            const tall = hash(tx, ty, S + 95) < .4 ? 3 : 0;
            blob(put, ox + 8, oy + 8 - tall, 7.6, 6.6 + tall, T4, s, .14);
            blob(put, ox + 5.5, oy + 5 - tall, 3.6, 3, [T4[1], T4[2], T4[3], sh(leaf, .5)], s + 1, .14);
            if (hash(tx, ty, S + 96) < .45) { put(ox + 3, oy + 12, [86, 122, 84]); put(ox + 4, oy + 12, [86, 122, 84]); put(ox + 4, oy + 11, [120, 158, 112]); put(ox + 11, oy + 13, [86, 122, 84]); }
        }
    }

    // ── 建物 ──
    const roofC: C = hex(land === 800 ? '#5B7FA0' : land === 600 ? '#2F6E96' : land === 700 ? '#B4532A' : land === 900 ? '#B8941E' : '#C2410C');
    const window8 = (b: Put, x: number, y: number) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) b(x + i, y + j, i === 0 || j === 0 || i === 8 || j === 8 ? BROWN_D : i === 4 || j === 4 ? BROWN : (i + j < 7 ? [198, 232, 246] : [124, 184, 216])); b(x - 1, y + 9, BROWN); for (let i = 0; i < 11; i++) b(x - 1 + i, y + 9, sh(BROWN, .15)); };
    const roof = (b: Put, x: number, y: number, w: number, h: number, c: C, snow: boolean) => {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const inset = Math.max(0, 3 - j);                                   // 上の角を少し落とす
            if (i < inset || i >= w - inset) continue;
            const row = (j / 4) | 0, sx = (i + (row % 2) * 4) % 8;
            let col = sh(c, .14 - (j / h) * .32);
            if (j % 4 === 3) col = sh(col, -.22); else if (sx === 0) col = sh(col, -.14); else if (j % 4 === 0) col = sh(col, .12);
            if (snow && j < 5 + (hash(x + i, 0, 7) < .5 ? 1 : 0) + ((i % 9) < 3 ? 2 : 0)) col = j === 0 ? [255, 255, 255] : [236, 244, 252];
            if (i === inset || i === w - inset - 1 || j === 0) col = sh(c, -.5);
            if (j >= h - 2) col = sh(c, -.55);
            b(x + i, y + j, col);
        }
    };
    const wall = (b: Put, x: number, y: number, w: number, h: number, c: C, tex = 0) => {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            let col = j < 3 ? sh(c, -.22 + j * .06) : sh(c, (hash(x + (i >> 2), y + (j / 5 | 0), 3) - .5) * .05);
            if (j % 5 === 4) col = sh(c, tex === 1 ? -.32 : -.12);
            if (tex === 1 && j % 5 === 0) col = sh(c, .16);
            if (tex === 2 && j % 5 !== 4 && (i + ((j / 5 | 0) % 2) * 4) % 8 === 0) col = sh(c, -.13);
            if (j >= h - 3) col = (i + (j % 2) * 3) % 6 === 0 ? sh(STONE, -.3) : j === h - 3 ? sh(STONE, .15) : STONE;
            if (i === 0 || i === w - 1) col = BROWN_D;
            if (j === h - 1) col = sh(STONE, -.45);
            b(x + i, y + j, col);
        }
    };
    const door = (b: Put, x: number, y: number, w: number, h: number, glow: boolean) => {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const arch = j < 3 && (i < 3 - j || i >= w - (3 - j));
            if (arch) continue;
            let col: C = i === 0 || i === w - 1 || j === 0 || (j === 1 && (i < 3 || i > w - 4)) ? GOLD : i === (w >> 1) || i === (w >> 1) - 1 ? BROWN_D : (j % 4 === 3 ? sh(BROWN, -.2) : BROWN);
            if (glow && i > 1 && i < w - 2 && j > 1) col = mixc(col, [255, 240, 190], .35 * (1 - j / h));
            if ((i === (w >> 1) - 3 || i === (w >> 1) + 2) && j === (h >> 1) + 1) col = GOLD;
            b(x + i, y + j, col);
        }
    };
    {   // ジム: 幅5マス・奥行き3マス。扉のマスだけ歩ける。土地ごとに建物がちがう(森=丸太小屋、港=帆柱のある船小屋、塔=時計塔、峠=石の山小屋、城=胸壁と見張り塔)
        const ox = (pts.gym.x - 2) * PX, oy = (pts.gym.y - 2) * PX, put = cutPut(oy);
        const wallC: C = land === 500 ? [156, 108, 62] : land === 700 ? [228, 206, 160] : land === 800 ? [178, 188, 200] : land === 900 ? [224, 216, 198] : CREAM;
        const gRoof: C = land === 500 ? [47, 122, 52] : roofC;
        for (let x = -2; x < 5 * PX + 4; x++) for (let y = 0; y < 5; y++) base.set(ox + x, oy + 3 * PX - 1 + y, [0, 0, 0], .2);
        wall(put, ox + 2, oy + 18, 76, 30, wallC, land === 500 ? 1 : land === 600 ? 0 : 2);
        if (land === 600) for (let i = 1; i < 75; i++) { put(ox + 2 + i, oy + 36, [47, 110, 150]); put(ox + 2 + i, oy + 37, [47, 110, 150]); }
        if (land === 900) {
            // 胸壁: 屋根のかわりに石の壁の上端と、でこぼこ
            for (let j = 0; j < 30; j++) for (let i = 0; i < 82; i++) { const top2 = j < 6 && ((i / 6) | 0) % 2 === 1; if (top2) continue; put(ox - 1 + i, oy - 12 + j, i === 0 || i === 81 || j === 29 ? sh(STONE, -.5) : j === (((i / 6) | 0) % 2 ? 6 : 0) ? sh(STONE, .25) : (j % 6 === 5 || (i + ((j / 6 | 0) % 2) * 5) % 10 === 0) ? sh(STONE, -.2) : STONE); }
            for (const tx of [-3, 71]) {
                for (let j = 0; j < 48; j++) for (let i = 0; i < 14; i++) put(ox + tx + i, oy - 26 + j, i === 0 || i === 13 ? sh(STONE, -.5) : i < 4 ? sh(STONE, .2) : i > 9 ? sh(STONE, -.18) : j % 6 === 5 ? sh(STONE, -.2) : STONE);
                for (let j = 0; j < 9; j++) for (let i = -j; i <= j; i++) put(ox + tx + 7 + i, oy - 35 + j, i === -j || i === j ? sh(gRoof, -.5) : i < 0 ? sh(gRoof, .2) : gRoof);
                for (let j = 0; j < 7; j++) put(ox + tx + 7, oy - 42 + j, INK);
                for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) put(ox + tx + 8 + i, oy - 42 + j, [200, 40, 40]);
                for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) put(ox + tx + 6 + i, oy - 10 + j * 0 + 2, INK);
            }
        } else roof(put, ox - 1, oy - 12, 82, 32, gRoof, land === 800);
        // 正面の切妻と、金の紋
        for (let j = 0; j < 20; j++) for (let i = -j - 2; i <= j + 2; i++) { const e = i === -j - 2 || i === j + 2 || i === -j - 1 || i === j + 1; put(ox + 40 + i, oy - 2 + j, e ? sh(gRoof, -.5) : j > 16 ? sh(wallC, -.18) : land === 500 ? sh(wallC, .1) : CREAM); }
        blob(put, ox + 40, oy + 9, 5.5, 5.5, [sh(GOLD, -.45), sh(GOLD, -.15), GOLD, [255, 246, 200]], 9, .1);
        put(ox + 40, oy + 7, INK); put(ox + 39, oy + 9, INK); put(ox + 40, oy + 9, INK); put(ox + 41, oy + 9, INK); put(ox + 40, oy + 11, INK); put(ox + 38, oy + 11, INK); put(ox + 42, oy + 11, INK);
        if (land === 700) {
            // 時計塔: 屋根の上にのびる塔と文字盤
            for (let j = 0; j < 34; j++) for (let i = 0; i < 22; i++) put(ox + 29 + i, oy - 40 + j, i === 0 || i === 21 ? sh(wallC, -.55) : i < 5 ? sh(wallC, .15) : i > 16 ? sh(wallC, -.2) : (j % 5 === 4 || (i + ((j / 5 | 0) % 2) * 4) % 8 === 0) ? sh(wallC, -.14) : wallC);
            for (let j = 0; j < 12; j++) for (let i = -j - 1; i <= j + 1; i++) put(ox + 40 + i, oy - 52 + j, i === -j - 1 || i === j + 1 || j === 11 ? sh(gRoof, -.5) : i < 0 ? sh(gRoof, .18) : gRoof);
            blob(put, ox + 40, oy - 27, 8, 8, [INK, [228, 220, 196], [250, 244, 226], [255, 255, 255]], 4, .02);
            for (let k = 0; k < 6; k++) put(ox + 40, oy - 27 - k, INK); for (let k = 0; k < 4; k++) put(ox + 40 + k, oy - 27, INK);
            for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) put(ox + 40 + dx, oy - 27 + dy, [180, 60, 40]);
            put(ox + 40, oy - 54, GOLD); put(ox + 40, oy - 53, GOLD);
        }
        if (land === 600) {
            // 帆柱と旗
            for (let j = 0; j < 30; j++) { put(ox + 66, oy - 40 + j, BROWN_D); put(ox + 67, oy - 40 + j, BROWN); }
            for (let i = 0; i < 12; i++) { put(ox + 61 + i, oy - 30, BROWN_D); }
            for (let j = 0; j < 7; j++) for (let i = 0; i < 11 - j; i++) put(ox + 68 + i, oy - 40 + j, j === 3 ? [255, 255, 255] : gRoof);
            for (let j = 0; j < 14; j++) for (let i = 0; i < 10; i++) if (i <= j * .8 + 1) put(ox + 56 + (9 - i), oy - 28 + j, i === 0 ? sh(CREAM, -.2) : CREAM);
        }
        if (land === 800) {
            for (let j = 0; j < 12; j++) for (let i = 0; i < 7; i++) put(ox + 58 + i, oy - 22 + j, i === 0 || i === 6 || j === 0 ? sh(STONE, -.5) : j < 3 ? [250, 252, 255] : (i + j) % 3 === 0 ? sh(STONE, -.2) : STONE);
            for (let k = 0; k < 4; k++) blob(put, ox + 61 + k * 2, oy - 27 - k * 5, 2.5 + k * .8, 2 + k * .6, [[210, 218, 226], [226, 232, 238], [240, 244, 248], [255, 255, 255]], 30 + k, .1);
        }
        window8(put, ox + 8, oy + 24); window8(put, ox + 20, oy + 24); window8(put, ox + 52, oy + 24); window8(put, ox + 64, oy + 24);
        door(put, ox + 32, oy + 26, 16, 22, true);
        for (const bx of [28, 49]) { for (let j = 0; j < 12; j++) for (let i = 0; i < 3; i++) put(ox + bx + i, oy + 22 + j, j > 9 && i !== 1 ? wallC : i === 0 ? sh(gRoof, .2) : gRoof); }   // 扉の両わきの旗
        if (land === 500) for (const bx of [3, 68]) blob(put, ox + bx + 4, oy + 43, 5, 4, L4, bx, .3);   // 丸太小屋のわきの茂み
    }
    {   // 住人の家: 幅3マス・奥行き2マス
        const ox = (pts.house.x - 1) * PX, oy = (pts.house.y - 1) * PX, put = cutPut(oy);
        for (let x = -1; x < 3 * PX + 3; x++) for (let y = 0; y < 4; y++) base.set(ox + x, oy + 2 * PX - 1 + y, [0, 0, 0], .2);
        wall(put, ox + 2, oy + 9, 44, 23, [247, 238, 214]);
        for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) put(ox + 34 + i, oy - 16 + j, i === 0 || i === 4 || j === 0 ? sh(STONE, -.5) : j === 1 ? sh(STONE, .2) : (i + j) % 3 === 0 ? sh(STONE, -.2) : STONE);
        roof(put, ox - 1, oy - 9, 50, 20, hex(land === 800 ? '#6E86A8' : '#9A3412'), land === 800);
        window8(put, ox + 6, oy + 15); door(put, ox + 19, oy + 14, 10, 18, false);
        for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) put(ox + 36 + i, oy + 18 + j, j > 4 ? (i === 2 || i === 3 ? BROWN_D : [0, 0, 0]) : i === 0 || i === 5 || j === 0 ? [110, 20, 20] : [200, 50, 44], j > 4 && i !== 2 && i !== 3 ? 0 : 1);   // 郵便受け
    }
    {   // 町の門: 石の柱2本に、緑の瓦。相棒は下をくぐる(全部 top)
        const ox = pts.town.x * PX, oy = pts.town.y * PX, put: Put = (x, y, c, a) => top.set(x, y, c, a);
        for (const px of [-4, 15]) for (let j = 0; j < 22; j++) for (let i = 0; i < 5; i++) put(ox + px + i, oy - 7 + j, i === 0 || i === 4 || j === 21 ? sh(STONE, -.5) : j % 6 === 5 ? sh(STONE, -.2) : i === 1 ? sh(STONE, .25) : STONE);
        roof(put, ox - 8, oy - 15, 32, 9, [31, 95, 74], land === 800);
        for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) put(ox + 2 + i, oy - 6 + j, i === 0 || i === 11 || j === 0 || j === 4 ? INK : GOLD);
        for (let i = 0; i < 8; i += 2) put(ox + 4 + i, oy - 4, INK);
        for (let x = 1; x < 15; x++) for (let y = 0; y < 16; y++) if (hash(x, y, 77) < .1 + y * .012) base.set(ox + x, oy + y, [255, 244, 196], .5);   // 門の中の光
    }
    {   // 道しるべ: 次の土地へ
        const ox = pts.exit.x * PX, oy = pts.exit.y * PX, left = pts.exit.x === 1, put: Put = (x, y, c, a) => top.set(x, y, c, a);
        for (let j = 0; j < 13; j++) { put(ox + 7, oy - 4 + j, BROWN_D); put(ox + 8, oy - 4 + j, BROWN); }
        for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) {
            const tipX = left ? i : 13 - i, cutC = tipX < 3 && (j < 3 - tipX || j > 3 + tipX);
            if (cutC) continue;
            put(ox + 1 + i, oy - 11 + j, j === 0 || j === 6 || i === 0 || i === 13 ? BROWN_D : j === 1 ? [222, 184, 120] : [190, 148, 30]);
        }
        for (let k = 0; k < 3; k++) { const ax = left ? 5 + k : 10 - k; put(ox + ax, oy - 8 - k + 2, [255, 246, 200]); put(ox + ax, oy - 8 + k - 2 + 2, [255, 246, 200]); }
        base.rect(ox + 6, oy + 9, 4, 1, [0, 0, 0], .25);
    }
    {   // 伝説の祠: 石の台
        const ox = pts.legend.x * PX, oy = pts.legend.y * PX;
        for (let j = 0; j < 6; j++) for (let i = 0; i < 14 - (j < 2 ? 4 : 0); i++) base.set(ox + 1 + (j < 2 ? 2 : 0) + i, oy + 9 + j, j === 0 || j === 2 ? sh(STONE, .2) : j === 5 ? sh(STONE, -.45) : (i + j) % 5 === 0 ? sh(STONE, -.15) : STONE);
        for (const px of [2, 12]) { base.set(ox + px, oy + 8, GOLD); base.set(ox + px, oy + 7, [255, 246, 200]); }
    }
    return { base: base.img(), top: top.img(), w: WP, h: HP };
}

/** 草むらに入った相棒の足もとにかぶせる葉(16×8、下半分だけ) */
export function grassFeet(pal: Pal): ImageData {
    const b = new Buf(PX, 8), grass = hex(pal.grass), grassD = hex(pal.grassDark), tip = hex(pal.tip);
    for (let x = 0; x < PX; x++) {
        const cx = x & 7, hgt = cx === 3 ? 8 : cx === 1 || cx === 6 ? 6 : cx === 4 ? 5 : 3;
        for (let j = 0; j < hgt; j++) b.set(x, 7 - j, j === hgt - 1 ? tip : cx === 2 || cx === 5 || cx === 0 || cx === 7 ? grassD : j < 2 ? grassD : sh(grass, .14));
    }
    return b.img();
}

export type Look = 'kai' | 'dan' | 'elder' | 'boss';
/** 地図に立つ人。look で髪と服が変わる。elder は土地ごとの住人 */
export function personSprite(look: Look, land = 500): ImageData {
    const b = new Buf(16, 20);
    const skin: C = [246, 208, 170], skinD = sh(skin, -.2);
    const E: Record<number, { hair: C; top: C; legs: C; hat?: C; beard?: boolean }> = {
        500: { hair: [150, 150, 150], top: [86, 140, 76], legs: [110, 80, 50], beard: true },
        600: { hair: [60, 44, 30], top: [36, 78, 130], legs: [70, 70, 90], hat: [230, 230, 235] },
        700: { hair: [140, 90, 40], top: [220, 130, 50], legs: [90, 70, 50] },
        800: { hair: [40, 40, 50], top: [200, 50, 44], legs: [50, 60, 80], hat: [250, 250, 255] },
        900: { hair: [80, 80, 90], top: [160, 168, 180], legs: [110, 116, 128], hat: [190, 196, 206] },
    };
    const S = look === 'kai' ? { hair: [206, 210, 224] as C, top: [36, 46, 104] as C, legs: [26, 28, 44] as C }
        : look === 'dan' ? { hair: [238, 238, 242] as C, top: [238, 238, 242] as C, legs: [150, 152, 162] as C }
            : look === 'boss' ? { hair: [96, 86, 120] as C, top: [250, 250, 252] as C, legs: [250, 250, 252] as C }
                : E[land] || E[500];
    // 足と靴
    for (const lx of [5, 9]) { b.rect(lx, 15, 2, 3, S.legs); b.rect(lx, 18, 2, 1, INK); }
    if (look === 'boss') { b.rect(4, 15, 8, 4, S.top); for (let x = 4; x < 12; x += 2) b.set(x, 18, sh(S.top, -.2)); }
    // 体と腕
    b.rect(4, 10, 8, 5, S.top); b.rect(4, 14, 8, 1, sh(S.top, -.22)); b.rect(4, 10, 1, 5, sh(S.top, .18));
    b.rect(3, 10, 1, 4, sh(S.top, -.1)); b.rect(12, 10, 1, 4, sh(S.top, -.2)); b.set(3, 14, skin); b.set(12, 14, skinD);
    if (look === 'dan') { b.rect(7, 11, 2, 3, [255, 255, 255]); b.set(7, 14, [170, 170, 180]); b.set(8, 14, [170, 170, 180]); b.set(6, 12, [170, 170, 180]); b.set(9, 12, [170, 170, 180]); }
    if (look === 'kai') { b.rect(7, 10, 2, 5, [30, 30, 40]); b.rect(6, 10, 1, 5, GOLD); b.rect(9, 10, 1, 5, GOLD); b.rect(4, 14, 8, 1, GOLD); }
    if (look === 'boss') { b.rect(7, 10, 2, 5, GOLD); }
    // 顔
    b.rect(4, 3, 8, 7, skin); b.rect(4, 9, 8, 1, skinD); b.rect(11, 4, 1, 5, skinD);
    b.set(6, 6, INK); b.set(9, 6, INK); b.set(6, 5, look === 'boss' ? INK : skin); b.set(7, 8, skinD); b.set(8, 8, skinD);
    // 髪
    b.rect(4, 1, 8, 3, S.hair); b.rect(3, 2, 1, 4, S.hair); b.rect(12, 2, 1, 4, sh(S.hair, -.2)); b.rect(5, 1, 3, 1, sh(S.hair, .3)); b.set(4, 4, S.hair); b.set(11, 4, sh(S.hair, -.2));
    if (look === 'dan') { b.rect(3, 2, 1, 8, S.hair); b.rect(12, 2, 1, 8, sh(S.hair, -.15)); b.rect(4, 4, 8, 1, sh(S.hair, -.12)); b.rect(5, 7, 6, 2, [70, 70, 84]); }   // 頭巾と口当て
    if (look === 'boss') { b.rect(3, 2, 1, 11, S.hair); b.rect(12, 2, 1, 11, sh(S.hair, -.2)); }
    if (look === 'kai') { b.set(5, 0, S.hair); b.set(8, 0, S.hair); b.set(10, 0, sh(S.hair, -.15)); b.set(13, 3, sh(S.hair, -.2)); b.set(2, 3, S.hair); b.rect(4, 4, 3, 1, S.hair); }   // はねた銀髪
    const hat = (S as { hat?: C }).hat;
    if (hat) { b.rect(4, 0, 8, 3, hat); b.rect(3, 3, 10, 1, sh(hat, -.25)); b.rect(5, 0, 3, 1, sh(hat, .35)); if (look === 'kai') b.rect(11, 3, 3, 1, hat); }
    if ((S as { beard?: boolean }).beard) { b.rect(5, 8, 6, 2, [235, 235, 235]); b.rect(6, 10, 4, 1, [215, 215, 215]); }
    // ふちどり
    const d = new Uint8Array(16 * 20); for (let i = 0; i < 320; i++) d[i] = b.d[i * 4 + 3] ? 1 : 0;
    for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) {
        if (d[y * 16 + x]) continue;
        if ((x > 0 && d[y * 16 + x - 1]) || (x < 15 && d[y * 16 + x + 1]) || (y > 0 && d[(y - 1) * 16 + x]) || (y < 19 && d[(y + 1) * 16 + x])) b.set(x, y, INK);
    }
    return b.img();
}
