/**
 * カード対戦(単語パック)の街の、建物の中のドット絵。
 * 本人(2026-11-30)「建物の中も。それぞれの建物にもっとちゃんと本格的な機能がないと、はりぼてだよね？」
 *   - 建物(と練習場)ごとに1部屋。奥の壁ぞいに 左・中・右 の3つの家具があり、それぞれが機能の入口(a / b / c)
 *   - 大きさと描き方は街と同じ(640×416、1マス32ドット、8コマ)。出口は手前のまん中
 * iwasaki とトニオラボで同じファイルを置く。
 */

import { Layer, TILE, TW, TH, FRAMES, OUT, WOOD, STONE, GOLD, IRON, CLOTH, GRASS, DIRT, LEAF, R_RED, R_BLUE, h2, vnoise, bay, tone, clamp, rng, shadow, charSprite, windowAt, barrel, crate, target, dummy, fenceH, fenceV, treeSprite, bush, CAT, type CharPal } from './DuelTownArt';

export type RoomKey = 'duel' | 'zukan' | 'daily' | 'record' | 'practice';
export type Place = { at: [number, number]; box: [number, number, number, number]; tag: [number, number] };
export type RoomDef = { walk: (x: number, y: number) => boolean; places: Record<string, Place>; start: [number, number]; exit: [number, number][] };

const FX0 = 128, FX1 = 512, FY0 = 128, FY1 = 352, WY0 = 48;
const PLACES: Record<string, Place> = {
    a: { at: [5, 5], box: [4.2, 2.4, 2.6, 1.6], tag: [5.5, 1.5] },
    b: { at: [9, 5], box: [8.2, 2.4, 3.6, 1.6], tag: [10, 1.5] },
    c: { at: [14, 5], box: [13.2, 2.4, 2.6, 1.6], tag: [14.5, 1.5] },
};
const BLOCK: Record<RoomKey, [number, number][]> = {
    duel: [[4, 7], [5, 7], [6, 7], [4, 8], [5, 8], [6, 8], [13, 7], [14, 7], [15, 7], [13, 8], [14, 8], [15, 8]],
    zukan: [[4, 7], [5, 7], [6, 7], [4, 8], [5, 8], [6, 8], [13, 7], [14, 7], [15, 7], [13, 8], [14, 8], [15, 8], [4, 10], [15, 10]],
    daily: [[4, 8], [4, 9], [4, 10], [15, 8], [15, 9], [15, 10], [12, 5], [6, 7], [7, 7], [6, 8], [7, 8], [12, 7], [13, 7], [12, 8], [13, 8]],
    record: [[4, 8], [5, 8], [4, 9], [5, 9], [14, 8], [15, 8], [15, 10]],
    practice: [[4, 8], [15, 8], [4, 10], [15, 10], [12, 5]],
};
export const ROOMS = Object.fromEntries((Object.keys(BLOCK) as RoomKey[]).map(k => {
    const blocked = new Set(BLOCK[k].map(([x, y]) => y * 100 + x));
    const walk = (x: number, y: number) => ((y === 11 && (x === 9 || x === 10)) || (x >= 4 && x <= 15 && y >= 5 && y <= 10)) && !blocked.has(y * 100 + x);
    return [k, { walk, places: PLACES, start: [9, 10], exit: [[9, 11], [10, 11]] } as RoomDef];
})) as Record<RoomKey, RoomDef>;

