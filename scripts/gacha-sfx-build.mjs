#!/usr/bin/env node
// 名呼びの祭壇(ガチャ 2版め)の効果音を作る。発振の音は使わない(2026-12-09 本人「花火の音みたいなのはよけい。しょぼい」、12-11「音もだめ」)。
// 元は全部、録音の素材: public/duel/sfx(CC0 の録音を重ねたもの)と public/duel/bgm/victory.mp3・opening/rise.mp3(CC0 の楽曲)。
// それを ffmpeg で 逆回し・高さ変え・重ね・残響 して、祭壇の場面に合う音にする。出どころは public/duel/AUDIO-CREDITS.txt に足す。
//   node scripts/gacha-sfx-build.mjs
// 出力: public/gacha/sfx/*.mp3(どれも -16 LUFS 前後にそろえる)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const S = n => path.join(ROOT, 'public/duel/sfx', `${n}.mp3`);
const OUT = path.join(ROOT, 'public/gacha/sfx');
fs.mkdirSync(OUT, { recursive: true });

// 残響(長い尾)。aecho を2段
const HALL = 'aecho=0.8:0.7:60|140|260:0.45|0.3|0.2,aecho=0.8:0.6:410|630:0.25|0.15';
const ROOM = 'aecho=0.8:0.6:40|95:0.35|0.2';
/** 高さを変える(速さも変わる)。k > 1 で高く短く */
const pitch = k => `asetrate=44100*${k},aresample=44100`;
const norm = (I = -16) => `loudnorm=I=${I}:TP=-1.5:LRA=11`;

