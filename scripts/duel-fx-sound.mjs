// 戦いの音(public/duel/fx/*.mp3)を作る。
//   node scripts/duel-fx-sound.mjs            全部
//   node scripts/duel-fx-sound.mjs hit-1 kill  名前を指定
//
// 2026-12-11 作り直し。最初の版は全部を計算で合成していて、本人「音が圧倒的にへん おかしい」。
// 測ると 既存の効果音(-18〜-28 LUFS)より 5〜15dB 大きく、当たる瞬間に 4〜5本重なっていた。
// いまは 収録ずみの素材(public/duel/sfx と public/gacha/sfx、出どころは public/duel/AUDIO-CREDITS.txt)だけを使う:
//   高さを変える・逆に回す・こもらせる・重ねる・短く切る。計算で作った音は足さない。
//   本人「鐘の音みたいの多すぎない？」→ 測ると最初の版は 51本中30本以上が 音程のある音(平たさ 0.1 未満)だった。
//   音程のある素材(end / turn / lose / win / star / ward)は、光・回復・レベルアップ など意味が合う所にだけ使う。
//   大きさは 山(ピーク)を既存の効果音の並びに合わせる(当たり -7dB 前後 / 放つ・動き -12dB 前後 / 画面の音 -13dB 以下)。
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const S = n => `public/duel/sfx/${n}.mp3`, G = n => `public/gacha/sfx/${n}.mp3`;
const OUT = 'public/duel/fx';
mkdirSync(OUT, { recursive: true });

// 1つの層: [素材, { p: 高さの倍率, rev: 逆回し, lp/hp: こもらせる/細くする(Hz), d: 長さ(秒), at: 遅らせる(ms), v: 大きさ }]
// 2つめ = 山の大きさ(dB)、3つめ = 残響をつける
const R = {
    // 当たり
    'hit-1': [[[S('hit'), { p: 1.15, d: .32 }]], -9],
    'hit-2': [[[S('hit'), { p: .95, d: .5 }], [S('strike'), { p: 1.05, d: .5, v: .5 }]], -7],
    'hit-3': [[[S('strike'), { p: .82, d: .9 }], [S('die'), { p: .7, lp: 900, d: .8, v: .7 }]], -6],
    crit: [[[S('strike'), { p: 1.25, d: .7 }], [G('flip'), { p: 1.5, at: 40, v: .5, d: .2 }]], -7],
    super: [[[G('streak'), { p: 1.2, d: .6 }], [S('strike'), { p: 1.4, d: .4, v: .5 }]], -9],
    weak: [[[S('hit'), { p: .7, lp: 900, d: .28 }]], -15],
    kill: [[[S('die'), { p: .62, d: 1.2 }], [S('strike'), { p: .7, d: 1, v: .8 }], [G('burst'), { d: 1.3, v: .45, at: 40 }]], -5],
    // 動き
    cutin: [[[G('streak'), { p: .8 }], [S('swing'), { p: .6, v: .7 }]], -9],
    charge: [[[G('charge'), { p: 1.25, d: .8 }]], -14],
    whoosh: [[[S('swing'), { p: 1.2, d: .34 }]], -12],
    'whoosh-l': [[[S('swing'), { p: .72, d: .6 }]], -11],
    slash: [[[S('swing'), { p: 1.6, d: .26 }], [G('flip'), { p: 1.3, v: .5, at: 30, d: .2 }]], -10],
    stomp: [[[S('hit'), { p: .55, lp: 600, d: .5 }], [S('die'), { p: .5, lp: 300, d: .5, v: .5 }]], -8],
    zap: [[[G('rattle'), { p: 1.8, hp: 1800, d: .28 }]], -12],
    pop: [[[G('flip'), { p: 1.6, d: .14 }]], -14],
    chime: [[[G('star'), {}]], -13],
    rumble: [[[S('die'), { p: .42, lp: 320, d: 1 }]], -10],
    splash: [[[S('draw'), { p: .72 }], [G('ink'), { p: .8, v: .6 }]], -11],
    shatter: [[[G('rattle'), { p: 1.35, d: .5 }], [G('flip'), { p: 1.8, v: .5, d: .2 }]], -11],
    wind: [[[S('swing'), { p: .5, lp: 2400, d: .9 }]], -13],
    tick: [[[G('flip'), { p: 2, d: .07 }]], -16],
    // 属性ごと: 放つ / 当たる
    'fire-cast': [[[S('swing'), { p: .8, d: .5 }], [G('charge'), { p: 1.5, d: .45, v: .4 }]], -12],
    'fire-hit': [[[S('strike'), { p: .9, d: .7 }], [G('rattle'), { p: .6, lp: 1600, v: .5, d: .6 }]], -8],
    'water-cast': [[[S('draw'), { p: .85 }]], -12],
    'water-hit': [[[S('draw'), { p: .6 }], [S('hit'), { p: .8, lp: 1500, v: .7, d: .4 }]], -8],
    'grass-cast': [[[S('swing'), { p: 1.3, d: .36 }], [G('flip'), { p: .9, v: .5, at: 60 }]], -12],
    'grass-hit': [[[S('hit'), { p: 1.1, d: .4 }], [G('flip'), { p: .9, v: .6 }]], -8],
    'thunder-cast': [[[G('rattle'), { p: 1.6, hp: 1200, d: .4 }]], -12],
    'thunder-hit': [[[S('strike'), { p: 1.2, d: .6 }], [G('rattle'), { p: 1.9, hp: 1500, v: .6, d: .35 }]], -8],
    'ice-cast': [[[G('star'), { p: 1.3 }], [S('swing'), { p: 1.4, v: .6, d: .3 }]], -12],
    'ice-hit': [[[S('hit'), { p: 1.3, d: .35 }], [G('rattle'), { p: 1.6, hp: 1500, v: .6, d: .4 }]], -8],
    'earth-cast': [[[S('hit'), { p: .5, lp: 700, d: .5 }]], -11],
    'earth-hit': [[[S('die'), { p: .55, lp: 800, d: .8 }], [S('hit'), { p: .6, d: .5, v: .8 }]], -7],
    'sky-cast': [[[S('swing'), { p: 1, d: .5 }]], -12, true],
    'sky-hit': [[[S('swing'), { p: 1.5, d: .3 }], [S('hit'), { p: 1.2, d: .35, v: .8, at: 40 }]], -8],
    'poison-cast': [[[S('draw'), { p: .5, lp: 1800 }]], -12],
    'poison-hit': [[[S('hit'), { p: .75, d: .4 }], [G('ink'), { p: .7, v: .7 }]], -8],
    'dark-cast': [[[S('swing'), { p: .6, rev: true, d: .6 }]], -12],
    'dark-hit': [[[S('die'), { p: .8, d: .7 }], [S('hit'), { p: .6, d: .45, v: .7 }]], -8],
    'spirit-cast': [[[G('glow'), { p: 1.2, d: .7 }]], -13],
    'spirit-hit': [[[S('ward'), {}], [G('star'), { v: .6, at: 40 }]], -8],
    // 場面
    summon: [[[G('reveal-1'), { d: 1 }]], -12],
    vanish: [[[S('die'), { p: .6, lp: 1200, d: .9 }], [S('swing'), { p: .6, rev: true, d: .6, v: .7 }]], -11],
    buff: [[[S('ward'), { p: 1.1 }], [S('heal'), { v: .6, d: .9 }]], -11],
    debuff: [[[S('hit'), { p: .6, lp: 1000, d: .5 }], [S('draw'), { p: .5, v: .8 }]], -12],
    heal: [[[S('heal'), {}]], -10],
    level: [[[S('win'), {}]], -8],
    evolve: [[[G('promote'), {}]], -8],
    intro: [[[G('streak'), { p: .85 }], [S('strike'), { p: .7, d: .9, v: .8, at: 120 }]], -9],
    ok: [[[S('select'), {}]], -13],
    click: [[[G('flip'), { p: 1.4, d: .1 }]], -18],
};