// ── 部屋の箱(床・壁・出口) ──
type Shell = { floor: 'plank' | 'tile' | 'slab'; wall: string[]; trim: string[]; rug?: string[]; mat: string[] };
function shell(l: Layer, o: Shell, seed: number) {
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) l.px(x, y, h2(x >> 1, y >> 1, seed) < 0.08 ? '#1f1711' : '#17110d');
    // 床
    for (let y = FY0; y < FY1 + 32; y++) for (let x = FX0; x < FX1; x++) {
        if (y >= FY1 && (x < 288 || x >= 352)) continue;
        let c: string;
        if (o.floor === 'plank') {
            const row = (y - FY0) >> 4, ly = (y - FY0) & 15, off = (row & 1) * 40 + Math.floor(h2(row, 0, seed) * 30), pi = Math.floor((x + off) / 80), lx = (x + off) % 80, F = ['#7e5632', '#91663e', '#a3764a', '#b58757', '#c59868'];
            let t = 1 + Math.floor(h2(pi, row, seed + 1) * 3);
            if (h2(x >> 3, y, seed + 2) < 0.1) t -= 1;
            c = F[clamp(t, 0, 4)];
            if (lx === 0 || ly === 15) c = '#5a3a20'; else if (ly === 0) c = F[clamp(t + 1, 0, 4)];
            if ((lx === 3 || lx === 76) && ly === 7) c = '#4a2e18';
        } else if (o.floor === 'tile') {
            const tx = (x - FX0) >> 5, ty = (y - FY0) >> 5, lx = (x - FX0) & 31, ly = (y - FY0) & 31, dk = (tx + ty) & 1;
            c = dk ? (h2(x, y, seed) < 0.06 ? '#a5afbd' : '#b3bdcb') : (h2(x, y, seed) < 0.06 ? '#d2cab8' : '#e0d9c8');
            if (lx === 0 || ly === 0) c = dk ? '#ccd5e0' : '#f2ecde'; else if (lx === 31 || ly === 31) c = dk ? '#8d97a6' : '#b9b09c';
        } else {
            const row = Math.floor((y - FY0) / 24), ly = (y - FY0) % 24, off = (row & 1) * 24, si = Math.floor((x + off) / 48), lx = (x + off) % 48;
            c = STONE[2 + Math.floor(h2(si, row, seed) * 2)]; if (h2(x, y, seed + 4) < 0.05) c = STONE[2];
            if (lx === 0 || ly === 23) c = STONE[0]; else if (lx === 1 || ly === 0) c = STONE[4];
        }
        l.px(x, y, c);
    }
    // 敷物
    if (o.rug) { const R = o.rug;
        for (let y = 164; y < FY1 - 6; y++) for (let x = 292; x < 348; x++) { const e = Math.min(x - 292, 347 - x, y - 164, FY1 - 7 - y); let c = R[1]; if (e < 1) c = R[0]; else if (e < 3) c = GOLD[2]; else if (e < 4) c = R[0]; else if (((x + y) % 16 < 2 || (x - y + 640) % 16 < 2) && e > 6) c = R[2]; l.px(x, y, c); }
    }
    // 奥の壁
    for (let y = WY0; y < FY0; y++) for (let x = FX0 - 16; x < FX1 + 16; x++) {
        let c: string;
        if (y < WY0 + 6) c = y === WY0 ? o.trim[3] : y === WY0 + 5 ? o.trim[0] : o.trim[2];
        else if (y < 104) { const st = (x >> 4) & 1; c = o.wall[st ? 2 : 1]; if (y < WY0 + 10) c = o.wall[0]; if (h2(x >> 1, y >> 1, seed + 5) < 0.05) c = o.wall[3]; if ((x & 15) === 0) c = o.wall[0]; }
        else { const lx = (x - FX0 + 16) % 24, ly = y - 104; c = o.trim[2]; if (ly === 0) c = o.trim[3]; else if (ly === 1 || lx === 0) c = o.trim[0]; else if (lx === 1 || ly === 3) c = o.trim[3]; else if (lx === 23 || ly === 20) c = o.trim[1]; if (ly > 21) c = o.trim[0]; }
        l.px(x, y, c);
    }
    for (let y = FY0; y < FY0 + 7; y++) for (let x = FX0; x < FX1; x++) if (y < FY0 + 4 || bay(x, y) < 0.5) l.px(x, y, '#1a120c', 0.3);   // 壁が床に落とす影
    // 左右と手前の壁(上から見た厚み)
    const cap = (x: number, y: number, w: number, h: number) => { l.rect(x, y, w, h, '#3a2416'); l.rect(x, y, w, 2, '#6b4526'); l.rect(x, y + h - 2, w, 2, '#22140b'); if (h > w) { l.rect(x, y, 2, h, '#5a3a20'); l.rect(x + w - 2, y, 2, h, '#22140b'); } };
    cap(FX0 - 16, WY0, 16, FY1 + 16 - WY0); cap(FX1, WY0, 16, FY1 + 16 - WY0); cap(FX0 - 16, FY1, 176, 16); cap(352, FY1, 176, 16);
    l.rect(FX0 - 17, WY0 - 1, FX1 - FX0 + 34, 1, OUT); l.rect(FX0 - 17, WY0, 1, FY1 + 16 - WY0, OUT); l.rect(FX1 + 16, WY0, 1, FY1 + 16 - WY0, OUT); l.rect(FX0 - 17, FY1 + 16, 177, 1, OUT); l.rect(352, FY1 + 16, 177, 1, OUT);
    // 出口の敷物と、外の光
    for (let y = FY1 + 2; y < FY1 + 30; y++) for (let x = 292; x < 348; x++) { const e = Math.min(x - 292, 347 - x, y - FY1 - 2, FY1 + 29 - y); l.px(x, y, e < 1 ? o.mat[0] : e < 3 ? GOLD[2] : (x + y) % 6 < 3 ? o.mat[1] : o.mat[2]); }
    for (let y = FY1 + 30; y < TH; y++) for (let x = 284; x < 356; x++) l.px(x, y, '#fff6cf', 0.5 * (1 - (y - FY1 - 30) / (TH - FY1 - 30)) * (1 - Math.abs(x - 320) / 40));
}

