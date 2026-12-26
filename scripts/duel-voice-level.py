"""単語の声(public/duel/voice/w-*.mp3)の大きさをそろえる。

生成したままだと 声ごとに いちばん大きい所が -30〜-6dB とばらつき、聞き取り問題の声(-3dB 前後)より ずっと小さい。
1本ずつ持ち上げて、-1dB の天井で止める。もう そろっている声と、中身が無音の声は さわらない(無音の番号は 最後に出す)。
使い方: python3 scripts/duel-voice-level.py [--check]
"""
import concurrent.futures as cf, glob, os, re, subprocess, sys

CEIL, PUSH, SILENT = -1.0, 3.0, -60.0   # PUSH: 天井で少し押さえる分だけ よけいに上げる


def peak(f):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'max_volume: (-?[\d.]+)', out).group(1))


def fix(f):
    p = peak(f)
    if p < SILENT: return f, 'silent'
    if p > -4: return f, 'ok'
    if '--check' in sys.argv: return f, 'quiet'
    tmp = f + '.tmp.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'volume={CEIL - p + PUSH:.1f}dB,alimiter=limit={10 ** (CEIL / 20):.3f}:attack=2:release=40:level=false', '-ar', '24000', '-ac', '1', '-b:a', '96k', tmp], check=True)
    os.replace(tmp, f)
    return f, 'fixed'


if __name__ == '__main__':
    with cf.ThreadPoolExecutor(8) as ex: rows = list(ex.map(fix, sorted(glob.glob('public/duel/voice/w-*.mp3'))))
    for k in ('ok', 'fixed', 'quiet', 'silent'): print(k, sum(r[1] == k for r in rows))
    print('無音', [os.path.basename(f)[2:-4] for f, k in rows if k == 'silent'])
