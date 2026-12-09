#!/usr/bin/env node
// 戦いの背景の上で、子が沈んでいないかを数える(開発室 craft-02.2、2026-12-09)。
// 背景は Battle.tsx / Skirmish.tsx と同じもの(森 = /study-monster/battle.webp、ほか = /quest/bg<帯>.webp)を、同じ明るさ(.94)で見る。
// 子が立つ帯(横 15〜85%、縦 35〜80%)の色と、子の「縁(外側の不透明な画素)」の色を比べる。縁が背景と同じ明るさ・同じ色だと、輪郭が溶ける。
//
//   node scripts/duel-art-contrast.mjs   → src/data/duel-art-contrast.json
//
// 目安(この道具で決めた線): 明るさの比 < 1.4 かつ 色の差(Lab の距離) < 22 を「沈む」、比 < 1.8 かつ 差 < 32 を「弱い」。
// 機械の数字なので、最後は画面で見る。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = p => path.join(ROOT, 'public', p.replace(/^\//, ''));
const audit = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/duel-art-audit.json'), 'utf8'));
const BG = { 500: '/study-monster/battle.webp', 600: '/quest/bg600.webp', 700: '/quest/bg700.webp', 800: '/quest/bg800.webp', 900: '/quest/bg900.webp' };

const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const lum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const lab = (r, g, b) => {
    const [R, G, B] = [lin(r), lin(g), lin(b)];
    const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
    const x = f((R * .4124 + G * .3576 + B * .1805) / .95047), y = f(R * .2126 + G * .7152 + B * .0722), z = f((R * .0193 + G * .1192 + B * .9505) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** 背景の、子が立つ帯の平均色(明るさ .94 を掛けた後) */
const bgStage = async src => {
    const { data, info } = await sharp(pub(src)).resize(400, 240, { fit: 'cover', position: 'centre' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = Math.round(info.height * .35); y < info.height * .8; y++) for (let x = Math.round(info.width * .15); x < info.width * .85; x++) {
        const i = (y * info.width + x) * 3; r += data[i] * .94; g += data[i + 1] * .94; b += data[i + 2] * .94; n++;
    }
    return [r / n, g / n, b / n];
};
/** 子の縁の平均色: 不透明で、となりに透明がある画素 */
const edge = async src => {
    const { data, info } = await sharp(pub(src)).resize(200, 200, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : data[(y * W + x) * 4 + 3];
    let r = 0, g = 0, b = 0, n = 0, opaque = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (A(x, y) < 200) continue; opaque++;
        if (A(x - 2, y) > 40 && A(x + 2, y) > 40 && A(x, y - 2) > 40 && A(x, y + 2) > 40) continue;
        const i = (y * W + x) * 4; r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
    return n && opaque < W * H * .97 ? [r / n, g / n, b / n] : null;   // 透明の無い絵(背景つき)は測れない
};

const out = { made: new Date().toISOString().slice(0, 10), rule: '沈む: 明るさの比<1.4 かつ 色の差<22 / 弱い: 比<1.8 かつ 差<32', lands: {} };
for (const [land, src] of Object.entries(BG)) {
    const bc = await bgStage(src), bl = lum(...bc), bLab = lab(...bc);
    const rows = [];
    for (const m of audit.mons.filter(x => x.land === Number(land) && x.has)) {
        const e = await edge(m.shown);
        if (!e) { rows.push({ id: m.id, name: m.name, note: '透明が無い絵' }); continue; }
        const r = +ratio(lum(...e), bl).toFixed(2), d = +dist(lab(...e), bLab).toFixed(1);
        rows.push({ id: m.id, name: m.name, ratio: r, delta: d, grade: r < 1.4 && d < 22 ? 'sink' : r < 1.8 && d < 32 ? 'weak' : 'ok' });
    }
    rows.sort((a, b) => (a.delta ?? 999) - (b.delta ?? 999));
    out.lands[land] = { bg: src, bgColor: bc.map(Math.round), mons: rows.length, sink: rows.filter(r => r.grade === 'sink').length, weak: rows.filter(r => r.grade === 'weak').length, rows };
    console.log(land, src, 'bg', bc.map(Math.round).join(','), '子', rows.length, '沈む', out.lands[land].sink, '弱い', out.lands[land].weak, ' ', rows.filter(r => r.grade !== 'ok').slice(0, 8).map(r => `${r.name}(${r.ratio}/${r.delta})`).join(' '));
}
fs.writeFileSync(path.join(ROOT, 'src/data/duel-art-contrast.json'), JSON.stringify(out, null, 1) + '\n');
