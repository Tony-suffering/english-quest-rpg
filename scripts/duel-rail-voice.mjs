// 最初から港町までの1本道の、登場人物の声。1行につき3回録って、別のAIに聞かせて いちばん良い物を残す
//   node scripts/duel-rail-voice.mjs <名前,名前|all>   → public/duel/rail/voice/<名前>.mp3 と src/app/word-duel/first/voices.json(秒)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const OUT = 'public/duel/rail/voice', TMP = process.env.TEMP + '/rail-voice', H = { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, JS = 'src/app/word-duel/first/voices.json';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const WHO = {
    haru: ['onyx', '70歳の老人。森で暮らす頑固な札守。低くしわがれた声。ぶっきらぼうだが奥にやさしさ。'],
    kai: ['verse', '15歳の少年トワキ。明るい声、負けずぎらい、早口。男の子の高めの声。'],
    v500: ['ash', '50歳の木こり。大柄で太い声、のんびりした田舎の男。'],
    g500: ['coral', '22歳の女性。森のジムの主。落ち着いて自信がある、少しいたずらっぽい。'],
    dan: ['shimmer', '20代の女性。敵の団員。静かで冷たく、ささやくように話す。悪気なく、かなしそう。'],
    boss: ['sage', '年齢の分からない中性的な団長。とても静かで上品、ゆっくり。底に古いさびしさ。'],
    fire: ['ballad', '小さな炎のライオンの子。やんちゃな男の子の高い声、元気いっぱい。'], water: ['nova', '水の子。物静かな女の子の声、少し恥ずかしがり。'], grass: ['coral', '子鹿。明るく無邪気な幼い女の子の声。'],
    m010: ['ballad', '雷のアライグマ。生意気で早口の少年の声。'], m013: ['shimmer', '夜の虫の子。低く静かな、ひそひそ声。'],
};
const V = {
    'rail_haru-1': ['haru', 'その紙、見せてみろ。……きゅうひゃくきゅうじゅうばんか。', '前半はぶっきらぼう。後半は息をのむ。'],
    'rail_haru-2': ['haru', 'オレは、ふだもりの、ホサク。きゅうひゃく、はちじゅうきゅう、まで言えた。これだけが、どうしても口から出なかった。', '悔しさをかくして、低く。'],
    'rail_haru-4': ['haru', 'おうじょうの塔のてっぺんで、きゅうひゃく、きゅうじゅう、ぜんぶ言えたら「言葉の王」だ。おまえ、やるか。', '最後の「おまえ、やるか」は、にやりと挑む。'],
    'rail_kai-0': ['kai', 'おーい！　おまえも、相棒もらったのか！', '遠くから走ってきて呼ぶ。'],
    'rail_kai-1': ['kai', 'おれは、トワキ！　こいつはコハク。名前を呼ぶとさ、笑うんだぜ。コハク！　ほらな！', 'うれしくて自慢したくてたまらない。'],
    'rail_kai-2': ['kai', '今朝からもう、ひゃっかい呼んだ。……よし、勝負だ。どっちが早いか！', '笑ってから、急に本気。'],
    'rail_kai_win-0': ['kai', 'くっそー、負けた！　コハク、帰って特訓だ！', '悔しいのに笑っている、大声。'],
    'rail_kai_win-1': ['kai', 'あ、白い服のやつらに気をつけろよ。あの竜を放ったの、あいつら、白紙団（はくしだん）だ。', '声をひそめる。'],
    'rail_cart-0': ['v500', 'わしはソマキチ、木こりだ。見てくれ、この荷車。ひと月、動かん。', 'ため息まじり、力がない。'],
    'rail_cart-1': ['v500', '手は、直し方を覚えとる。なのに言葉が出てこんと、手が動かんのだ。', '自分でも不思議で、つらい。'],
    'rail_cart_ok-0': ['v500', 'お……おお、手が動く！　直し方が、ぜんぶ出てくる！', '小さなおどろきから、大声の喜びへ。'],
    'rail_cart_ok-1': ['v500', '港へ行くなら、朝いちばんに来い。こいつで送ってやる。', '豪快に笑って。'],
    'rail_gym-0': ['g500', '森のジムへようこそ。セノエだよ。', 'ゆったり、余裕。'],
    'rail_gym-1': ['g500', '言葉は、覚えただけじゃ動かない。さっき取り戻した言葉、文の中で使ってみせて。', '挑戦を楽しむように。'],
    'rail_steal-1': ['dan', 'ごめんね。この子の名前、もらっていく。名前がなければ、呼ばれて傷つくこともないでしょう。', '子守歌のようにやさしく、ぞっとする静けさ。'],
    'rail_vow-0': ['kai', '……なんて、名前だっけ。百回、呼んだのに。', '泣くのをこらえた小さな声。ふるえている。'],
    'rail_vow-1': ['kai', '港だ。あの女、港へ行った。……先に行く。ぜったい、取り返す。', '涙をふいて、低く決意する。'],
    'maku_500-1': ['dan', '団長。森の言葉が、取り返されました。子どもが、ひとりで。', '報告。声が少しこわばる。'],
    'maku_500-2': ['boss', 'だれに教わった子だい。', 'おだやか。興味がなさそうに。'],
    'maku_500-3': ['dan', 'ふだもりの、ホサクです。', '言いにくそうに。'],
    'maku_500-5': ['boss', '……そう。あの人は、まだ、茶をふたつ、いれているのかな。', '長い間のあと、なつかしさがにじむ。'],
    'depart_500-1': ['kai', '……先に行くつもりだったんだよ。道が、わかんなくて。', '気まずい。照れかくし。'],
    'depart_500-2': ['v500', '白い服の女なら、ゆうべ見たぞ。紙の束を舟に積んで、川を下っていった。', '思い出しながら。'],
    'depart_500-5': ['v500', 'おかしい。車輪は回るぞ。……どこへ、何しに行くんだったか。出てこん。', '首をかしげ、最後は不安になる。'],
    'depart_500-7': ['kai', '……この町、「届ける」が、消えてる。', '息をのんで、ひくく。'],
    'call-0': ['kai', 'コハク！', '元気づけるように、大きく呼ぶ。'],   // 2回目は この声を途中で切った物(call-1)、3回目は声が出ない
    'late-1': ['kai', 'もらい！', '勝ちほこって短く。'], 'late-3': ['kai', 'あと1つで、おれの勝ちだ！', '興奮して。'],
    'fire-hi': ['fire', 'よっしゃ、行くぞ！', '飛び出してきた。'], 'fire-down': ['fire', 'まだだ。……呼んでくれ。オレの名前。', '傷だらけで、苦しい息。'], 'fire-back': ['fire', '聞こえた！　ぜんぶ、叩き返す！', '力がみなぎる大声。'],
    'water-hi': ['water', '……よろしく。', '小さな声。'], 'water-down': ['water', '……呼んで。わたしの名前。', '消えそうな声。'], 'water-back': ['water', '聞こえた。言葉を、ちょうだい。', '静かに強く。'],
    'grass-hi': ['grass', 'いっしょに、がんばろ！', 'はずむ声。'], 'grass-down': ['grass', 'ねえ……なまえ、よんで。', '泣きそう。'], 'grass-back': ['grass', 'きこえたよ！　ことば、いっぱい、ちょうだい！', '元気いっぱい。'],
    'm010-two': ['m010', 'つぎ、2体いっぺんに来た！', 'あわてて。'], 'm013-him': ['m013', 'あいつだ。言葉を、ぜんぶ食ったやつ。', 'おびえた、ひそひそ声。'],
};
const FF = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]);
const plain = t => t.replace(/（[^）]*）/g, ''), strip = t => t.replace(/[\s。、！？…「」　．，.!?,・]/g, '');
const tts = async (v, how, text, f) => { const r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify({ model: 'gpt-4o-mini-tts-2025-12-15', voice: v, input: text.replace(/（([^）]*)）/g, ''), instructions: `日本のアニメ映画の声優として演じる。朗読やナレーションにしない。人物: ${how[0]} この一言: ${how[1]} テンポは速め、余計な間を入れない。${/（/.test(text) ? '読み方: ' + [...text.matchAll(/([一-龠]+)（([^）]*)）/g)].map(m => `${m[1]}は「${m[2]}」`).join('、') : ''}`, response_format: 'wav' }) }); if (!r.ok) throw new Error(`tts ${r.status} ${(await r.text()).slice(0, 160)}`); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); };
const act = async (v, how, text, f) => { const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: 'gpt-audio-1.5', modalities: ['text', 'audio'], audio: { voice: v, format: 'wav' }, messages: [{ role: 'system', content: `あなたは日本のアニメ映画の一流声優。渡されたせりふだけを、一字も変えず、本気で演じて言う。前置きも返事もしない。人物: ${how[0]}` }, { role: 'user', content: `演技: ${how[1]} テンポは速め。\nせりふ: ${text}` }] }) }), j = await r.json(); if (!j.choices?.[0]?.message?.audio) throw new Error('act ' + JSON.stringify(j).slice(0, 160)); fs.writeFileSync(f, Buffer.from(j.choices[0].message.audio.data, 'base64')); };
const hear = async f => { const fd = new FormData(); fd.append('model', 'gpt-4o-transcribe'); fd.append('language', 'ja'); fd.append('prompt', 'トワキ、コハク、ホサク、ソマキチ、セノエ。ふだもり。白紙団。990番。言葉の王。'); fd.append('file', new Blob([fs.readFileSync(f)]), 'a.mp3'); const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: H.Authorization }, body: fd }); return (await r.json()).text || ''; };
/** 台本との近さ(0〜1)。かな・漢字・数字のゆれは そろえてから比べる */
const norm = t => strip(t).replace(/きゅうひゃくきゅうじゅう|九百九十/g, '990').replace(/きゅうひゃくはちじゅうきゅう|九百八十九/g, '989').replace(/札守/g, 'ふだもり').replace(/ひゃっかい|100回/g, '百回').replace(/俺|オレ/g, 'おれ').replace(/お前/g, 'おまえ').replace(/おうじょう/g, '王城').replace(/全部/g, 'ぜんぶ').replace(/頑張/g, 'がんば').replace(/行く/g, 'いく').replace(/名前/g, 'なまえ').replace(/呼んで/g, 'よんで').replace(/聞こえ/g, 'きこえ').replace(/言葉/g, 'ことば').replace(/琥珀/g, 'コハク').replace(/一緒/g, 'いっしょ').replace(/がんばろう/g, 'がんばろ');
const near = (x, y) => { const a = norm(x), b = norm(y), d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return 1 - d[b.length] / Math.max(a.length, b.length, 1); };
const judge = async (fs3, how, text) => { const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: 'gpt-audio-1.5', modalities: ['text'], messages: [{ role: 'user', content: [{ type: 'text', text: `アニメ映画の音響監督として、同じせりふの録音 ${fs3.length} 本(1から順)を聞き比べる。\nせりふ: ${plain(text)}\n人物: ${how[0]}\n演技: ${how[1]}\n日本語の発音・抑揚の自然さ、人物の年齢と性別に合うか、感情、棒読みでないかを見て、各10点満点で厳しく採点。答えは JSON だけ: {"scores":[..],"best":番号,"why":"30字以内"}` }, ...fs3.map(f => ({ type: 'input_audio', input_audio: { data: fs.readFileSync(f).toString('base64'), format: 'mp3' } }))] }] }) }), j = await r.json(), t = j.choices?.[0]?.message?.content || ''; try { return JSON.parse(t.match(/\{[\s\S]*\}/)[0]); } catch { return { scores: [], best: 1, why: '採点が読めない ' + JSON.stringify(j).slice(0, 90) }; } };
/** 前後の無音を切り、音量をそろえる */
const tidy = (a, b) => FF(['-i', a, '-af', 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.12,areverse,atempo=1.08,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=44100', '-ac', '1', '-b:a', '80k', b]);
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
const names = process.argv[2] === 'all' ? Object.keys(V) : process.argv[2].split(','), secs = fs.existsSync(JS) ? JSON.parse(fs.readFileSync(JS, 'utf8')) : {};
const one = async k => {
    const [who, text, how] = V[k], [v, man] = WHO[who], hw = [man, how], raw = [0, 1, 2, 3, 4].map(i => `${TMP}/${k}-${i}.wav`), cut = raw.map(f => f.replace('.wav', '.mp3')), AV = { onyx: 'onyx', nova: 'marin' }[v] || v;
    const got = (await Promise.all([tts(v, hw, text, raw[0]), tts(v, hw, text, raw[1]), act(AV, hw, text, raw[2]), tts(v, hw, text, raw[3]), act(AV, hw, text, raw[4])].map(p => p.then(() => true, e => (console.error(k, e.message), false))))).map((g, i) => g && (tidy(raw[i], cut[i]), dur(cut[i]) > .2 && dur(cut[i]) < (/^call/.test(k) ? 1.1 : 1.6 + strip(text).length * .3)) ? cut[i] : null);
    const words = await Promise.all(got.map(f => f ? hear(f) : '')), sim = got.map((f, i) => f ? near(words[i], plain(text)) : -1), top = Math.max(...sim), alive = got.map((f, i) => f && (/^call/.test(k) || (sim[i] >= .72 && sim[i] >= top - .08)) ? i : -1).filter(i => i >= 0);
    if (!alive.length) { console.log('NG', k, JSON.stringify(words), sim.map(s => s.toFixed(2)).join()); return; }
    const j = await judge(alive.map(i => cut[i]), hw, text), b = alive[(j.best || 1) - 1] ?? alive[0]; fs.copyFileSync(cut[b], `${OUT}/${k}.mp3`); secs[k] = +dur(cut[b]).toFixed(2); console.log(k, `${b === 2 || b === 4 ? 'act' : 'tts'}${b} 一致${sim[b].toFixed(2)}`, JSON.stringify(j.scores), `${secs[k]}秒`, `「${words[b]}」`, j.why);
};
const q = [...names]; await Promise.all(Array.from({ length: 8 }, async () => { for (let k; (k = q.shift());) await one(k).catch(e => console.error('NG', k, e.message)); }));
fs.writeFileSync(JS, JSON.stringify(Object.fromEntries(Object.entries(secs).sort()), null, 1) + '\n');