/** [名前, 入力ファイル, filter_complex(最後は [o])] */
const JOBS = [
    // 石を置く: 澄んだ小さな音(選ぶ音を高く、短い残響)
    ['stone', [S('select')], `[0]${pitch(1.7)},${ROOM},afade=t=out:st=0.35:d=0.25,${norm(-18)}[o]`],
    // 札が降りてくる: 風切りの逆回し(吸いこまれる) → 低い着地
    ['descend', [S('swing'), S('turn'), S('hit')], `[0]areverse,${pitch(0.62)},afade=t=in:d=0.5[a];[1]${pitch(0.5)},lowpass=f=1400,volume=0.5[b];[2]${pitch(0.55)},lowpass=f=500,adelay=900|900,volume=1.2[c];[a][b][c]amix=inputs=3:normalize=0,${HALL},afade=t=out:st=2.0:d=0.8,${norm()}[o]`],
    // 光が灯る: 守りの音を低く長く
    ['glow', [S('ward'), S('heal')], `[0]${pitch(0.75)}[a];[1]${pitch(0.6)},volume=0.5[b];[a][b]amix=inputs=2:normalize=0,${HALL},afade=t=out:st=1.6:d=0.9,${norm(-18)}[o]`],
    // 札がふるえる: 低く鈍い打音
    ['rattle', [S('hit'), S('draw')], `[0]${pitch(0.7)},lowpass=f=900[a];[1]${pitch(1.3)},volume=0.6[b];[a][b]amix=inputs=2:normalize=0,${ROOM},afade=t=out:st=0.45:d=0.25,${norm(-17)}[o]`],
    // 昇格: 逆回しの吸いこみ → 守りの音と鐘(鳴らすときに高さを段で変える)
    ['promote', [S('swing'), S('ward'), S('turn')], `[0]areverse,${pitch(1.2)},volume=0.8[a];[1]${pitch(1.25)},adelay=330|330[b];[2]${pitch(1.5)},adelay=350|350,volume=0.8[c];[a][b][c]amix=inputs=3:normalize=0,${HALL},afade=t=out:st=1.7:d=0.8,${norm()}[o]`],
    // 溜め: 回復の音と勝ちの音の逆回し(だんだん大きくなる)
    ['charge', [S('heal'), S('win')], `[0]areverse,${pitch(0.7)}[a];[1]areverse,${pitch(0.8)},volume=0.7[b];[a][b]amix=inputs=2:normalize=0,${ROOM},atrim=0:2.2,afade=t=in:d=1.4,afade=t=out:st=2.05:d=0.15,${norm()}[o]`],
    // 割れる・現れる: 重い一撃 + 低く落とした一撃 + 高い鐘
    ['burst', [S('strike'), S('strike'), S('die'), S('play')], `[0]volume=1[a];[1]${pitch(0.5)},lowpass=f=700,volume=1.3[b];[2]${pitch(0.7)},adelay=60|60,volume=0.7[c];[3]${pitch(1.2)},adelay=120|120,volume=0.7[d];[a][b][c][d]amix=inputs=4:normalize=0,${HALL},afade=t=out:st=2.4:d=1.0,${norm(-14)}[o]`],
    // 現れた(白・青): 札を出す音
    ['reveal-1', [S('play'), S('ward')], `[0]volume=1[a];[1]${pitch(1.1)},adelay=120|120,volume=0.5[b];[a][b]amix=inputs=2:normalize=0,${ROOM},afade=t=out:st=1.5:d=0.5,${norm(-17)}[o]`],
    // 現れた(緑・赤): 番の鐘 + 回復
    ['reveal-2', [S('turn'), S('heal'), S('play')], `[0]${pitch(1.12)}[a];[1]adelay=180|180,volume=0.8[b];[2]volume=0.6[c];[a][b][c]amix=inputs=3:normalize=0,${HALL},afade=t=out:st=2.4:d=0.9,${norm()}[o]`],
    // 現れた(金・虹): 勝利の曲の頭(管弦の録音)
    ['fanfare', [path.join(ROOT, 'public/duel/bgm/victory.mp3'), S('win')], `[0]atrim=0:7.5,afade=t=out:st=5.6:d=1.9[a];[1]${pitch(1.0)},volume=0.6[b];[a][b]amix=inputs=2:normalize=0,${norm(-15)}[o]`],
    // 暗転: 負けの曲を逆回しにして低く(暗いうねり) + 低い一撃
    ['freeze', [S('lose'), S('strike'), S('end')], `[0]areverse,${pitch(0.5)},lowpass=f=1200[a];[1]${pitch(0.4)},lowpass=f=400,adelay=1500|1500,volume=1.4[b];[2]${pitch(0.5)},adelay=200|200,volume=0.5[c];[a][b][c]amix=inputs=3:normalize=0,${HALL},atrim=0:5,afade=t=out:st=4.0:d=1.0,${norm(-15)}[o]`],
    // 札をめくる
    ['flip', [S('draw'), S('swing')], `[0]${pitch(1.15)}[a];[1]${pitch(1.6)},volume=0.35[b];[a][b]amix=inputs=2:normalize=0,afade=t=out:st=0.4:d=0.2,${norm(-18)}[o]`],
    // 名が札に書かれる(1文字): 小さな打音
    ['ink', [S('click'), S('select')], `[0]${pitch(0.8)}[a];[1]${pitch(2.1)},volume=0.35[b];[a][b]amix=inputs=2:normalize=0,${ROOM},afade=t=out:st=0.2:d=0.15,${norm(-20)}[o]`],
    // 星がつく
    ['star', [S('select'), S('ward')], `[0]${pitch(2.0)}[a];[1]${pitch(1.9)},volume=0.5[b];[a][b]amix=inputs=2:normalize=0,${ROOM},afade=t=out:st=0.4:d=0.3,${norm(-18)}[o]`],
    // 図鑑に入る
    ['dex', [S('heal'), S('select')], `[0]${pitch(1.4)}[a];[1]${pitch(1.5)},adelay=160|160[b];[a][b]amix=inputs=2:normalize=0,${HALL},afade=t=out:st=1.3:d=0.6,${norm(-18)}[o]`],
    // 押す
    ['tap', [S('click')], `[0]${norm(-20)}[o]`],
    // 10連: 光が降ってくる1本
    ['streak', [S('swing'), S('select')], `[0]${pitch(0.85)}[a];[1]${pitch(1.3)},adelay=260|260,volume=0.5[b];[a][b]amix=inputs=2:normalize=0,${ROOM},afade=t=out:st=0.6:d=0.3,${norm(-19)}[o]`],
];

let ng = 0;
for (const [name, ins, fc] of JOBS) {
    const out = path.join(OUT, `${name}.mp3`);
    try {
        execFileSync('ffmpeg', ['-y', '-v', 'error', ...ins.flatMap(i => ['-i', i]), '-filter_complex', fc, '-map', '[o]', '-ac', '2', '-ar', '44100', '-b:a', '112k', out], { stdio: ['ignore', 'pipe', 'pipe'] });
        const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
        const vol = execFileSync('ffmpeg', ['-v', 'info', '-i', out, '-af', 'volumedetect', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
        void vol;
        console.log('OK ', name.padEnd(10), `${Number(dur).toFixed(2)}s`, `${(fs.statSync(out).size / 1024).toFixed(0)}KB`);
    } catch (e) { ng++; console.log('NG ', name, String(e.stderr || e.message).slice(0, 300)); }
}
process.exit(ng ? 1 : 0);
