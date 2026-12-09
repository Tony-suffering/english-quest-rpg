/**
 * WORD DUEL 151体の絵を数える(開発室 魅力 > 立ち絵の個性 の席)。
 * 旅(Quest.tsx の monImg)と同じ規則で、1体ずつ「どの絵が出るか」を決め、その絵が実際にあるか・大きさ・重さを測る。
 * 似すぎている組は、絵を 9x8 の濃淡と 9x8 の影(透明でない所)に縮めて差を数える(dHash)。差が小さいほど似ている。
 * 出力: src/data/duel-art-audit.json(開発室 /word-duel/admin/art が読む)。
 * 使い方: node scripts/duel-art-audit.mjs
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUB = join(ROOT, 'public');
const DEX = JSON.parse(readFileSync(join(ROOT, 'src/data/monster-dex.json'), 'utf8'));

/** 9x8 に縮めて、横に隣り合う画素の大小を64ビットにする */
async function dhash(file, mode) {
    let img = sharp(file).ensureAlpha();
    if (mode === 'shape') img = img.extractChannel('alpha');
    else img = img.flatten({ background: '#ffffff' }).grayscale();
    const px = await img.resize(9, 8, { fit: 'fill' }).raw().toBuffer();
    let bits = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += px[y * 9 + x] > px[y * 9 + x + 1] ? '1' : '0';
    return bits;
}
const dist = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };

const rows = [];
for (const m of DEX.mons) {
    const shown = m.art || `/monster/${m.id}.webp`;
    const file = join(PUB, shown);
    const small = `/monster/s/${m.id}.webp`;
    const row = {
        id: m.id, no: m.no, name: m.name, type: m.type, land: m.land, line: m.line, stage: m.stage, rarity: m.rarity,
        shown, src: shown.startsWith('/study-monster/') ? 'study' : shown.startsWith('/monster/') ? 'monster' : 'other',
        has: existsSync(file), hasSmall: existsSync(join(PUB, small)),
    };
    if (row.has) {
        const meta = await sharp(file).metadata();
        row.w = meta.width; row.h = meta.height; row.kb = Math.round(statSync(file).size / 1024);
        row.md5 = createHash('md5').update(readFileSync(file)).digest('hex').slice(0, 10);
        row.tone = await dhash(file, 'tone');
        row.shape = meta.hasAlpha ? await dhash(file, 'shape') : null;
    }
    rows.push(row);
}

/** 1体ずつ、いちばん近い子(濃淡の差 + 影の差)。全体でいちばん近い30組も出す */
const all = [];
const got = rows.filter(r => r.has);
for (let i = 0; i < got.length; i++) for (let j = i + 1; j < got.length; j++) {
    const a = got[i], b = got[j];
    const tone = dist(a.tone, b.tone);
    const shape = a.shape && b.shape ? dist(a.shape, b.shape) : 32;
    all.push({ a: a.id, b: b.id, same: a.md5 === b.md5, tone, shape, score: tone + shape, line: a.line === b.line && a.type === b.type });
}
all.sort((x, y) => x.score - y.score);
for (const r of got) {
    const p = all.find(x => x.a === r.id || x.b === r.id);
    if (p) r.near = { id: p.a === r.id ? p.b : p.a, score: p.score, line: p.line };
}
const pairs = all.slice(0, 30);
const out = {
    made: new Date().toISOString().slice(0, 10),
    rule: '旅に出る絵 = 図鑑の art があればそれ、無ければ /monster/<id>.webp(Quest.tsx monImg と同じ)。近さ = 9x8 に縮めた濃淡の差 + 影(透明でない所)の差。0 なら同じ、128 が最大。小さい = 短い辺が 300 未満',
    mons: rows.map(({ tone, shape, ...r }) => r),
    pairs,
};
writeFileSync(join(ROOT, 'src/data/duel-art-audit.json'), JSON.stringify(out, null, 1) + '\n');
const miss = rows.filter(r => !r.has);
console.log(`151体: 絵あり ${got.length} / 無し ${miss.length} / 小さい絵なし ${rows.filter(r => !r.hasSmall).length} / 短い辺300未満 ${got.filter(r => Math.min(r.w, r.h) < 300).length} / 同じファイル ${all.filter(p => p.same).length}組`);
console.log('近い10組:', pairs.slice(0, 10).map(p => `${p.a}-${p.b}:${p.score}${p.line ? '(同系統)' : ''}`).join(' '));
console.log('無し:', miss.map(r => `${r.id}${r.name}`).join(' '));
