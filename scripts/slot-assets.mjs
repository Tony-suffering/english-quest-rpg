#!/usr/bin/env node
// 超デラックス スロットが使う絵と音を、手元の素材から public/slot/ にそろえる(台は public/slot/ だけを読む。英語魂へ写すときも、ここを丸ごと写す)。
//   node scripts/slot-assets.mjs
// 絵柄(7・BAR など)は scripts/slot-art-generate.mjs が作る。ここは切り出しと色の調整だけ。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, 'public', ...a);
const TONIO = 'C:/Users/thaat/Desktop/iwasaki-naisou-website/public/tonio';
for (const d of ['slot/lcd', 'slot/duel', 'slot/tonio', 'slot/audio', 'slot/panel']) fs.mkdirSync(P(d), { recursive: true });
const webp = { quality: 84 };

// 液晶のステージ(横長 780x480)。昼 = 港、夕 = 広場、夜 = 城(夜の色に落とす)、決戦 = 城(赤く落とす)
const lcd = (src, top) => sharp(P(src)).extract({ left: 0, top, width: 900, height: 554 }).resize(780, 480);
await lcd('quest/bg600.webp', 300).webp(webp).toFile(P('slot/lcd/day.webp'));
await lcd('quest/bg700.webp', 240).webp(webp).toFile(P('slot/lcd/dusk.webp'));
await lcd('quest/bg900.webp', 120).modulate({ brightness: .62, saturation: .8 }).linear([.6, .78, 1.3], [0, 0, 8]).webp(webp).toFile(P('slot/lcd/night.webp'));
await lcd('quest/bg900.webp', 420).modulate({ brightness: .7, saturation: 1.15 }).linear([1.3, .62, .55], [6, 0, 0]).webp(webp).toFile(P('slot/lcd/battle.webp'));
await lcd('quest/bg800.webp', 260).modulate({ brightness: .78, saturation: 1.25 }).linear([.95, .72, 1.35], [0, 0, 10]).webp(webp).toFile(P('slot/lcd/zone.webp'));

// WORD DUEL の顔ぶれ
const fit = (src, h) => sharp(src).resize({ height: h }).webp({ quality: 88, alphaQuality: 95 });
await fit(P('monster/m004.webp'), 256).toFile(P('slot/duel/face.webp'));
await fit(P('monster/m004.webp'), 420).toFile(P('slot/duel/partner.webp'));
await fit(P('quest/haru.webp'), 560).toFile(P('slot/duel/c1.webp'));
await fit(P('quest/dan.webp'), 560).toFile(P('slot/duel/c2.webp'));
await fit(P('quest/g500.webp'), 560).toFile(P('slot/duel/c3.webp'));
await fit(P('quest/boss.webp'), 560).toFile(P('slot/duel/rival.webp'));
// 筐体のパネル絵(上と下)
await sharp(P('duel/lp/hero.webp')).extract({ left: 0, top: 250, width: 1536, height: 420 }).resize(780, 213).webp(webp).toFile(P('slot/panel/duel-top.webp'));
await sharp(P('duel/official/hero-tall.webp')).extract({ left: 0, top: 560, width: 900, height: 420 }).resize(780, 364).webp(webp).toFile(P('slot/panel/duel-bottom.webp'));

// 英語魂の顔ぶれ(とにお)。絵は iwasaki 側の public/tonio
if (fs.existsSync(TONIO)) {
    await sharp(`${TONIO}/tonio-hero.png`).extract({ left: 235, top: 40, width: 250, height: 250 }).resize(256, 256).webp({ quality: 88 }).toFile(P('slot/tonio/face.webp'));
    await sharp(`${TONIO}/tonio-hero.png`).extract({ left: 150, top: 20, width: 420, height: 437 }).resize({ height: 420 }).webp({ quality: 88 }).toFile(P('slot/tonio/partner.webp'));
    await sharp(`${TONIO}/tonio-study.png`).extract({ left: 240, top: 20, width: 330, height: 440 }).resize({ height: 560 }).webp(webp).toFile(P('slot/tonio/c1.webp'));
    await sharp(`${TONIO}/tonio-laugh.png`).extract({ left: 190, top: 20, width: 330, height: 440 }).resize({ height: 560 }).webp(webp).toFile(P('slot/tonio/c2.webp'));
    await sharp(`${TONIO}/tonio-hero.png`).extract({ left: 190, top: 10, width: 330, height: 440 }).resize({ height: 560 }).webp(webp).toFile(P('slot/tonio/c3.webp'));
    await sharp(`${TONIO}/tonio-panic.png`).extract({ left: 250, top: 10, width: 330, height: 440 }).resize({ height: 560 }).webp(webp).toFile(P('slot/tonio/rival.webp'));
    await sharp(`${TONIO}/tonio-hero.png`).resize(780, 213, { fit: 'cover' }).webp(webp).toFile(P('slot/panel/tonio-top.webp'));
    await sharp(`${TONIO}/tonio-study.png`).resize(780, 364, { fit: 'cover' }).webp(webp).toFile(P('slot/panel/tonio-bottom.webp'));
}

// 音(手元の録音。出どころは public/duel/AUDIO-CREDITS.txt と同じ CC0)
const copy = (from, to) => fs.copyFileSync(P(from), P('slot/audio', to));
copy('audio/fever-bgm.mp3', 'rush.mp3');
copy('duel/bgm/battle-3.mp3', 'bonus.mp3');
for (const n of ['win', 'strike', 'ward', 'select', 'swing', 'heal', 'click', 'hit', 'draw']) copy(`duel/sfx/${n}.mp3`, `${n}.mp3`);
console.log('OK', fs.readdirSync(P('slot')).join(' '));
