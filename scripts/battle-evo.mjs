// node scripts/battle-evo.mjs   相棒バトル(/battle)の「進化技」の表を作る → public/battle/evo.json
//   進化 = その言葉を使った よく出る言い回し(熟語・決まった組み合わせ)。2回当てた言葉が 手札で進化して出る
//   GPT に2回通す: 1回め 作る、2回め 別の頼み方で確かめる。両方が通したものだけ残す(battle-links.mjs と同じ型)
import fs from 'node:fs';
const read = p => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const KEY = (read('.env.local') + '\n' + read('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local')).match(/^OPENAI_API_KEY=["']?([^"'\r\n]+)/m)[1];
const MODEL = 'gpt-6.2-sol';
const words = JSON.parse(fs.readFileSync('public/quest/words.json', 'utf8')).words;
const byW = new Map(words.map(x => [x.w.toLowerCase(), x]));
const ask = async (system, user) => {
    for (let t = 0; t < 4; t++) {
        const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
        const d = await r.json(); const c = d.choices?.[0]?.message?.content;
        if (c) try { return JSON.parse(c); } catch { /* もう一度 */ }
        console.log('retry', r.status, JSON.stringify(d).slice(0, 200)); await new Promise(z => setTimeout(z, 3000 * (t + 1)));
    }
    throw new Error('GPT が答えない');
};
const MAKE = `You build data for an English vocabulary battle game for Japanese TOEIC learners.
For each target word (given with its Japanese meaning, which fixes the sense), give ONE very common English phrase that USES this word in this sense:
a collocation, phrasal verb or idiom a TOEIC learner will actually meet (e.g. deadline -> "meet the deadline", postpone -> "postpone the meeting", reimburse -> "reimburse travel expenses", renew -> "renew a contract").
Rules: 2 to 4 words, the target word (or its inflected form) must appear, no names, no slang, no "someone/something" placeholders.
Also give "pj": a short natural Japanese translation of the whole phrase (at most 14 characters).
Return JSON {"items":[{"w":"...","p":"...","pj":"..."}]} in the same order.`;
const CHECK = `You are a strict checker for an English vocabulary game for Japanese TOEIC learners. Each item gives a word, its Japanese sense, a proposed phrase "p" and its Japanese "pj".
Answer "ok": true only if ALL hold: the phrase is natural, common English that a native business speaker uses; it uses the word in the given sense; and "pj" is a correct, natural Japanese translation of the phrase.
Return JSON {"items":[{"w":"...","ok":true|false}]} in the same order.`;
const OUT = 'public/battle/evo.json', TMP = 'scripts/.battle-evo-raw.json';
const raw = fs.existsSync(TMP) ? JSON.parse(fs.readFileSync(TMP, 'utf8')) : {};
const todo = words.filter(x => !raw[x.i]);
for (let k = 0; k < todo.length; k += 60) {
    const part = todo.slice(k, k + 60);
    const made = await ask(MAKE, part.map(x => `${x.w}=${x.j}`).join('\n'));
    const items = (made.items || []).filter(it => it && it.w && it.p && it.pj);
    const checked = await ask(CHECK, JSON.stringify(items.map(it => ({ w: it.w, sense: byW.get(String(it.w).toLowerCase())?.j, p: it.p, pj: it.pj }))));
    const ok = new Map((checked.items || []).map(c => [String(c.w).toLowerCase(), c.ok === true]));
    for (const it of items) {
        const x = byW.get(String(it.w).toLowerCase()); if (!x || !part.includes(x)) continue;
        raw[x.i] = { p: String(it.p).trim(), pj: String(it.pj).trim(), ok: ok.get(x.w.toLowerCase()) === true };
    }
    fs.writeFileSync(TMP, JSON.stringify(raw));
    console.log(`${Object.keys(raw).length}/${words.length}`);
}
const evo = {};
for (const x of words) {
    const r = raw[x.i]; if (!r || !r.ok) continue;
    const n = r.p.split(/\s+/).length, stem = x.w.toLowerCase().slice(0, Math.max(3, x.w.length - 3));
    if (r.p.toLowerCase() === x.w.toLowerCase() || n < 2 || n > 4 || r.p.length > 26 || !r.p.toLowerCase().includes(stem) || r.pj.length > 16) continue;
    evo[x.i] = { p: r.p, pj: r.pj.replace(/（/g, '(').replace(/）/g, ')') };
}
fs.writeFileSync(OUT, JSON.stringify(evo));
console.log(`進化 ${Object.keys(evo).length}語 → ${OUT}`);
