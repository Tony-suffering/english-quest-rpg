// 151体の1体ずつの魅力(2026-12-09 本人「モンスター1体ずつに魅力がないと、集める気にならない」)
// 名前・属性・進化段階・出る土地から、性格(短い語)・クセ(1文)・図鑑の一言(1文)を GPT-5.5 に書かせる → src/data/monster-charm.json
// 使い方: node scripts/duel-charm-generate.mjs [--only m001,m002]  (済んだ子は飛ばす。書き直すなら json から消す)
import fs from 'fs';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const D = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const OUT = 'src/data/monster-charm.json';
const LAND = { 500: 'はじまりの森', 600: '港町', 700: '時計塔', 800: '雪の峠', 900: '王城' };
const plan = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const only = arg('--only')?.split(',');
const need = D.mons.filter(m => (!only || only.includes(m.id)) && !plan[m.id]);
const GUIDE = `モンスター育成RPG「言の葉島」の図鑑を書く。島のモンスターは人の言葉を聞いて技を出す。敵の白紙団はモンスターから言葉を抜き取る。遊ぶ人は大学生・高校生。
各モンスターに3つ書く:
- trait: 性格をひと言(4〜8字。例「くいしんぼう」「見栄っぱり」「さびしがり」)。151体で同じ語をなるべく繰り返さない
- quirk: その子ならではのクセや行動を1文(20〜34字)。目に浮かぶ具体的な動き。かわいさ・おかしさ・少しの哀しさのどれかがある
- dex: 図鑑の一言(28〜46字)。言の葉島の暮らしや言葉とのかかわりが少し見える。説明調・翻訳調にしない。市販のゲームの図鑑の文の自然な日本語
同じ進化の系統(line が同じ)は、性格がつながりつつ段階で変わる(幼い→頼もしい、など)。伝説・幻は格を上げる。
返す形: JSON {"charm":{"<id>":{"trait":"...","quirk":"...","dex":"..."}}}`;
for (let i = 0; i < need.length; i += 30) {
    const batch = need.slice(i, i + 30).map(m => ({ id: m.id, name: m.name, type: D.types[m.type].ja, line: m.line, stage: `${m.stage}/${m.stages}`, rarity: m.rarity, land: LAND[m.land] }));
    let t = null;
    for (let k = 0; k < 4 && !t; k++) { try {
        const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body: JSON.stringify({ model: 'gpt-5.5', text: { format: { type: 'json_object' } }, input: GUIDE + '\n' + JSON.stringify(batch) }) });
        const j = await r.json(); t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text || null;
        if (!t) console.error(JSON.stringify(j).slice(0, 200));
    } catch (e) { console.error('retry', e.cause?.code); await new Promise(r => setTimeout(r, 4000)); } }
    if (!t) continue;
    Object.assign(plan, JSON.parse(t).charm); fs.writeFileSync(OUT, JSON.stringify(plan, null, 1)); console.log('charm', Object.keys(plan).length);
}
