// 軽い版の絵を作る(2026-12-10 「おもいんだよねえ」への対処)。元の絵を描き直したら、これをもう一度回す。
//   public/monster/r/<id>.webp   … スロットのリールと上の画面に出すモンスター(280px 内)。元 62KB → 19KB ほど
//   public/quest/sc/<置き場>-<名前>.webp … 旅の入口の6枚の小窓(Showcase.tsx)に出す絵。元の合計 1.4MB → 0.35MB
// 使い方: node scripts/slot-thumbs.mjs
import fs from 'fs'; import path from 'path'; import sharp from 'sharp';
const dex = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
fs.mkdirSync('public/monster/r', { recursive: true }); fs.mkdirSync('public/quest/sc', { recursive: true });
for (const m of dex.mons) {
    await sharp('public' + (m.art || `/monster/${m.id}.webp`)).resize({ width: 280, height: 280, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(`public/monster/r/${m.id}.webp`);
}
const SC = [['/duel/quest/blank.webp', 300], ['/gacha/altar.webp', 380], ['/gacha/egg-6.webp', 200], ['/gacha/sky.webp', 420], ['/quest/bg600.webp', 420], ['/study-monster/battle.webp', 420], ['/study-monster/dark-1.webp', 280], ['/study-monster/fire-2.webp', 280], ['/study-monster/fire-3.webp', 300], ['/study-monster/grass-3.webp', 280], ['/study-monster/water-3.webp', 280], ...[500, 600, 700, 800, 900].map(b => [`/duel/quest/badge-${b}.webp`, 130])];
for (const [u, w] of SC) {
    await sharp('public' + u).resize({ width: w, withoutEnlargement: true }).webp({ quality: 78, alphaQuality: 90, effort: 6 }).toFile(`public/quest/sc/${path.basename(path.dirname(u))}-${path.basename(u)}`);
}
console.log('monster/r', dex.mons.length, '体 / quest/sc', SC.length, '枚');
