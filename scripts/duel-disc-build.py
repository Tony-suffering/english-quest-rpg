# チクオンジの場面(傷ついたレコード)の問題 → public/quest/disc.json
#   python -X utf8 scripts/duel-disc-build.py     このPCの faster-whisper だけで測る(お金はかからない)
# [ ] が傷の所。単語の時刻を測って、傷を 声のいちばん小さい所に寄せ、隠した言葉が もれ聞こえないかを もう一度 機械に聞かせて確かめる
import difflib, json, re, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio

T = [
 ('t10-p4-83-85', 'ビルの水道工事のお知らせ', [
  ("This is the building management office. On Saturday, May sixteenth, plumbers will [replace the old] water pipes on the fourth floor.", ["replacing the old", "replaced the old", "to replace the old"], "will のあとは、動詞の元の形。plumbers will replace で「水道の業者が取り替える」。"),
  ("Water will be [shut off] on that floor from eight A.M. to four P.M.", ["turned up", "used to", "set out"], "水道管を取り替えるのだから、水は止まる。shut off は「(水・電気を)止める」。TOEIC の工事の知らせに よく出る。"),
  ("The restrooms and kitchen on the fourth floor won't be [available] during that time.", ["expensive", "responsible", "grateful"], "水が止まるので、トイレも台所も使えない。available は「使える・手に入る」。"),
  ("If you're working that day, please use the restrooms [on the third floor].", ["on the fourth floor", "at the third time", "from the third party"], "4階は使えないと言ったばかり。だから、3階のを使ってほしいと案内している。"),
  ("Also, if you need water for any equipment on Saturday, please [contact our office] so we can make other arrangements.", ["contact to our office", "contacting our office", "contacted our office"], "please のあとは元の形。contact は「〜に連絡する」まで含むので、to はつけない。"),
 ]),
 ('t10-p4-71-73', '美術館の朝の知らせ', [
  ("Starting next month, the museum will [switch to] a timed-entry ticket system.", ["switching to", "switched to", "belong to"], "will のあとは元の形。switch to で「〜に切り替える」。"),
  ("Visitors will book a thirty-minute entry window online, [so the galleries] shouldn't get as crowded on weekends.", ["unless the galleries", "until the galleries", "although the galleries"], "時間を決めて予約する。その結果、混まなくなる。原因から結果へつなぐのは so。"),
  ("The system will also show us how many people [to expect] each hour.", ["expecting", "expectation", "expected"], "how many people to expect で「何人来ると見込めばいいか」。疑問の言葉 + to + 元の形。"),
  ("However, about a third of our visitors still arrive without [buying a ticket] in advance.", ["buy a ticket", "bought a ticket", "to buy a ticket"], "without のあとは -ing。「前もって券を買わずに」。"),
  ("So please keep ten walk-in tickets for each time slot, and tell those visitors [how to book] online next time.", ["how booking", "who to book", "booked how"], "tell 人 how to ... で「人に、〜のしかたを教える」。"),
 ]),
 ('t10-p4-77-79', '料理の材料を届ける店の知らせ', [
  ("Every week, we [deliver fresh ingredients] and simple recipes right to your door.", ["delivery fresh ingredients", "delivering fresh ingredients", "are delivered fresh ingredients"], "we の動作が入る所。届ける側なので deliver。delivery は「配達」という物の名前。"),
  ("Most of our meals take about twenty minutes [to prepare].", ["for prepare", "prepared", "preparation"], "take 時間 to ... で「〜するのに時間がかかる」。"),
  ("Some meal-kit companies ask you [to sign up for] a full year.", ["signing up for", "signed up for", "sign up for"], "ask 人 to ... で「人に〜するよう求める」。sign up は「申し込む」。"),
  ("But we know that plans can change. That's why you can pause [or cancel] your order at any time on our Web site.", ["or canceling", "nor cancel", "but canceled"], "pause と同じ形を並べる。予定は変わるもの、だから止めても取り消してもいい。"),
  ("And if you join before the end of the month, your first box will be [half price].", ["twice the price", "sold out", "too late"], "早く入ると得になる、という誘い。half price は「半額」。"),
 ]),
]
PLACE = dict(zip([t[0] for t in T], ([1, 3, 0, 2, 1], [2, 0, 3, 1, 0], [3, 1, 2, 0, 2])))   # 正解の場所が かたよらないように
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
src = {x['k']: x for x in json.load(open('public/quest/listen.json', encoding='utf-8'))['p34']}
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4, num_workers=3)
hear = lambda a: ' '.join(s.text.strip() for s in m.transcribe(a, beam_size=1, without_timestamps=True)[0])
def disc(row):
    k, ja, items = row; bad = 0
    a = decode_audio('public' + src[k]['au'], sampling_rate=16000); tr = ' '.join(src[k]['tr'].split())
    ws = [(norm(w.word), w.start, w.end) for s in m.transcribe(a, word_timestamps=True, beam_size=3)[0] for w in s.words]
    env = np.convolve(np.abs(a), np.ones(320) / 320, 'same')
    quiet = lambda t, b, f: (lambda i, j: (i + int(np.argmin(env[i:j]))) / 16000)(int(max(0, t - b) * 16000), int((t + f) * 16000))
    # 放送ぜんぶの文と 聞き取った語を並べて、文の語 → 時刻 の対応を作る(数字の書き方が違っても ずれない)
    full = [norm(w) for w in tr.split()]; at = {}
    for x, y, n in difflib.SequenceMatcher(None, full, [w[0] for w in ws], False).get_matching_blocks():
        for q in range(n): at[x + q] = y + q
    gs = []
    for n, (text, ng, note) in enumerate(items):
        b, g, e = re.match(r'(.*)\[(.*)\](.*)', text).groups(); line = b + g + e
        assert line in tr, (k, line)
        i0 = len(tr[:tr.index(line)].split()); i1 = i0 + len(line.split()) - 1; j0 = i0 + len(b.split()); j1 = j0 + len(g.split()) - 1
        if j0 not in at or j1 not in at: bad += 1; print('だめ 傷の語が見つからない', k, n, g); continue
        first = ws[at[i0]][1] if i0 in at else ws[at[max(q for q in at if q < i0)]][2] + .1
        last = ws[at[i1]][2] if i1 in at else ws[at[min(q for q in at if q > i1)]][1] - .1
        s0, s1 = quiet(first, .25, .05), quiet(last, .03, .3)
        g0, g1 = quiet(ws[at[j0]][1], .06, .03), quiet(ws[at[j1]][2], .0, .1)
        cut = a.copy(); cut[int(g0 * 16000):int(g1 * 16000)] = 0; got = hear(cut[int(s0 * 16000):int(s1 * 16000)]); inside = hear(np.pad(a[int(g0 * 16000):int(g1 * 16000)], 8000))
        leak = norm(g) in norm(got); bad += leak; print('もれ' if leak else 'ok ', k[-5:], n, f'{g1 - g0:.2f}秒 [{g}] 中:{inside} | 傷あり:{got}', flush=True)
        c = list(ng); c.insert(PLACE[k][n], g)
        gs.append({'at': [round(s0, 2), round(s1, 2)], 'gap': [round(g0, 2), round(g1, 2)], 't': [b, g, e], 'c': c, 'a': c.index(g), 'n': note})
    return {'k': 'disc-' + k[-5:], 'au': src[k]['au'], 'ja': ja, 'g': gs}, bad
with ThreadPoolExecutor(3) as ex: res = list(ex.map(disc, T))   # 盤ごとに並べて測る
out, bad = [r[0] for r in res], sum(r[1] for r in res)
json.dump(out, open('public/quest/disc.json', 'w', encoding='utf-8'), ensure_ascii=False)
print([len(x['g']) for x in out], '答えの場所', [[g['a'] for g in x['g']] for x in out], 'だめ', bad); sys.exit(1 if bad else 0)