const only = process.argv.slice(2);
const names = only.length ? only : Object.keys(R);
const tmp = join(tmpdir(), `duel-fx-${process.pid}.wav`);
const ff = args => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
for (const n of names) {
    const r = R[n]; if (!r) { console.log(`skip ${n}`); continue; }
    const [layers, peak, echo] = r;
    for (const [src] of layers) if (!existsSync(src)) throw new Error(`素材が無い: ${src}`);
    const ins = layers.flatMap(([src]) => ['-i', src]);
    const chains = layers.map(([, o], i) => {
        const f = ['aresample=44100', 'aformat=channel_layouts=stereo'];
        if (o.rev) f.push('areverse');
        if (o.p && o.p !== 1) f.push(`asetrate=${Math.round(44100 * o.p)}`, 'aresample=44100');
        if (o.lp) f.push(`lowpass=f=${o.lp}`);
        if (o.hp) f.push(`highpass=f=${o.hp}`);
        if (o.d) f.push(`atrim=0:${o.d}`, `afade=t=out:st=${Math.max(0, o.d - .08).toFixed(3)}:d=0.08`);
        if (o.at) f.push(`adelay=${o.at}|${o.at}`);
        f.push(`volume=${o.v ?? 1}`);
        return `[${i}:a]${f.join(',')}[l${i}]`;
    });
    const mix = `${layers.map((_, i) => `[l${i}]`).join('')}amix=inputs=${layers.length}:normalize=0:duration=longest${echo ? ',aecho=0.8:0.5:70:0.25' : ''},afade=t=in:d=0.004[o]`;
    ff([...ins, '-filter_complex', [...chains, mix].join(';'), '-map', '[o]', tmp]);
    // 山の大きさを測って、決めた値に合わせる
    const log = spawnSync('ffmpeg', ['-hide_banner', '-i', tmp, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
    const m = /max_volume: (-?[\d.]+) dB/.exec(log);
    if (!m) throw new Error(`${n}: 大きさが測れない`);
    const gain = Math.min(40, peak - Number(m[1]));
    ff(['-i', tmp, '-af', `volume=${gain.toFixed(2)}dB`, '-ac', '2', '-b:a', '112k', join(OUT, `${n}.mp3`)]);
    console.log(`${n}  ${layers.length}層  山 ${peak}dB (元 ${m[1]}、${gain >= 0 ? '+' : ''}${gain.toFixed(1)}dB)`);
}
rmSync(tmp, { force: true });