// ── 家具 ──
function sprite(w: number, h: number, draw: (l: Layer) => void, line = true): Layer { const l = new Layer(w, h); draw(l); return line ? l.outline(OUT) : l; }
const BOOKS = ['#b02f3c', '#3665b0', '#2f7a52', '#c1852b', '#6548a6', '#8a5a2e', '#d9cfc0', '#1f5a6a', '#a8243a', '#4a82c0'];
function shelf(w: number, h: number, seed: number, rows = 3): Layer {
    return sprite(w + 2, h + 2, l => {
        l.rect(1, 1, w, h, WOOD[1]); l.rect(1, 1, w, 2, WOOD[3]); l.rect(1, 1, 2, h, WOOD[2]); l.rect(w - 1, 1, 2, h, WOOD[0]);
        const rh = Math.floor((h - 4) / rows), r = rng(seed * 13 + 7);
        for (let k = 0; k < rows; k++) { const y0 = 3 + k * rh;
            l.rect(3, y0, w - 4, rh - 3, '#2a1a10'); l.rect(3, y0 + rh - 3, w - 4, 3, WOOD[2]); l.rect(3, y0 + rh - 3, w - 4, 1, WOOD[4]);
            let x = 4; while (x < w - 5) { const bw = 2 + Math.floor(r() * 3), bh = Math.min(rh - 5, 6 + Math.floor(r() * (rh - 9))), c = BOOKS[Math.floor(r() * BOOKS.length)];
                if (r() < 0.09) { x += 3; continue; }
                l.rect(x, y0 + rh - 3 - bh, bw, bh, c); l.rect(x, y0 + rh - 3 - bh, 1, bh, '#ffffff', 0.25); l.rect(x + bw - 1, y0 + rh - 3 - bh, 1, bh, '#000000', 0.25); if (bh > 8) { l.rect(x, y0 + rh - 3 - bh + 2, bw, 1, GOLD[3]); l.rect(x, y0 + rh - 6, bw, 1, GOLD[2]); }
                x += bw; } }
    });
}
function table(w: number, h: number, cloth?: string[]): Layer {
    return sprite(w + 2, h + 8, l => {
        for (const x of [3, w - 4]) { l.rect(x, h - 2, 3, 8, WOOD[0]); l.rect(x, h - 2, 1, 8, WOOD[2]); }
        l.rect(1, 1, w, h, cloth ? cloth[1] : WOOD[3]); l.rect(1, 1, w, 2, cloth ? cloth[2] : WOOD[4]); l.rect(1, h - 4, w, 4, cloth ? cloth[0] : WOOD[1]); l.rect(1, h - 4, w, 1, cloth ? cloth[1] : WOOD[2]);
        if (!cloth) for (let x = 8; x < w; x += 14) l.rect(x, 3, 1, h - 7, WOOD[2]);
    });
}
function openBook(): Layer { return sprite(24, 14, l => { l.rect(1, 3, 22, 9, '#8a2a22'); l.rect(2, 2, 10, 9, '#fbf6e6'); l.rect(12, 2, 10, 9, '#f2ead6'); l.rect(11, 2, 2, 9, '#d9cfc0'); for (let y = 4; y < 10; y += 2) { l.rect(3, y, 7, 1, '#9a8c74'); l.rect(14, y, 7 - (y % 4), 1, '#9a8c74'); } l.rect(2, 10, 20, 1, '#d9cfc0'); }); }
function candle(l: Layer, x: number, y: number) { l.rect(x - 2, y + 6, 6, 2, GOLD[1]); l.rect(x - 2, y + 6, 6, 1, GOLD[3]); l.rect(x, y, 2, 6, '#f4ecdc'); l.px(x + 1, y + 2, '#d9cfc0'); l.px(x + 1, y + 4, '#d9cfc0'); }
function flame(l: Layer, x: number, y: number, f: number, big = 1) {
    const s = [0, 1, 0, -1, 0, 1, -1, 0][f % FRAMES];
    for (let k = 0; k < big; k++) { const X = x + k * 5 - (big - 1) * 2 + (k % 2 ? -s : s), h = 4 + (big > 1 ? 4 + ((f + k * 3) % 3) * 2 : (f % 2));
        l.rect(X - 1, y - h + 2, 3, h - 1, '#f0803a'); l.rect(X, y - h, 1, 3, '#f0803a'); l.rect(X, y - h + 3, 1, h - 3, '#ffd76a'); l.px(X, y - 1, '#fff6cf'); if (big > 1) { l.px(X - 2, y - 1, '#e0452f'); l.px(X + 2, y - 1, '#e0452f'); } }
}
function banner(l: Layer, x: number, y: number, c: string[]) {
    l.rect(x - 2, y, 16, 2, GOLD[1]); l.rect(x - 2, y, 16, 1, GOLD[3]);
    for (let j = 0; j < 34; j++) for (let i = 0; i < 12; i++) { if (j > 28 && Math.abs(i - 5.5) < j - 28) continue; let k = c[i < 2 ? 3 : i > 9 ? 1 : 2]; if (i === 0 || i === 11) k = GOLD[2]; if (j % 10 === 9) k = c[1]; l.px(x + i, y + 2 + j, k); }
    l.art(x + 3, y + 10, ['..gg..', '.gwwg.', 'gwwwwg', 'gwwwwg', '.gwwg.', '..gg..'], { g: GOLD[3], w: '#fbf6e6' });
}
function paper(l: Layer, x: number, y: number, w: number, h: number, pin: string, tint = '#fbf6e6') { l.rect(x + 1, y + 1, w, h, '#000000', 0.25); l.rect(x, y, w, h, tint); l.rect(x, y + h - 1, w, 1, '#d9cfc0'); for (let j = 3; j < h - 2; j += 2) l.rect(x + 1, y + j, w - 2 - (j % 4 ? 0 : 2), 1, '#a89a80'); l.px(x + (w >> 1), y, pin); l.px(x + (w >> 1), y + 1, pin); }
function stool(): Layer { return sprite(12, 12, l => { l.rect(2, 6, 2, 5, WOOD[0]); l.rect(8, 6, 2, 5, WOOD[0]); l.ell(5.5, 4, 5, 3.4, WOOD[3]); l.ell(5, 3.4, 3.6, 2, WOOD[4]); }); }
function mug(l: Layer, x: number, y: number) { l.rect(x, y, 5, 6, WOOD[3]); l.rect(x, y, 5, 1, '#fff6cf'); l.rect(x, y + 2, 5, 1, IRON[1]); l.rect(x + 5, y + 2, 2, 3, WOOD[2]); l.rect(x, y + 5, 5, 1, WOOD[1]); }
function plant(): Layer { return sprite(20, 30, l => { l.rect(5, 20, 10, 9, '#a5553f'); l.rect(4, 19, 12, 3, '#c7765a'); l.rect(5, 27, 10, 2, '#7a3a2c'); for (const [x, y, r] of [[10, 10, 7], [5, 13, 5], [15, 13, 5], [10, 5, 5]]) { l.ell(x, y, r, r, LEAF[1]); l.ell(x - 1, y - 1, r - 2, r - 2, LEAF[3]); l.px(x - 2, y - 2, LEAF[4]); } }); }
const P_SKIN = ['#d99a78', '#f4c9a4', '#fde0c4'];
const NPC: Record<string, CharPal> = {
    clerk: { hair: ['#5a2a1c', '#8a4a2a', '#b56a3a'], skin: P_SKIN, coat: ['#1f4a3a', '#2f6e58', '#4a9a78'], legs: ['#2f3848', '#48556b'], long: true, scarf: ['#b8941e', '#f6c85f', '#fff2a8'] },
    librarian: { hair: ['#2a2a3a', '#45455a', '#6a6a85'], skin: P_SKIN, coat: ['#27478a', '#3f6fc0', '#7fa8ea'], legs: ['#2f3848', '#48556b'], long: true, skirt: true },
    printer: { hair: ['#1e1a24', '#35303f', '#5a5263'], skin: ['#b87a58', '#dba27c', '#f0c4a0'], coat: ['#8a5a12', '#c4882a', '#e9b84e'], legs: ['#2f3848', '#48556b'] },
    granny: { hair: ['#a8a6b3', '#d6d4dc', '#f6f5f8'], skin: ['#c98a68', '#eab892', '#fbd5b5'], coat: ['#6a2a4a', '#9a4a6e', '#c87a9a'], legs: ['#3a3340', '#5a5263'], skirt: true, long: true },
    coach: { hair: ['#3a2416', '#5e3c22', '#80552f'], skin: ['#b87a58', '#dba27c', '#f0c4a0'], coat: ['#5a1422', '#b02f3c', '#d4544e'], legs: ['#3a3340', '#5a5263'], scarf: ['#bcb6a6', '#f1eee4', '#ffffff'] },
};

type Anim = (l: Layer, f: number) => void;
type Built = { base: Layer; anim: Anim[] };
const put = (l: Layer, sp: Layer, cx: number, by: number, sh = 0) => { if (sh) shadow(l, cx + 1, by - 1, sh, Math.max(2, sh * 0.3), 0.3); sp.stamp(l, cx - sp.w / 2, by - sp.h); };
const npc = (l: Layer, p: CharPal, x: number, y: number, dir = 0) => { shadow(l, x + 10, y + 27, 7, 2.4, 0.3); charSprite(p, dir, 0).stamp(l, x, y); };

