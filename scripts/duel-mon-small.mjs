/**
 * 子の小さい版を作る: 旅に出る絵(図鑑の art、無ければ /monster/<id>.webp)→ public/monster/s/<id>.webp(高さ144)。
 * 手持ち・図鑑・仲間入りの札など、小さく出す所はこちらを使う(Quest.tsx の /monster/s/)。
 * いまある151枚は高さ144・1枚6〜8KB。作った道具がリポに無かったので、描き直した子のために足した(12/9)。
 *   node scripts/duel-mon-small.mjs --only m010,m007   指定した子だけ作り直す
 *   node scripts/duel-mon-small.mjs                    無い子だけ作る
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUB = join(ROOT, 'public');
const DEX = JSON.parse(readFileSync(join(ROOT, 'src/data/monster-dex.json'), 'utf8'));
const i = process.argv.indexOf('--only');
const ONLY = i > 0 ? process.argv[i + 1].split(',') : null;
mkdirSync(join(PUB, 'monster/s'), { recursive: true });

let n = 0;
for (const m of DEX.mons) {
    const out = join(PUB, 'monster/s', `${m.id}.webp`);
    if (ONLY ? !ONLY.includes(m.id) : existsSync(out)) continue;
    const src = join(PUB, m.art || `/monster/${m.id}.webp`);
    if (!existsSync(src)) { console.log('絵が無い', m.id, m.name); continue; }
    await sharp(src).trim({ threshold: 8 }).resize({ height: 144, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(out);
    n++; console.log('作った', m.id, m.name);
}
console.log(`${n}枚`);
