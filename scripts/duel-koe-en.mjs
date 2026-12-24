// 第2部(声の国〜狼の耳の女王)の台詞を英語にする(2026-12-24 本人「英語訳はなんで全部やらないの？」)
//   node scripts/duel-koe-en.mjs   → src/data/koe-story-en.json { lines: { 日本語: 英語 }, names: { 日本語: 英語 } }
// 台詞は Koe.tsx ほかの中に { k: 'だれ', t: '台詞' } の形で書いてある。日本語の文そのものを鍵にして引く(同じ文は同じ訳)。訳してある文は飛ばす
import fs from 'fs';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const DIR = 'src/app/word-duel/quest/', FILES = ['Koe.tsx', 'Rai.tsx', 'Oto.tsx', 'Chiku.tsx', 'Garan.tsx', 'Hino.tsx', 'Kori.tsx', 'KoeStory.ts'], OUT = 'src/data/koe-story-en.json';
const un = s => s.replace(/\\'/g, "'").replace(/\\n/g, '\n').replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\\\/g, '\\');
const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { lines: {}, names: {} };
const names = {}, perFile = {};
for (const f of FILES) {
    const src = fs.readFileSync(DIR + f, 'utf8'), rows = [];
    for (const m of src.matchAll(/(?:\{ k: '(\w+)', t: '((?:[^'\\]|\\.)*)'|cut\('(\w+)', '((?:[^'\\]|\\.)*)')/g)) rows.push([m[1] || m[3], un(m[2] ?? m[4])]);
    perFile[f] = rows;
    const nm = /const NAME: Record<Who, string> = \{([^\n]*)\}/.exec(src);
    if (nm) for (const m of nm[1].matchAll(/(\w+): '([^']*)'/g)) names[m[1]] = m[2];
}
console.log(Object.entries(perFile).map(([f, r]) => `${f} ${r.length}`).join(' / '), '| names', Object.keys(names).length);
const GUIDE = `You are translating the script of a Japanese fantasy story game into English for Japanese adults who study English (TOEIC 500-730). Part 2, "The Land of Voices": the words came back to the island; now voices are being taken. A huge mass of tens of thousands of voices, the King of Voices, speaks with the voice of Queen Shijima, who threw her own voice away forty years ago.
RULES: plain, natural, correct English with short sentences and common words; keep the tone of each speaker (Towaki: a blunt, warm boy; Koruri: a lively girl who delivers bottles; Isari: an old lighthouse radio keeper, dry and brief; Mozu: a cold man who hunts sounds; the King of Voices: slow, heavy). No slang that drops the g of -ing. Do not explain, do not add or drop content. Keep "……" as "..." and keep a trailing dash or cut-off where the Japanese line is cut off. If a line is already English (radio phrases like "Can you hear me?"), return it unchanged. Lines made only of marks ("……", "！") stay as marks.
NAMES: トワキ Towaki, ホサク Hosaku, コルリ Koruri, モズ Mozu, シジマ Shijima, イサリ Isari, ヒタキ Hitaki, シオン Shion, コハク Kohaku, ホトギリ Hotogiri, キキツネ Kikitsune, オレバミ Orebami, ハナモリガン Hanamorigan, ゴウオン Gouon, ライゴク Raigoku, オトヌキ Otonuki, チクオンジ Chikuonji, ガランドン Garandon, ヒノカゲ Hinokage, コオリノスケ Koorinosuke, ナカヌガ Nakanuga, 声の王 the King of Voices, 白紙団 the Blank Paper Order, ことだま kotodama, 言の葉島 Kotonoha Island, 札守 card keeper.
Return JSON: {"en": ["...", ...]} with exactly one English string per input line, same order.`;
async function gpt(sys, user) {
    for (let n = 0; n < 4; n++) {
        const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: JSON.stringify({ model: 'gpt-5.5', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
        const j = await r.json(); try { return JSON.parse(j.choices[0].message.content); } catch { console.log('retry', JSON.stringify(j).slice(0, 200)); }
    }
    return null;
}
const jobs = [];
for (const f of FILES) { const rows = perFile[f]; for (let i = 0; i < rows.length; i += 40) jobs.push([f, rows.slice(i, i + 40)]); }
let k = 0;
await Promise.all(Array.from({ length: 5 }, async () => {
    while (k < jobs.length) {
        const [f, rows] = jobs[k++]; if (rows.every(r => out.lines[r[1]])) continue;
        const j = await gpt(GUIDE, `File ${f}. Lines in story order as "speaker: line" (speaker narr = narration):\n` + rows.map((r, i) => `${i + 1}. ${names[r[0]] || r[0]}: ${r[1]}`).join('\n'));
        if (!j || !Array.isArray(j.en) || j.en.length !== rows.length) { console.log(f, 'FAILED batch', rows[0][1].slice(0, 20), j?.en?.length); continue; }
        rows.forEach((r, i) => { if (!out.lines[r[1]]) out.lines[r[1]] = String(j.en[i]); });
        fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(f, rows.length, 'ok');
    }
}));
const nlist = [...new Set(Object.values(names))].filter(n => n && !out.names[n]);
if (nlist.length) { const j = await gpt(GUIDE + ' Now translate speaker name labels (a title plus a name, e.g. 瓶の配達人 コルリ → "Koruri, the bottle courier"). Keep them short. ？？？ stays ???.', nlist.map((n, i) => `${i + 1}. ${n}`).join('\n')); if (j?.en?.length === nlist.length) nlist.forEach((n, i) => { out.names[n] = String(j.en[i]); }); else console.log('names FAILED'); }
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
const all = Object.values(perFile).flat(), miss = all.filter(r => !out.lines[r[1]]);
console.log('lines', all.length, 'translated', Object.keys(out.lines).length, 'missing', miss.length, 'names', Object.keys(out.names).length);
