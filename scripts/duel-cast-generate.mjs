// トワキと白紙団の団員3人を、ほかの人物(コルリ・モズ・ジムリーダー)と同じ頭身で描き直す。
// 2026-12-23 本人「団員とライバルのとうしんを他にあわせようか 作って入れ替えて」。前の絵は残す(/study-monster/rival.webp、/quest/dan.webp)
//   node scripts/duel-cast-generate.mjs [--only kai,dan,danw,danb] [--redo kai]     1枚およそ 35〜40円
// 出力 public/quest/<f>.webp。元の絵は scripts/monster-dex/raw(リポに入れない)
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const ONLY = arg('--only').split(',').filter(Boolean), REDO = arg('--redo').split(',').filter(Boolean), RAW = 'scripts/monster-dex/raw';
fs.mkdirSync(RAW, { recursive: true });
const HEAD = 'Full-body character art for a premium mobile monster-collecting RPG. The LAST TWO attached images are existing characters of the same game: match their exact art style, clean line quality, rich shading and above all their TALL body proportions - the head is small, the whole figure is about seven heads tall, long legs, natural anatomy. Absolutely not chibi, not super-deformed, no oversized head. Standing pose, the entire body from hair to shoes inside the frame with a clear margin. No text, no letters, no logo, no frame, no ground shadow. The background is one perfectly flat solid pure green (#00FF00) with no gradient and no shadow, like a chroma key screen; the character contains no green at all.';
const COAT = 'The uniform of the White Paper Order: crisp white hooded coat and white trousers with black belts and straps, a simple black outlined diamond-shaped square emblem on the chest, dark gloves, white boots with black soles';
const A = {
    kai: { f: 'kai', ref: ['study-monster/rival', 'duel/koe/c04', 'quest/g700'], p: 'Redraw the boy in the FIRST attached image as a tall, real-proportioned teenager of about 16. Keep his identity exactly: spiky silver-grey hair, sharp grey eyes, confident half smile, navy blue hooded long coat with gold piping and a gold emblem on the sleeve, white undershirt, black fingerless gloves, belt with a silver buckle and chain, black trousers, navy and black boots with gold buckles. Dynamic confident stance: one hand gripping the edge of his coat, the other fist held up toward the viewer in a friendly challenge, coat tails moving in the wind' },
    dan: { f: 'dan2', ref: ['quest/dan', 'duel/koe/c04', 'quest/g800'], p: `Redraw the young man in the FIRST attached image as a tall, real-proportioned man of about 20. Keep his identity: white hood up, messy black hair, violet eyes, white mask over the mouth, a fan of dark cards in one raised hand. ${COAT}. Cocky, slightly nervous rookie attitude, weight on one leg` },
    danw: { f: 'danw', ref: ['quest/dan', 'quest/boss', 'quest/g700'], p: `A completely new character who belongs to the same order as the person in the FIRST attached image: a tall calm woman of about 25. ${COAT}, but longer and more elegant, hood down, straight black hair cut sharply at the jaw, pale violet eyes with a gentle, sorrowful look, no mask. She holds one blank sheet of white paper folded half closed between both hands as if it were something precious. Quiet, kind and frightening at the same time` },
    danb: { f: 'danb', ref: ['quest/dan', 'duel/koe/c01', 'quest/g500'], p: `A completely new character who belongs to the same order as the person in the FIRST attached image: a thin boy of about 13, about six heads tall. ${COAT}, clearly one size too large for him with sleeves covering half of his hands, hood slipping off soft light-brown hair, big anxious amber eyes, hugging a thick bundle of blank white papers tightly against his chest, shoulders hunched against the cold` },
};
async function cut(buf) {
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], o = g - Math.max(r, b);
        data[i + 3] = o > 150 ? 0 : o < 40 ? 255 : Math.round(((150 - o) / 110) * 255);
        if (o > 0) data[i + 1] = Math.max(r, b);
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
let sum = 0;
await Promise.all(Object.keys(A).filter(k => !ONLY.length || ONLY.includes(k)).map(async id => {
    const a = A[id], file = `public/quest/${a.f}.webp`, raw = path.join(RAW, `cast-${id}.png`);
    if (fs.existsSync(file) && !REDO.includes(id)) return;
    if (!fs.existsSync(raw) || REDO.includes(id)) {
        const fd = new FormData();
        fd.append('model', 'gpt-image-2'); fd.append('quality', 'high'); fd.append('size', '1024x1536'); fd.append('output_format', 'png'); fd.append('prompt', `${HEAD}\n\nThe character: ${a.p}.`);
        for (const f of a.ref) fd.append('image[]', new Blob([await sharp(`public/${f}.webp`).flatten({ background: '#ffffff' }).png().toBuffer()], { type: 'image/png' }), path.basename(f) + '.png');
        const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json();
        if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', id, r.status, JSON.stringify(j).slice(0, 300)); return; }
        fs.writeFileSync(raw, Buffer.from(j.data[0].b64_json, 'base64'));
        const u = j.usage || {}, d = u.input_tokens_details || {}, usd = ((d.text_tokens || 0) * 5 + (d.image_tokens || 0) * 8 + (u.output_tokens || 0) * 30) / 1e6;
        sum += usd; console.log('drew', id, `$${usd.toFixed(3)}`);
    }
    await sharp(await cut(fs.readFileSync(raw))).trim({ threshold: 8 }).resize({ width: 900, height: 1024, fit: 'inside', withoutEnlargement: true }).webp({ quality: 90, alphaQuality: 100 }).toFile(file);
}));
console.log(`合計 $${sum.toFixed(3)}`);
