// 図鑑の文の見直し: 151体分を GPT-5.5 に読ませて、日本語として崩れた所・不自然な所だけ直させる
// (2026-12-09 「そそっかし」のような語の欠け、翻訳調、同じ言い回しの繰り返し)。直した前後は claudedocs/duel-ja/charm-polish.json
// 使い方: node scripts/duel-charm-polish.mjs
import fs from 'fs';
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const D = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const OUT = 'src/data/monster-charm.json', LOG = 'claudedocs/duel-ja/charm-polish.json';
const C = JSON.parse(fs.readFileSync(OUT, 'utf8'));
const GUIDE = `モンスター育成RPGの図鑑の文を校正する。読む人は大学生・高校生。市販のゲームの図鑑として自然な日本語にする。
直す対象だけ返す: 語の欠け(例: そそっかし→そそっかしい)、助詞の誤り、翻訳調・説明調、意味が通らない文、近くの子と同じ言い回し。
直さなくてよいものは返さない。意味・その子らしさ・長さ(trait 4〜8字 / quirk 20〜34字 / dex 28〜46字)は保つ。「封」の字は使わない。
返す形: JSON {"fix":{"<id>":{"trait"?:"...","quirk"?:"...","dex"?:"...","why":"短い理由"}}}`;
const log = [];
const ids = D.mons.map(m => m.id).filter(id => C[id]);
for (let i = 0; i < ids.length; i += 40) {
    const batch = ids.slice(i, i + 40).map(id => { const m = D.mons.find(x => x.id === id); return { id, name: m.name, ...C[id] }; });
    let t = null;
    for (let k = 0; k < 4 && !t; k++) { try {
        const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body: JSON.stringify({ model: 'gpt-5.5', text: { format: { type: 'json_object' } }, input: GUIDE + '\n' + JSON.stringify(batch) }) });
        const j = await r.json(); t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text || null;
        if (!t) console.error(JSON.stringify(j).slice(0, 200));
    } catch (e) { console.error('retry', e.cause?.code); await new Promise(r => setTimeout(r, 4000)); } }
    if (!t) continue;
    const fix = JSON.parse(t).fix || {};
    for (const [id, f] of Object.entries(fix)) {
        if (!C[id]) continue;
        const before = { ...C[id] };
        for (const k of ['trait', 'quirk', 'dex']) if (typeof f[k] === 'string' && f[k].trim() && !/封/.test(f[k])) C[id][k] = f[k].trim();
        log.push({ id, before, after: C[id], why: f.why || '' });
    }
    fs.writeFileSync(OUT, JSON.stringify(C, null, 1)); fs.writeFileSync(LOG, JSON.stringify(log, null, 1));
    console.log('polish', Math.min(i + 40, ids.length), 'fixed', log.length);
}
