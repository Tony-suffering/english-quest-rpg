# 「その人専用のアプリ」の声を、手元の Kokoro(無料)で録る。OpenAI の API は使わない。
#
#   python scripts/mine-voice-kokoro.py yachiyo            有るものは飛ばす
#   python scripts/mine-voice-kokoro.py yachiyo --redo m1_ask,w2
#   python scripts/mine-voice-kokoro.py yachiyo --list     何を録るかだけ出す
#
# 型は ~/tools/kokoro の kokoro-v1.0.onnx と voices-v1.0.bin(thewh1teagle/kokoro-onnx の model-files-v1.0)。
# 中身は src/data/english/mine/<slug>.json。"v" と "en" を持つ物は全部、声にする。
# 文章題(math.word)は id が問題文、id + "_s" が答えの文。箱ひげ図の問いも同じ。
# 地名と数字は、そのまま読ませると崩れる(Eba 以外)。SPELL で読み方を書きかえてから渡す。
import json, os, subprocess, sys, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LIB = os.path.expanduser('~/tools/kokoro')
SPELL = [
    ('Genbaku Dome-mae', 'Ghenbaku Dome my'), ('Miyajima-guchi', 'Meeyajeema goochee'), ('Miyajima', 'Meeyajeema'),
    ('Hondori', 'Hondoree'), ('okonomiyaki', 'okonomee-yahkee'), ('Okonomiyaki', 'Okonomee-yahkee'), ('Hiroshima-yaki', 'Hiroshima yahkee'),
    ('78.5', 'seventy-eight point five'), ('3.14', 'three point one four'),
    ('1,440', 'one thousand four hundred and forty'), ('1,200', 'one thousand two hundred'), ('1,500', 'one thousand five hundred'),
    ('2023', 'twenty twenty-three'),
]


def jobs(data):
    V = data['voices']
    out = []

    def add(vid, text, voice):
        out.append((vid, text, V[voice]))

    m = data['math']
    for w in m['word']:
        add(w['id'], w['en'], 'math'); add(w['id'] + '_s', w['say'], 'math')
    add(m['box']['intro']['v'], m['box']['intro']['en'], 'math')
    for q in m['box']['qs']:
        add(q['id'], q['en'], 'math'); add(q['id'] + '_s', q['say'], 'math')
    for l in m['collatz']['lines']:
        add(l['v'], l['en'], 'math')
    for p in m['liar']:
        add(p['intro']['v'], p['intro']['en'], 'math'); add(p['say']['v'], p['say']['en'], 'math')
        for s in p['says']:
            add(s['v'], s['en'], s['who'])
    g = data['guide']
    add(g['sorry']['v'], g['sorry']['en'], 'guide')
    for ms in g['missions']:
        who = ms['who']
        add(ms['ask']['v'], ms['ask']['en'], who); add(ms['thanks']['v'], ms['thanks']['en'], who)
        for st in ms['steps']:
            if 'says' in st:
                add(st['says']['v'], st['says']['en'], who)
            for o in st['options']:
                add(o['v'], o['en'], 'guide')
                if 'react' in o:
                    add(o['react']['v'], o['react']['en'], who)
    t = g['tram']
    add(t['pardon']['v'], t['pardon']['en'], t['who'])
    for tu in t['turns']:
        add(tu['he']['v'], tu['he']['en'], t['who'])
        for o in tu['options']:
            add(o['v'], o['en'], 'guide')
    sp = os.path.join(ROOT, f"src/data/english/mine/{data['slug']}-say.json")
    if os.path.exists(sp):
        sd = json.load(open(sp, encoding='utf-8'))
        for key, it in sd['items'].items():
            add(it['v'], it['en'], 'math' if key.startswith('w') else 'guide')
        for r in sd.get('ref', []):
            add(r['v'], r['en'], 'math')
    dp = os.path.join(ROOT, f"src/data/english/mine/{data['slug']}-drive.json")
    if os.path.exists(dp):
        for l in json.load(open(dp, encoding='utf-8'))['lines']:
            add(l['v'], l['en'], l['voice'])
    ids = [j[0] for j in out]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        sys.exit(f'同じ id が2つある: {sorted(dup)}')
    return out


def main():
    slug = sys.argv[1]
    redo = set()
    if '--redo' in sys.argv:
        redo = set(sys.argv[sys.argv.index('--redo') + 1].split(','))
    data = json.load(open(os.path.join(ROOT, f'src/data/english/mine/{slug}.json'), encoding='utf-8'))
    out_dir = os.path.join(ROOT, 'public/mine', slug, 'voice')
    os.makedirs(out_dir, exist_ok=True)
    todo = [j for j in jobs(data) if j[0] in redo or not os.path.exists(os.path.join(out_dir, j[0] + '.mp3'))]
    print(f'{slug}: 全部で {len(jobs(data))} 本、これから録るのは {len(todo)} 本', flush=True)
    if '--list' in sys.argv or not todo:
        return
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(LIB, 'kokoro-v1.0.onnx'), os.path.join(LIB, 'voices-v1.0.bin'))
    for n, (vid, text, voice) in enumerate(todo, 1):
        for a, b in SPELL:
            text = text.replace(a, b)
        samples, sr = k.create(text, voice=voice, speed=0.9, lang='en-gb' if voice[0] == 'b' else 'en-us')
        wav = os.path.join(tempfile.gettempdir(), f'mine-{vid}.wav')
        sf.write(wav, samples, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-17:TP=-1.5,apad=pad_dur=0.15', '-ac', '1', '-b:a', '64k', os.path.join(out_dir, vid + '.mp3')], check=True)
        os.remove(wav)
        if n % 20 == 0:
            print(f'  {n} / {len(todo)}', flush=True)
    print('録り終わり', flush=True)


if __name__ == '__main__':
    main()
