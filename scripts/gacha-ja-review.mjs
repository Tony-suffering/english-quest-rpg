// 名呼びの祭壇(ガチャ 2版め)の題・台詞を別のモデルに読ませて直しをもらう。結果は標準出力に出すだけ(反映は人が story.ts に写す)
//   node scripts/gacha-ja-review.mjs
import fs from 'node:fs';
const key = (fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.+)$/m) || [])[1]?.trim().replace(/^["']|["']$/g, '');
if (!key) { console.error('OPENAI_API_KEY が .env.local に無い'); process.exit(1); }
const src = fs.readFileSync('src/components/gacha/v2/story.ts', 'utf8');
const part = src.slice(src.indexOf('export const SHRINES'), src.indexOf('type CharmRow')) + src.slice(src.indexOf('export const W2'));
const sys = `あなたは日本のスマホRPG(中高生〜大学生向け)のシナリオと画面の言葉の校正者。
世界: 言の葉島。口にした言葉が生き物になる。白い札に名を書くとその子が残る。「札に書いた名は残る。声だけの名は、いつか消える」。年に一度の「名送り」で名が海に流される。札守ホサクは口の悪い年寄りの職人(べらんめえ寄り、短く言い切る)。物語の最後、島の誰もホサクを覚えていない。
ガチャ: 旅で英語を当てると石がたまり、祭壇に石を置くと白い札が降り、名が書かれて、その子が現れる。
頼み: 下の TypeScript の中の日本語(祠の名、一言、ホサクの台詞、地の文、画面の言葉)を読み、しょぼい・不自然・AIくさい・意味が通りにくいものだけ直す。良いものはそのまま。SHRINES の line と OMEN は物語本文からの引用なので変えない。画面の言葉は短く。
出力は JSON だけ: {"fixes":[{"where":"KEEPER.2[0] など","before":"...","after":"...","why":"短く"}]}`;
const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: 'gpt-5.5', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: part }] }),
});
const j = await res.json();
if (!res.ok) { console.error(JSON.stringify(j).slice(0, 600)); process.exit(1); }
console.log(j.choices[0].message.content);
