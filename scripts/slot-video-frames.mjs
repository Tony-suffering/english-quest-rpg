// 演出の動画の「最初の1コマ」を作る(16:9、1280x720)。台の上の画面の絵(背景 + 相棒 + 相手)を重ねるだけ。
// 使い方: node scripts/slot-video-frames.mjs   → output/slot-video/<名前>.jpg(git には入れない)
import fs from 'fs'; import sharp from 'sharp';
const W = 1280, H = 720, OUT = 'output/slot-video';
fs.mkdirSync(OUT, { recursive: true });
const bg = n => sharp(`public/slot/lcd/${n}.webp`).resize(W, H, { fit: 'cover' }).toBuffer();
const fig = async (p, h, flop = false) => { let s = sharp(p).resize({ height: h }); if (flop) s = s.flop(); return s.png().toBuffer(); };
const make = async (name, back, layers) => {
    const comps = [];
    for (const [p, h, x, y, flop] of layers) { const b = await fig(p, h, flop); const m = await sharp(b).metadata(); comps.push({ input: b, left: Math.round(x - m.width / 2), top: Math.round(y - m.height) }); }
    await sharp(await bg(back)).composite(comps).jpeg({ quality: 92 }).toFile(`${OUT}/${name}.jpg`); console.log(name);
};
const P = 'public/slot/duel/partner.webp', R = 'public/slot/duel/rival.webp';
await make('rush', 'night', [[P, 520, 640, 700]]);
await make('bonus', 'day', [[P, 520, 640, 700]]);
await make('battle', 'battle', [[P, 430, 360, 700], [R, 640, 960, 715]]);
await make('zone', 'zone', [[P, 500, 640, 700]]);
