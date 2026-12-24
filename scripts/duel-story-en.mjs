// 物語(src/data/quest-story.json)の英語版を作る。場面ごとに行数を変えずに訳し、src/data/quest-story-en.json に書く。
// 既にある場面は とばす(訳し直すときは その場面を消してから)。  node scripts/duel-story-en.mjs
import fs from 'fs';
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const S = JSON.parse(fs.readFileSync('src/data/quest-story.json', 'utf8')), OUT = 'src/data/quest-story-en.json';
const EN = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { cast: {}, scenes: {} };
const GUIDE = `You are translating the story of a Japanese mobile word-RPG, WORD MONSTERS, into English for Japanese adults studying for TOEIC who will read the story in English to practise reading.
STYLE: plain, natural, modern English a B1 learner can follow; short sentences; keep the quiet, restrained tone of the original (things are shown through objects and gestures, not explained). No slang that a learner cannot look up, no archaic words, no contractions-heavy dialect; ordinary contractions are fine. Do not add or drop information. Keep every English vocabulary word that appears in the Japanese text (words in Latin letters such as "repair") exactly as it is. Keep ellipses and the rhythm of pauses.
FIXED NAMES AND TERMS: ホサク = Hosaku (an old man; the island's card keeper 札守). トワキ = Towaki. コハク = Kohaku (Towaki's partner monster). 白紙団 = the Blank Paper Order. 言葉の王 = the King of Words. 王城の塔 = the royal tower. ことだま = kotodama (a word stone; write "kotodama"). 相棒 = partner. 紙の渦 = the paper vortex. 札 = card. 色を抜かれなかった子 = one whose colour was never drained. The hero cannot speak and is addressed as "you" (きみ / おまえ). Numbers of words such as 990 and 989番 = "No. 989".
REFERENCE (already published English for one scene; match its wording where the same lines appear): "The forest entrance. An old man was making tea, alone. Two bowls. Only one person sitting." / "I am Hosaku, the card keeper of this island. I wrote words on cards. My job was to protect them." / "On this island, words have power. Say 'repair' and a thing is repaired. Say 'deliver' and the goods arrive. But only for those who say it right." / "One month ago, in the morning, people in white spread paper all across the sky. The Blank Paper Order. They took 990 words from this island and sucked them all into paper." / "A thing that loses its word stops. Carts, ships, clocks. People too. What they try to say will not come out." / "You tried to answer. No voice came out. It has been that way since that morning a month ago." / "...You cannot speak? You are the kid who stood in the middle of the square that morning. Right under the paper vortex. You lost more words than anyone." / "Do not worry. Each time you get one right in English, you recover one of your words. Your voice comes last. It comes out when you have decided what you most want to say." / "The wild ones ran off with the sheets in their mouths. Get the word right in a match and the sheet tears. The word returns. Just as your partner did back there." / "The old man held the white sheet up to the evening sun." / "The 990 words are numbered. From No. 1 on, they get harder. When I was young, I could say up to No. 989. I was the best on the island." / "This is the next one. No. 990. The last one. ...I know what it means. I know how to spell it. My mouth just will not say it." / "The old man looked at the cold tea bowl in front of the absent one's seat." / "At the top of the royal tower, whoever can say all 990 is called the King of Words. No one has made it yet. Take this sheet with you. I cannot open it." / "...Will you do it?"
CAST (speaker keys): ${Object.entries(S.cast).map(([k, v]) => `${k} = ${v.name || 'narration'} (${v.role})`).join('; ')}`;
async function ask(prompt) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${K}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'gpt-5.5', messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' } }) });
    const j = await r.json(); if (!j.choices) throw new Error(JSON.stringify(j).slice(0, 300)); return JSON.parse(j.choices[0].message.content);
}
if (!Object.keys(EN.cast).length) {
    const j = await ask(`${GUIDE}\nGive the English name of each cast member (romanised Japanese names; narr stays an empty string). Return JSON {"cast": {"key": "Name"}} for these keys and names: ${JSON.stringify(Object.fromEntries(Object.entries(S.cast).map(([k, v]) => [k, v.name])))}`);
    EN.cast = j.cast; fs.writeFileSync(OUT, JSON.stringify(EN, null, 1));
}
const todo = Object.keys(S.scenes).filter(k => !EN.scenes[k]), groups = [];
for (let i = 0; i < todo.length; i += 6) groups.push(todo.slice(i, i + 6));
const q = [...groups];
await Promise.all(Array.from({ length: 4 }, async () => {
    while (q.length) {
        const g = q.shift(), src = Object.fromEntries(g.map(k => [k, S.scenes[k].map(([who, t]) => `${who}: ${t}`)]));
        try {
            const j = await ask(`${GUIDE}\nTranslate these scenes. Each scene is a list of lines "speaker: text". Return JSON {"scenes": {"scene_key": ["English line", ...]}} with the SAME scene keys and EXACTLY the same number of lines in the same order; each English line is only the text (no speaker prefix).\n${JSON.stringify(src)}`);
            for (const k of g) { const a = j.scenes?.[k]; if (Array.isArray(a) && a.length === S.scenes[k].length && a.every(t => typeof t === 'string' && t)) EN.scenes[k] = a; else console.log('BAD', k, a?.length, S.scenes[k].length); }
            fs.writeFileSync(OUT, JSON.stringify(EN, null, 1)); console.log('ok', g.join(' '));
        } catch (e) { console.log('FAILED', g.join(' '), String(e).slice(0, 200)); }
    }
}));
console.log('done', Object.keys(EN.scenes).length, '/', Object.keys(S.scenes).length);
