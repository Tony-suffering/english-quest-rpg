// node scripts/battle-links.mjs   相棒バトル(/battle)の「かえし技」と「連鎖」の表を作る → public/battle/links.json
//   かえし技 = 反対の意味の言葉(990語の外の言葉でもいい)。連鎖 = 990語の中で ほぼ同じ意味の言葉
//   GPT に2回通す: 1回め 作る、2回め 別の頼み方で1つずつ確かめる。両方が通したものだけ残す
//   OPENAI_API_KEY は iwasaki-naisou-website/.env.local から読む(このレポの .env.local に無ければ)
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
const LIST = words.map(x => `${x.w}=${x.j}`).join('\n');
const MAKE = `You build data for an English vocabulary battle game for Japanese TOEIC learners.
For each target word (given with its Japanese meaning, which fixes the sense), return:
- "ant": the single most natural English ANTONYM for that sense, one word, common in business English (e.g. delay -> expedite, increase -> decrease, accept -> reject). Give a short Japanese meaning "aj" in the same style as the input (e.g. "早める、促進する"). If the sense has no clear, natural one-word antonym, use null. Never force one.
- "syn": words FROM THE GIVEN LIST ONLY whose meaning is nearly the same in this sense, so a learner would accept them as synonyms (e.g. postpone ~ delay). At most 3. Empty array if none. Do not include the word itself.
Return JSON {"items":[{"w":"...","ant":{"w":"...","aj":"..."}|null,"syn":["..."]}]} in the same order.`;
const CHECK = `You are a strict checker for an English vocabulary game for Japanese TOEIC learners. Each item gives a word with its Japanese sense and proposed relations.
For each relation answer true only if a careful English teacher would agree without hesitation:
- "ant_ok": the antonym is a real, natural opposite of the word IN THIS SENSE, and its Japanese "aj" is correct.
- "syn_ok": for each synonym, true if it means nearly the same in this sense (array of booleans, same order).
Return JSON {"items":[{"w":"...","ant_ok":true|false|null,"syn_ok":[...]}]} in the same order. Use null for ant_ok when there is no antonym.`;
const OUT = 'public/battle/links.json', TMP = 'scripts/.battle-links-raw.json';
const raw = fs.existsSync(TMP) ? JSON.parse(fs.readFileSync(TMP, 'utf8')) : {};
const todo = words.filter(x => !raw[x.i]);
for (let k = 0; k < todo.length; k += 50) {
    const part = todo.slice(k, k + 50);
    const made = await ask(MAKE, `LIST (all words in the game):\n${LIST}\n\nTARGETS:\n${part.map(x => `${x.w}=${x.j}`).join('\n')}`);
    const items = (made.items || []).filter(it => it && it.w);
    const checked = await ask(CHECK, JSON.stringify(items.map(it => ({ w: it.w, sense: byW.get(String(it.w).toLowerCase())?.j, ant: it.ant, syn: (it.syn || []).map(s => `${s}=${byW.get(String(s).toLowerCase())?.j || '?'}`) }))));
    const ok = new Map((checked.items || []).map(c => [String(c.w).toLowerCase(), c]));
    for (const it of items) {
        const x = byW.get(String(it.w).toLowerCase()); if (!x || !part.includes(x)) continue;
        const c = ok.get(x.w.toLowerCase()) || {};
        raw[x.i] = { made: it, check: c };
    }
    fs.writeFileSync(TMP, JSON.stringify(raw));
    console.log(`${Object.keys(raw).length}/${words.length}`);
}
// 両方が通したものだけ。かえし技の言葉は いつも「その意味での日本語」つきの新しい言葉として持つ
// (990語の中の同じ綴りに寄せると、別の意味の訳が出る: expand の反対 contract が「契約」になる)
// 2026-12-20 俺が全部読んで外したもの(意味の向きがずれている・弱い)
const DROP_A = new Set(['replace', 'recent', 'discrepancy', 'oblige', 'confirm', 'sales', 'outstanding']);
const DROP_S = [['outstanding', 'notable'], ['exclusive', 'dedicated'], ['premium', 'surcharge'], ['offer', 'proposal'], ['assemble', 'compile'], ['protect', 'conserve']];
const dropS = (a, b) => DROP_S.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const links = {};
let ants = 0, syns = 0;
for (const x of words) {
    const r = raw[x.i]; if (!r) continue;
    const e = {};
    const a = r.made.ant;
    if (a && a.w && a.aj && r.check.ant_ok === true && /^[a-z][a-z-]{1,15}$/i.test(a.w) && a.w.toLowerCase() !== x.w.toLowerCase()) {
        if (!DROP_A.has(x.w.toLowerCase())) { e.a = { w: a.w.toLowerCase(), j: String(a.aj).replace(/（/g, '(').replace(/）/g, ')').slice(0, 18) }; ants++; }
    }
    const s = (r.made.syn || []).map((w, n) => (r.check.syn_ok?.[n] === true ? byW.get(String(w).toLowerCase()) : null)).filter(y => y && y.i !== x.i && !dropS(x.w, y.w)).map(y => y.i);
    if (s.length) { e.s = [...new Set(s)]; syns++; }
    if (e.a || e.s) links[x.i] = e;
}
// 連鎖は向きを問わない: A の仲間に B がいれば B の仲間にも A
for (const [i, e] of Object.entries(links)) for (const j of e.s || []) { const f = links[j] || (links[j] = {}); f.s = [...new Set([...(f.s || []), i])]; }
fs.mkdirSync('public/battle', { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(links));
console.log(`かえし技 ${ants}語 / 連鎖 ${syns}語 → ${OUT}`);
