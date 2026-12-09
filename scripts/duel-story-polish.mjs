// 物語の台詞(src/data/quest-story.json)を GPT-5.5 に読ませて、日本語として変な所・話の通じない所だけ直させる
// 話し手ごとの口調(じいさんの べらんめえ 等)と、筋・行数は変えない。直した前後は claudedocs/duel-ja/story-polish.json
// 使い方: node scripts/duel-story-polish.mjs [--apply]
import fs from 'fs';
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const F = 'src/data/quest-story.json', LOG = 'claudedocs/duel-ja/story-polish.json';
const S = JSON.parse(fs.readFileSync(F, 'utf8'));
const GUIDE = `あなたはゲームシナリオの監修者。TOEICの英単語で戦うモンスター育成RPG(遊ぶ人は大学生・高校生)の台詞を校正する。
世界: 言の葉島。モンスターは人の言葉を聞いて技を出す。主人公は白い札に相棒の言葉を刻んで連れ歩く。白紙団はモンスターから言葉を抜き取る悪者。
直す対象だけ返す: 日本語として不自然・翻訳調、意味が通らない、話の前後とつながらない、説明しすぎて台詞に聞こえない、同じ言い回しの連発。
話し手ごとの口調はそのまま保つ(cast を見る)。筋・固有名・ゲームの仕組みの説明の中身は変えない。「封」の字は使わない。
返す形: JSON {"fix":[{"scene":"<場面名>","i":<行番号0始まり>,"after":"<直した台詞>","why":"短い理由"}]}`;
const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body: JSON.stringify({ model: 'gpt-5.5', text: { format: { type: 'json_object' } }, input: GUIDE + '\ncast: ' + JSON.stringify(S.cast) + '\nscenes: ' + JSON.stringify(S.scenes) }) });
const j = await r.json(); const t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text;
if (!t) { console.error(JSON.stringify(j).slice(0, 300)); process.exit(1); }
const fix = (JSON.parse(t).fix || []).filter(f => S.scenes[f.scene]?.[f.i] && typeof f.after === 'string' && f.after.trim() && !/封/.test(f.after));
const log = fix.map(f => ({ scene: f.scene, i: f.i, who: S.scenes[f.scene][f.i][0], before: S.scenes[f.scene][f.i][1], after: f.after.trim(), why: f.why || '' }));
fs.mkdirSync('claudedocs/duel-ja', { recursive: true }); fs.writeFileSync(LOG, JSON.stringify(log, null, 1));
if (process.argv.includes('--apply')) { for (const f of log) S.scenes[f.scene][f.i][1] = f.after; fs.writeFileSync(F, JSON.stringify(S, null, 1)); }
console.log('fix', log.length, process.argv.includes('--apply') ? 'applied' : 'proposal only');
