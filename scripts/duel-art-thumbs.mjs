/**
 * カード対戦の絵の「小さい版」を作る。public/duel/art/*.webp → public/duel/art-s/*.webp + manifest.json
 *
 * 本人(2026-11-29)「モバイルデータで、絵を読み込むのにデータ使用量が多すぎる」。
 * 元の絵は 768x1152(平均 200KB)だが、手札・場・一覧では幅 100〜170px でしか見せていない。
 * 画面は、手札・場・一覧ではこちらの小さい版を使い、大きく見せるとき(拡大・出した瞬間・詳細)だけ元の絵を使う。
 *
 *   node scripts/duel-art-thumbs.mjs          無い分・元が新しい分だけ作る
 *   node scripts/duel-art-thumbs.mjs --all    全部作り直す
 *
 * 絵を足したら(duel-art-generate / duel-word-generate / duel-art-import のあと)、これを1回回す。
 * 小さい版が無い絵は、画面が元の絵で代わりをするので、回し忘れても壊れはしない(重いだけ)。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// fileURLToPath: フォルダ名に日本語があっても(とにお側は Desktop/フォルダ/…)正しい道筋になる
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'public', 'duel', 'art');
const OUT = path.join(ROOT, 'public', 'duel', 'art-s');
const ALL = process.argv.includes('--all');

/** 絵の種類ごとの大きさ。縦長のカード絵は幅 360(スマホの手札・一覧でも粗く見えない最小)、盤面は 1280/900 */
function sizeFor(key, meta) {
    if (key.startsWith('board')) return meta.width >= meta.height ? { width: 1280, q: 68 } : { width: 900, q: 68 };
    if (key.startsWith('leader')) return { width: 256, q: 75 };
    return { width: 360, q: 72 };
}

fs.mkdirSync(OUT, { recursive: true });
const files = fs.readdirSync(SRC).filter(f => f.endsWith('.webp'));
let made = 0, kept = 0, before = 0, after = 0;
const keys = [];
const queue = [...files];
async function work() {
    while (queue.length) {
        const f = queue.shift();
        const key = f.replace(/\.webp$/, '');
        const src = path.join(SRC, f), dst = path.join(OUT, f);
        const s = fs.statSync(src);
        before += s.size;
        if (!ALL && fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= s.mtimeMs) { kept++; keys.push(key); after += fs.statSync(dst).size; continue; }
        try {
            const img = sharp(src);
            const meta = await img.metadata();
            const { width, q } = sizeFor(key, meta);
            await img.resize({ width: Math.min(width, meta.width || width) }).webp({ quality: q, effort: 5 }).toFile(dst);
            after += fs.statSync(dst).size;
            keys.push(key);
            made++;
        } catch (e) { console.error('作れなかった', f, e.message); }
    }
}
await Promise.all(Array.from({ length: 6 }, work));
keys.sort();
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ keys }));
const mb = n => (n / 1048576).toFixed(1) + 'MB';
console.log(`小さい版 ${keys.length} 枚(新しく作った ${made}、そのまま ${kept})。元 ${mb(before)} → 小さい版 ${mb(after)}`);