function guild(): Built {
    const l = new Layer(TW, TH), anim: Anim[] = [];
    shell(l, { floor: 'plank', wall: ['#a58a66', '#c9b08a', '#d6bf9a', '#e6d3b0'], trim: WOOD, rug: [CLOTH[0], CLOTH[2], CLOTH[1]], mat: [CLOTH[0], CLOTH[2], CLOTH[1]] }, 11);
    // 掲示板(左)
    l.rect(141, 57, 70, 50, OUT); l.rect(142, 58, 68, 48, WOOD[1]); l.rect(142, 58, 68, 2, WOOD[3]);
    for (let y = 62; y < 102; y++) for (let x = 146; x < 206; x++) l.px(x, y, h2(x, y, 3) < 0.2 ? '#b98f58' : '#c9a06a');
    paper(l, 149, 65, 14, 16, '#c92f3a'); paper(l, 167, 64, 16, 12, '#3665b0', '#fff3c0'); paper(l, 187, 66, 14, 18, GOLD[2]); paper(l, 151, 84, 12, 14, '#2f7a52', '#f2ead6'); paper(l, 167, 80, 16, 18, '#c92f3a'); l.rect(170, 84, 10, 2, '#c92f3a');
    put(l, table(52, 16), 176, 152, 20); put(l, openBook(), 176, 140);
    // 受付(中)。奥に棚、手前に長い台
    put(l, shelf(104, 46, 3, 2), 320, 106);
    for (let k = 0; k < 5; k++) { l.rect(276 + k * 20, 66, 8, 12, ['#f2ead6', '#e6d3b0', '#fbf6e6'][k % 3]); l.rect(276 + k * 20, 66, 8, 2, CLOTH[2]); }
    npc(l, NPC.clerk, 310, 104);
    put(l, sprite(140, 40, c => { c.rect(1, 1, 138, 12, WOOD[3]); c.rect(1, 1, 138, 2, WOOD[4]); c.rect(1, 11, 138, 2, WOOD[1]); c.rect(3, 13, 134, 26, WOOD[2]); for (let x = 3; x < 137; x += 22) { c.rect(x, 13, 2, 26, WOOD[0]); c.rect(x + 4, 17, 14, 18, WOOD[1]); c.rect(x + 4, 17, 14, 1, WOOD[0]); c.rect(x + 5, 18, 12, 1, WOOD[3]); } c.rect(3, 36, 134, 3, WOOD[0]);
        c.rect(22, 0, 14, 5, '#fbf6e6'); c.rect(24, 2, 9, 1, '#a89a80'); c.rect(100, 0, 6, 5, GOLD[2]); c.rect(101, 0, 4, 1, GOLD[3]); c.rect(102, -1, 2, 1, GOLD[1]); c.rect(60, 0, 20, 4, '#8a2a22'); c.rect(61, 0, 18, 3, '#fbf6e6'); }), 320, 164, 60);
    // 帳簿(右)
    l.rect(441, 59, 46, 40, OUT); l.rect(442, 60, 44, 38, WOOD[2]); l.rect(442, 60, 44, 2, WOOD[4]);
    l.ell(464, 79, 13, 15, GOLD[1]); l.ell(464, 78, 11, 13, CLOTH[2]); l.rect(463, 66, 2, 25, GOLD[3]); l.rect(454, 77, 20, 2, GOLD[3]); l.ell(464, 78, 3, 3, GOLD[3]);
    put(l, sprite(60, 34, c => { c.rect(1, 1, 58, 10, WOOD[3]); c.rect(1, 1, 58, 2, WOOD[4]); c.rect(3, 11, 54, 22, WOOD[2]); c.rect(3, 11, 54, 2, WOOD[0]); c.rect(8, 16, 18, 12, WOOD[1]); c.rect(34, 16, 18, 12, WOOD[1]); c.px(17, 22, GOLD[3]); c.px(43, 22, GOLD[3]); }), 464, 160, 26);
    put(l, openBook(), 460, 134); candle(l, 484, 122); anim.push((q, f) => flame(q, 485, 122, f));
    // 飾り
    banner(l, 222, 58, CLOTH); banner(l, 406, 58, CLOTH);
    for (const tx of [140, 420]) { put(l, table(80, 34), tx + 40, 284, 34); mug(l, tx + 12, 236); mug(l, tx + 48, 248); l.rect(tx + 28, 240, 12, 8, '#fbf6e6'); l.rect(tx + 30, 242, 8, 1, '#a89a80'); l.rect(tx + 30, 244, 6, 1, '#a89a80'); put(l, stool(), tx + 16, 298); put(l, stool(), tx + 62, 298); put(l, stool(), tx + 16, 232); put(l, stool(), tx + 62, 232); }
    put(l, barrel(), 142, 348, 6); put(l, barrel(), 500, 348, 6); put(l, crate(), 158, 350, 6);
    for (const sx of [250, 388]) { l.rect(sx, 74, 4, 8, IRON[0]); l.rect(sx - 2, 82, 8, 2, IRON[1]); anim.push((q, f) => flame(q, sx + 1, 74, f + sx)); }
    return { base: l, anim };
}
function library(): Built {
    const l = new Layer(TW, TH), anim: Anim[] = [];
    shell(l, { floor: 'tile', wall: ['#7a8aa0', '#9fb0c6', '#adbdd2', '#c6d3e3'], trim: ['#2a2238', '#453a5e', '#5e5280', '#8275a8'], rug: [R_BLUE[0], R_BLUE[2], R_BLUE[1]], mat: [R_BLUE[0], R_BLUE[2], R_BLUE[1]] }, 22);
    // 奥の壁いっぱいの本棚
    put(l, shelf(120, 92, 1, 4), 190, 150, 50); put(l, shelf(120, 92, 2, 4), 450, 150, 50);
    put(l, sprite(14, 80, c => { c.rect(1, 0, 2, 80, WOOD[3]); c.rect(11, 0, 2, 80, WOOD[2]); for (let y = 6; y < 78; y += 9) { c.rect(1, y, 12, 2, WOOD[4]); c.rect(1, y + 2, 12, 1, WOOD[1]); } }), 236, 156);
    // 目録の机(中)
    l.rect(271, 55, 98, 56, OUT); l.rect(272, 56, 96, 54, WOOD[1]); l.rect(272, 56, 96, 2, WOOD[3]);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = 276 + i * 15, y = 60 + j * 12; l.rect(x, y, 13, 10, WOOD[2]); l.rect(x, y, 13, 1, WOOD[4]); l.rect(x, y + 9, 13, 1, WOOD[0]); l.rect(x + 4, y + 3, 5, 3, '#fbf6e6'); l.px(x + 6, y + 7, GOLD[3]); }
    npc(l, NPC.librarian, 310, 104);
    put(l, sprite(112, 36, c => { c.rect(1, 1, 110, 12, '#6a5a8a'); c.rect(1, 1, 110, 2, '#8a7ab0'); c.rect(1, 11, 110, 2, '#453a5e'); c.rect(3, 13, 106, 22, '#5e5280'); for (let x = 3; x < 109; x += 26) { c.rect(x, 13, 2, 22, '#2a2238'); c.rect(x + 5, 17, 17, 14, '#453a5e'); c.rect(x + 6, 18, 15, 1, '#8275a8'); } c.rect(3, 32, 106, 3, '#2a2238'); }), 320, 164, 50);
    put(l, openBook(), 300, 138); l.rect(340, 124, 2, 10, GOLD[1]); l.rect(335, 120, 12, 5, '#2f7a52'); l.rect(335, 120, 12, 1, '#5aab55'); l.rect(336, 133, 10, 2, GOLD[2]);
    // 修繕台(右手前の机)
    put(l, table(60, 18), 452, 166, 24);
    l.rect(430, 148, 12, 8, '#fbf6e6'); l.rect(430, 148, 5, 8, '#f2ead6'); l.line(435, 148, 437, 155, '#8a2a22');                                  // 破れた札
    l.rect(450, 144, 8, 10, GOLD[2]); l.rect(450, 144, 8, 2, WOOD[3]); l.rect(450, 152, 8, 2, WOOD[3]); l.rect(451, 147, 6, 1, GOLD[3]); l.rect(451, 150, 6, 1, GOLD[0]);   // 糸巻き
    l.line(458, 150, 470, 146, GOLD[3]); l.rect(470, 144, 1, 6, STONE[4]);                                                                         // 糸と針
    // 読書机
    for (const tx of [140, 420]) { put(l, table(80, 34, [R_BLUE[1], R_BLUE[2], R_BLUE[3]]), tx + 40, 284, 34); const b = openBook(); b.stamp(l, tx + 10, 240); l.rect(tx + 44, 246, 14, 4, BOOKS[1]); l.rect(tx + 46, 242, 14, 4, BOOKS[0]); l.rect(tx + 45, 238, 14, 4, BOOKS[3]); candle(l, tx + 68, 236); anim.push((q, f) => flame(q, tx + 69, 236, f + tx)); put(l, stool(), tx + 20, 298); put(l, stool(), tx + 60, 298); }
    put(l, plant(), 144, 350, 7); put(l, plant(), 496, 350, 7);
    return { base: l, anim };
}
function printRoom(): Built {
    const l = new Layer(TW, TH), anim: Anim[] = [];
    shell(l, { floor: 'slab', wall: ['#a58a66', '#c9b08a', '#d6bf9a', '#e6d3b0'], trim: ['#3a2a16', '#5e4420', '#80602e', '#a8823e'], mat: ['#6a3d10', '#c1852b', '#955e1b'] }, 33);
    // 暦(左)
    l.rect(151, 57, 50, 50, OUT); l.rect(152, 58, 48, 48, '#fbf6e6'); l.rect(152, 58, 48, 9, '#c92f3a'); l.rect(152, 58, 48, 1, '#ee8a6c'); l.rect(160, 55, 3, 5, IRON[1]); l.rect(189, 55, 3, 5, IRON[1]);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const x = 155 + i * 6, y = 70 + j * 7, k = j * 7 + i; l.rect(x, y, 5, 6, k < 19 ? '#fff3c0' : '#f2ead6'); if (k < 19 && k % 3 !== 1) { l.px(x + 1, y + 3, '#c92f3a'); l.px(x + 2, y + 4, '#c92f3a'); l.px(x + 3, y + 2, '#c92f3a'); } if (k === 19) { l.rect(x, y, 5, 6, GOLD[3]); } }
    put(l, sprite(56, 30, c => { c.rect(1, 1, 54, 6, WOOD[3]); c.rect(1, 1, 54, 2, WOOD[4]); c.rect(2, 7, 52, 22, WOOD[2]); c.rect(4, 10, 23, 16, WOOD[1]); c.rect(29, 10, 23, 16, WOOD[1]); c.px(24, 18, GOLD[3]); c.px(31, 18, GOLD[3]); c.rect(2, 27, 52, 2, WOOD[0]); }), 176, 158, 24);
    // 印刷機(中)
    const press = (f: number) => sprite(108, 104, c => {
        for (const x of [6, 92]) { c.rect(x, 4, 10, 98, WOOD[1]); c.rect(x, 4, 3, 98, WOOD[3]); c.rect(x + 8, 4, 2, 98, WOOD[0]); }
        c.rect(2, 2, 104, 10, WOOD[2]); c.rect(2, 2, 104, 2, WOOD[4]); c.rect(2, 10, 104, 2, WOOD[0]);
        c.rect(50, 12, 8, 36, IRON[1]); for (let y = 14; y < 46; y += 4) c.rect(50, y, 8, 1, IRON[2]); c.rect(50, 12, 2, 36, IRON[2]);                    // ねじ
        const a = (f / FRAMES) * Math.PI * 2; c.line(54 - Math.cos(a) * 26, 26 - Math.sin(a) * 3, 54 + Math.cos(a) * 26, 26 + Math.sin(a) * 3, WOOD[4]); c.rect(Math.round(54 + Math.cos(a) * 26) - 2, Math.round(26 + Math.sin(a) * 3) - 2, 4, 4, GOLD[2]); c.rect(Math.round(54 - Math.cos(a) * 26) - 2, Math.round(26 - Math.sin(a) * 3) - 2, 4, 4, GOLD[2]);   // 取っ手
        const dn = f % FRAMES < 4 ? 0 : 3;
        c.rect(22, 46 + dn, 64, 10, IRON[1]); c.rect(22, 46 + dn, 64, 2, IRON[2]); c.rect(22, 54 + dn, 64, 2, IRON[0]);                                  // 押し板
        c.rect(16, 66, 76, 8, WOOD[3]); c.rect(16, 66, 76, 2, WOOD[4]); c.rect(26, 62, 56, 5, '#fbf6e6'); c.rect(30, 63, 30, 1, '#3a2a22'); c.rect(30, 65, 22, 1, '#3a2a22');   // 版と紙
        c.rect(16, 74, 76, 28, WOOD[2]); c.rect(20, 78, 68, 20, WOOD[1]); c.rect(20, 78, 68, 1, WOOD[0]); c.rect(16, 100, 76, 2, WOOD[0]);
        c.ell(54, 88, 8, 8, IRON[0]); c.ell(54, 88, 6, 6, IRON[1]); for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2; c.line(54, 88, 54 + Math.cos(b) * 6, 88 + Math.sin(b) * 6, IRON[2]); } c.px(54, 88, GOLD[3]);   // 歯車
    });
    const pr = Array.from({ length: FRAMES }, (_, f) => press(f));
    shadow(l, 322, 160, 52, 6, 0.3); anim.push((q, f) => pr[f].stamp(q, 320 - 54, 162 - 104));
    npc(l, NPC.printer, 388, 134);
    // 刷りたての束(右)
    l.rect(437, 61, 58, 34, OUT); l.rect(438, 62, 56, 32, WOOD[1]); l.rect(438, 62, 56, 2, WOOD[3]); l.rect(440, 77, 52, 2, WOOD[3]); l.rect(440, 91, 52, 2, WOOD[3]);
    for (let k = 0; k < 8; k++) { const c = ['#231a26', '#c92f3a', '#3665b0', GOLD[2]][k % 4]; l.rect(442 + k * 6, 69 + (k & 1), 4, 8 - (k & 1), c); l.rect(442 + k * 6, 67 + (k & 1), 4, 2, STONE[4]); l.rect(443 + k * 6, 84, 4, 7, ['#2f7a52', '#6548a6', '#c92f3a'][k % 3]); l.rect(443 + k * 6, 82, 4, 2, STONE[4]); }
    put(l, table(64, 18), 464, 160, 26);
    for (let k = 0; k < 4; k++) { const x = 440 + k * 12, y = 142 - (k % 2) * 3; l.rect(x - 1, y - 1, 12, 16, OUT); l.rect(x, y, 10, 14, [CLOTH[2], R_BLUE[2], GOLD[2], '#6548a6'][k]); l.rect(x, y, 10, 2, GOLD[3]); l.rect(x, y + 12, 10, 2, GOLD[1]); l.rect(x + 3, y + 5, 4, 4, '#fbf6e6'); l.px(x + 4, y + 6, GOLD[2]); }
    // 干してある刷り物
    for (const [x0, x1] of [[214, 262], [378, 428]]) { l.line(x0, 60, x1, 62, '#8a7a5a'); for (let x = x0 + 4; x < x1 - 8; x += 12) { const X = x; anim.push((q, f) => { const s = ((f + X) % FRAMES) < 4 ? 0 : 1; q.rect(X + s, 62, 9, 13, '#fbf6e6'); q.rect(X + s, 62, 9, 1, WOOD[2]); q.rect(X + 2 + s, 66, 5, 1, '#3a2a22'); q.rect(X + 2 + s, 69, 4, 1, '#3a2a22'); q.rect(X + s, 74, 9, 1, '#d9cfc0'); }); } }
    // 組版の机(活字の箱と、紙の山)
    for (const tx of [192, 384]) { put(l, table(64, 34), tx + 32, 284, 28);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { l.rect(tx + 4 + i * 6, 238 + j * 6, 5, 5, '#3a2a22'); l.rect(tx + 5 + i * 6, 239 + j * 6, 3, 3, STONE[2 + ((i + j) % 3)]); }
        for (let k = 0; k < 4; k++) { l.rect(tx + 40, 250 - k * 2, 18, 3, k % 2 ? '#f2ead6' : '#fbf6e6'); l.rect(tx + 40, 252 - k * 2, 18, 1, '#d9cfc0'); } l.rect(tx + 43, 245, 10, 1, '#3a2a22'); }
    put(l, barrel(), 144, 316, 6); put(l, barrel(), 146, 348, 6); l.rect(140, 268, 14, 14, '#231a26'); l.rect(141, 269, 12, 3, '#3a2f45'); put(l, crate(), 144, 286, 6);
    put(l, crate(), 498, 286, 6); put(l, crate(), 496, 318, 6); put(l, sprite(18, 14, c => { c.ell(8.5, 7, 8, 6, '#f2ead6'); c.ell(8.5, 7, 3, 2.4, '#d9cfc0'); c.ell(8.5, 7, 1.4, 1, WOOD[1]); }), 498, 350, 6);
    return { base: l, anim };
}
function home(): Built {
    const l = new Layer(TW, TH), anim: Anim[] = [];
    shell(l, { floor: 'plank', wall: ['#8a7aa0', '#b3a6c6', '#c0b4d2', '#d6cde3'], trim: WOOD, mat: ['#2b1b4c', '#6548a6', '#443078'] }, 44);
    // まるい敷物
    for (let y = 196; y < 316; y++) for (let x = 230; x < 410; x++) { const d = ((x - 320) / 88) ** 2 + ((y - 256) / 56) ** 2; if (d > 1) continue; l.px(x, y, d > 0.9 ? '#6a2a4a' : d > 0.78 ? GOLD[2] : d > 0.5 ? '#9a4a6e' : d > 0.42 ? GOLD[3] : '#c87a9a'); }
    // 本棚(左)
    put(l, shelf(64, 96, 5, 4), 176, 152, 28);
    // 鞄(中)。窓の下の机に
    windowAt(l, 308, 62, 24, 28, false, false, 1); l.rect(298, 58, 8, 36, CLOTH[2]); l.rect(298, 58, 3, 36, CLOTH[3]); l.rect(334, 58, 8, 36, CLOTH[2]); l.rect(339, 58, 3, 36, CLOTH[1]); l.rect(296, 56, 48, 3, WOOD[1]);
    put(l, table(84, 20), 320, 164, 34);
    put(l, sprite(44, 34, c => { const B = ['#5e3c22', '#8a5a2e', '#b07c46', '#d09a5e'];
        c.ell(21.5, 8, 12, 7, B[0]); c.ell(21.5, 8, 9, 5, '#17110d');                                                                            // 持ち手
        c.rect(3, 10, 38, 22, B[1]); c.rect(3, 10, 38, 2, B[3]); c.rect(3, 28, 38, 4, B[0]); c.rect(3, 10, 3, 22, B[2]); c.rect(38, 10, 3, 22, B[0]);
        c.rect(3, 10, 38, 11, B[2]); c.rect(3, 20, 38, 1, B[0]); c.rect(3, 10, 38, 2, B[3]);
        c.rect(19, 17, 6, 8, GOLD[2]); c.rect(20, 18, 4, 2, GOLD[3]); c.rect(20, 22, 4, 2, GOLD[0]); c.rect(8, 12, 2, 18, B[0]); c.rect(34, 12, 2, 18, B[0]);
        c.rect(28, 4, 8, 7, '#fbf6e6'); c.rect(29, 6, 5, 1, '#a89a80'); c.rect(10, 5, 7, 6, '#f2ead6'); }), 320, 152);
    // 暖炉と、おばあちゃん(右)
    l.rect(379, 59, 54, 70, OUT);
    for (let y = 60; y < 128; y++) for (let x = 380; x < 432; x++) { const row = Math.floor(y / 6), lx = (x + (row & 1) * 6) % 12; l.px(x, y, y % 6 === 5 || lx === 0 ? STONE[0] : STONE[1 + Math.floor(h2(Math.floor((x + (row & 1) * 6) / 12), row, 9) * 3)]); }
    l.rect(376, 58, 60, 6, WOOD[2]); l.rect(376, 58, 60, 2, WOOD[4]); l.rect(390, 86, 32, 42, '#17110d'); l.rect(392, 122, 28, 4, WOOD[1]); l.rect(394, 119, 24, 3, WOOD[2]);
    anim.push((q, f) => { flame(q, 406, 121, f, 4); q.ell(406, 132, 22, 5, '#ffb04a', 0.14 + (f % 2) * 0.05); });
    l.rect(384, 52, 6, 6, GOLD[2]); l.rect(424, 50, 5, 8, '#3665b0'); l.rect(402, 51, 10, 7, '#fbf6e6'); l.rect(403, 52, 8, 5, '#8a5a2e');
    put(l, sprite(34, 36, c => { c.rect(2, 2, 3, 28, WOOD[1]); c.rect(29, 2, 3, 28, WOOD[1]); c.rect(4, 3, 26, 14, WOOD[3]); for (let x = 7; x < 28; x += 5) c.rect(x, 4, 2, 12, WOOD[1]); c.rect(3, 18, 28, 6, '#9a4a6e'); c.rect(3, 18, 28, 2, '#c87a9a'); c.rect(1, 30, 32, 3, WOOD[2]); c.px(0, 29, WOOD[2]); c.px(33, 29, WOOD[2]); c.rect(1, 32, 32, 1, WOOD[0]); }), 464, 164, 16);
    charSprite(NPC.granny, 0, 0).stamp(l, 454, 122); l.rect(457, 147, 14, 5, '#c87a9a'); l.rect(460, 144, 6, 4, GOLD[3]); l.line(466, 146, 474, 142, STONE[4]);   // ひざ掛けと毛糸
    // 寝台・茶の机・猫
    put(l, sprite(62, 60, c => { c.rect(1, 1, 60, 58, WOOD[1]); c.rect(1, 1, 60, 8, WOOD[3]); c.rect(1, 1, 60, 2, WOOD[4]); c.rect(4, 9, 54, 46, '#f4ecdc'); c.rect(8, 11, 46, 12, '#ffffff'); c.rect(8, 21, 46, 2, '#d9cfc0'); c.rect(4, 26, 54, 29, '#6548a6'); c.rect(4, 26, 54, 3, '#8b6ece'); for (let y = 32; y < 54; y += 8) for (let x = 8 + ((y >> 3) & 1) * 6; x < 56; x += 12) { c.rect(x, y, 4, 4, '#b8a2e8'); } c.rect(4, 52, 54, 3, '#443078'); c.rect(1, 55, 60, 4, WOOD[0]); }), 160, 318, 30);
    put(l, table(52, 22, ['#b9a0b0', '#f4ecdc', '#ffffff']), 480, 290, 24); l.rect(466, 262, 10, 7, '#fbf6e6'); l.rect(466, 262, 10, 2, '#3665b0'); l.rect(476, 264, 3, 3, '#fbf6e6'); l.rect(486, 264, 6, 5, '#fbf6e6'); l.rect(486, 264, 6, 1, '#a5553f');
    { const x = 492, y = 338; shadow(l, x + 6, y + 10, 6, 2, 0.3); l.art(x, y, CAT, { k: OUT, o: '#8e8c99', w: '#f6f5f8', p: '#f7a8c4' }); anim.push((q, f) => { if (f % 4 < 2) { q.px(x + 11, y + 4, OUT); q.px(x + 11, y + 5, '#8e8c99'); } }); }
    return { base: l, anim };
}
function yard(): Built {
    const l = new Layer(TW, TH), anim: Anim[] = [];
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const n = vnoise(x, y, 60, 5) * 0.55 + vnoise(x, y, 18, 6) * 0.45; l.px(x, y, tone(GRASS, n * 5.6 - 0.5, x, y, 0.9)); }
    const X0 = 104, X1 = 536, Y0 = 104, Y1 = 362;
    for (let y = Y0 - 2; y < TH; y++) for (let x = X0 - 2; x < X1 + 2; x++) {
        const gate = x >= 290 && x < 350 && y >= Y1;
        const ex = Math.min(x - X0, X1 - 1 - x), ey = gate ? 9 : Math.min(y - Y0, Y1 - 1 - y), e = Math.min(ex, ey);
        if (y >= Y1 && !gate) continue;
        if (e < 0) { if (e >= -2 && h2(x, y, 70) < 0.7) l.px(x, y, '#3f8a45'); continue; }
        if (e < 1 + Math.floor(h2(x >> 1, y >> 1, 71) * 2)) { l.px(x, y, '#8b7044'); continue; }
        const n = vnoise(x, y, 22, 72) * 0.6 + vnoise(x, y, 6, 73) * 0.4;
        l.px(x, y, tone(DIRT, n * 4.4 - 0.3, x, y, 1)); if (h2(x, y, 74) < 0.01) { l.px(x, y, DIRT[0]); l.px(x + 1, y, DIRT[0]); }
    }
    for (let x = 300; x < 340; x++) for (let y = 170; y < 352; y++) if (h2(x >> 1, y >> 1, 75) < 0.5 - Math.abs(x - 320) / 44) l.px(x, y, DIRT[3]);   // 踏まれた道
    // 奥の木立と柵
    for (let k = 0; k < 16; k++) { const sp = treeSprite(k % 3 === 1 ? 2 : 0, k % 4), cx = 20 + k * 40 + (k % 2) * 6, by = 70 + (k % 3) * 8; shadow(l, cx + 2, by - 3, 17, 5.5, 0.3); sp.stamp(l, cx - 24, by - 55); }
    for (const [cx, by] of [[40, 200], [34, 300], [600, 190], [606, 290], [50, 400], [590, 396]]) { const sp = treeSprite(0, (cx + by) % 4); shadow(l, cx + 2, by - 3, 17, 5.5, 0.3); sp.stamp(l, cx - 24, by - 55); }
    fenceH(X0, X1).stamp(l, X0 - 2, Y0 - 12);
    // 的(左)
    put(l, target(), 152, 158, 7); put(l, target(), 180, 148, 7); put(l, target(), 208, 158, 7);
    // 案山子(中)
    put(l, dummy(), 300, 160, 7); put(l, dummy(), 340, 160, 7);
    npc(l, NPC.coach, 388, 132);
    // 鐘(右)
    const bell = (s: number) => sprite(40, 56, c => { for (const x of [4, 33]) { c.rect(x, 8, 4, 46, WOOD[1]); c.rect(x, 8, 1, 46, WOOD[3]); } c.rect(1, 4, 38, 6, WOOD[2]); c.rect(1, 4, 38, 2, WOOD[4]); c.rect(0, 2, 40, 3, R_RED[2]); c.rect(0, 2, 40, 1, R_RED[4]);
        c.rect(19, 10, 2, 5, IRON[1]); const bx = 20 + s;
        c.ell(bx, 24, 9, 9, GOLD[1]); c.ell(bx, 23, 8, 8, GOLD[2]); c.ell(bx - 2, 21, 4, 4, GOLD[3]); c.rect(bx - 11, 30, 22, 4, GOLD[2]); c.rect(bx - 11, 30, 22, 1, GOLD[3]); c.rect(bx - 11, 33, 22, 1, GOLD[0]); c.rect(bx - 1 + s, 34, 3, 4, IRON[0]); c.line(bx + s, 38, bx + s * 2, 48, '#cdbb93'); });
    const bl = [bell(0), bell(1), bell(0), bell(-1)]; shadow(l, 466, 160, 18, 5, 0.3);
    anim.push((q, f) => bl[f % 8 < 4 ? [0, 1, 0, 3][f % 4] : 0].stamp(q, 464 - 20, 162 - 56));
    // わら束・武器掛け・旗
    const hay = () => sprite(30, 24, c => { const S = ['#b08a3a', '#d4b04e', '#ecd277', '#f8e9a6']; c.rect(1, 3, 28, 20, S[1]); c.rect(1, 3, 28, 3, S[3]); c.rect(1, 19, 28, 4, S[0]); for (let x = 2; x < 28; x += 3) c.rect(x, 5, 1, 14, S[(x % 2) ? 2 : 0]); c.rect(1, 9, 28, 2, WOOD[1]); c.rect(1, 16, 28, 2, WOOD[1]); });
    put(l, hay(), 144, 286, 12); put(l, hay(), 496, 286, 12); put(l, hay(), 146, 350, 12);
    put(l, sprite(30, 26, c => { c.rect(2, 6, 26, 3, WOOD[2]); c.rect(3, 6, 3, 19, WOOD[1]); c.rect(24, 6, 3, 19, WOOD[1]); for (const x of [9, 14, 19]) { c.rect(x, 0, 2, 22, STONE[4]); c.rect(x, 0, 1, 22, '#ffffff'); c.rect(x - 2, 17, 6, 2, GOLD[2]); c.rect(x, 19, 2, 5, WOOD[3]); } }), 496, 350, 12);
    put(l, bush(3, '#fff3b0'), 80, 372, 8); put(l, bush(5, '#f06a5e'), 562, 150, 8);
    const base = l.clone();
    // 手前と左右の柵は、土の上に
    fenceV(Y1 - Y0 - 4).stamp(base, X0 - 3, Y0 - 2); fenceV(Y1 - Y0 - 4).stamp(base, X1 - 5, Y0 - 2);
    fenceH(X0, 290).stamp(base, X0 - 2, Y1 - 12); fenceH(350, X1).stamp(base, 348, Y1 - 12);
    for (const fx of [286, 350]) anim.push((q, f) => { q.rect(fx, Y1 - 44, 2, 34, IRON[0]); q.rect(fx, Y1 - 44, 1, 34, IRON[2]); for (let i = 0; i < 12; i++) { const wv = Math.round(Math.sin(i / 3.6 - ((f + fx) / FRAMES) * Math.PI * 2) * (i / 8)); for (let j = 0; j < 7 - (i > 8 ? i - 8 : 0); j++) q.px(fx + 2 + i, Y1 - 43 + wv + j + (i > 8 ? (i - 8) / 2 : 0), j === 0 ? GOLD[3] : CLOTH[i % 5 < 2 ? 3 : 2]); } });
    return { base, anim };
}

const BUILD: Record<RoomKey, () => Built> = { duel: guild, zukan: library, daily: printRoom, record: home, practice: yard };
export function buildRoomLayers(key: RoomKey): Layer[] {
    const b = BUILD[key]();
    return Array.from({ length: FRAMES }, (_, f) => { const l = b.base.clone(); b.anim.forEach(a => a(l, f)); return l; });
}
const roomCache = new Map<RoomKey, HTMLCanvasElement[]>();
export function buildRoom(key: RoomKey): HTMLCanvasElement[] { let r = roomCache.get(key); if (!r) { r = buildRoomLayers(key).map(l => l.canvas()); roomCache.set(key, r); } return r; }
export const TILE_PX = TILE;
