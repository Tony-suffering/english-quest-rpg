// 王城の先「声の国」の主役級12体と人4人。前の伝説(ナダクオン・ヒョウルガ・フダノヅチ)と同じ描き方に戻した版。
// 2026-12-22 本人「最悪 質が落ちている 前の伝説とかはかっこよかった」: 1版め(duel-koe-mons-generate.mjs)は
//   gpt-image-2.6-sunburst + 「細かく描くな・色は3つまで」で平らな絵になった。こちらは gpt-image-2 の high、前の伝説の絵を手本に渡す。
//   node scripts/duel-koe-legends-generate.mjs --only s01,s11 [--redo s01]
// 出力 public/duel/koe/<id>.webp。gpt-image-2 は背景を透明にできないので、緑の地で描いて抜く(元の絵は scripts/monster-dex/raw、リポに入れない)
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const ONLY = arg('--only').split(',').filter(Boolean), REDO = arg('--redo').split(',').filter(Boolean), OUT = 'public/duel/koe', RAW = 'scripts/monster-dex/raw';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });

const BG = 'The background is one perfectly flat solid pure green (#00FF00) color with no gradient, no texture and no shadow, like a chroma key screen. The subject itself contains no green color at all, and its glow stays close to the body.';
const MON = 'Original legendary creature for a modern premium mobile monster-collecting RPG. The attached images are three existing legendary creatures of the same game: match their level of finish exactly - the painterly rich cel shading with soft gradients, luminous materials, intricate surface detail, depth and majesty - but design a completely different creature. Imposing and awe-inspiring, highly detailed, the ENTIRE body from the top of the head to the feet, claws and tail tip is inside the frame with a clear margin on all four sides, three-quarter view facing right. It must be a completely original design that does not resemble any character from any existing game, anime or franchise. No text, no letters, no frame, no ground, no shadow on the floor.';
const MAN = 'Full-body character art for a premium mobile monster-collecting RPG, standing pose facing slightly right, the entire body from hair to shoes inside the frame with a clear margin. The attached image is an existing character of the same game: match its exact art style, line quality, shading richness and body proportions, but draw a completely different person. Beautiful, memorable, elegant costume design with rich fabric and material detail. Completely original character that does not resemble any character from any existing game, anime or franchise. No text, no logo, no frame, no ground shadow.';
const A = {
    s01: 'a colossal night wolf that swallowed every voice in the land. Its fur is living midnight with a whole starry sky drifting inside it, and through its throat opens a perfectly round eclipse, a black hole ringed by a blazing white corona. Long tail and mane dissolving into dark nebula smoke. Silent, mouth closed, piercing pale eyes',
    s02: 'an ancient scarred white dragon with no wings, lean and noble, whose body has become a living swordsmith\'s shrine: hundreds of broken blades grow from its back and tail like feathers, and it carries the greatest broken sword in its jaws, the missing half burning as a blade of pale red spirit light. One eye scarred shut',
    s03: 'a titanic thunder tiger that was sealed for a thousand years: pieces of a shattered stone temple gate and heavy iron chains still hang from its shoulders, storm clouds pour from its mane, and white-gold lightning runs under its dark fur like molten veins, one chain bursting apart in sparks',
    s04: 'the shadow of a sun-lion that came loose from its owner: a majestic horned lion made of pitch-black sunset shadow, with a vast mane of black flame whose inner edges burn like the last ember-orange light of evening, molten orange cracks across the body, burning eyes, long shadow tails trailing behind',
    s05: 'a sacred blind white fox with gigantic ears spread like the sails of a ship; the inside of each ear is a glowing crimson shrine landscape with tiny lanterns and red gates, hundreds of small silver bells hang on red cords through its long flowing tails, eyes gently closed, serene and holy',
    s06: 'a mountain-sized stone ape guardian, an old mountain that stood up: cliffs, waterfalls of pale blue light and a ruined watchtower on its broad back, one arm enormous like a fortress wall, and in its other open hand it shelters one small radiant blue flower, sad gentle glowing eyes',
    s07: 'a tall majestic owl phantom, thief of voices, whose face is a great dark brass gramophone horn blooming like a flower with one amber eye burning deep inside; its wings are a long midnight coat lined with spinning black records and glowing sound grooves, small stolen voices flicker as amber lights among its feathers',
    s08: 'a giant sky manta ray faster than sound, sleek as a blade, its wide wings showing a deep indigo evening sky with clouds streaming across them, luminous cyan lines along the edges, layered crystal-white shock-wave rings breaking around its nose, a very long ribbon tail trailing vapor',
    s09: 'a towering mantis swordmaster clad in ancient black lacquered armor with ember-red cords, its two scythe arms are great blades of glowing molten steel fresh from the forge, heat haze and sparks around them, torn wings like a burning crimson war banner, calm and deadly drawn-sword stance',
    s10: 'an emperor penguin warlord of the glacier, proud and stocky, with a majestic cape of frozen aurora and snow-crystal feathers, a crown-like crest of ice, a scar over the beak, resting on its shoulder a gigantic glaive carved from an entire clear blue iceberg with ancient bubbles frozen inside, fierce noble eyes',
    s11: 'a gigantic haunted suit of ancient ruined armor overgrown with coral-pink roses and rust, cracked breastplate opening like a cathedral window with warm candle light inside, and within that light sits one tiny shy glowing white spirit child holding its knees, looking out; huge protective gauntlets, a broken blue-steel crown on the helmet',
    s12: 'the king of all voices, an overwhelming sacred beast, part lion and part dragon, body of black obsidian with golden veins, whose immense mane is made of concentric rings of radiant golden sound rippling outward like a sun halo filled with fine wave patterns, crystal horns like tuning forks, long majestic tail, jaws open in a world-shaking roar',
    c01: 'MAN|a girl of about 16 who delivers voices: she carries dozens of small glass bottles, each with a softly glowing captured voice inside, on a big wooden backpack frame and belts, wind-blown teal-blue short hair, an aviator scarf, long navy courier coat with brass buttons over a cream sweater, full-length brown travel trousers tucked into sturdy boots, one bottle held to her ear, bright mischievous smile',
    c02: 'MAN|the silent queen of a country that has no writing: a woman of about 30 with very long dark indigo hair flowing like a night river, a deep midnight-blue and pearl gown whose hem fades into star-like points of light, a thin silver veil over her mouth, a small silver bell held in her fingertips, dignified, lonely, beautiful',
    c03: 'MAN|a lighthouse radio keeper, a rugged handsome man of about 45 with a grey-streaked beard, large antique brass headphones around his neck, a heavy storm coat with many dials, wires and vacuum tubes glowing warm orange, a lantern-microphone staff in his hand, tired kind smile',
    c04: 'MAN|a cool rival hunter of about 18, tall and slender, ash-black hair covering one eye, a long asymmetrical black coat with crimson lining, a tuning-fork shaped twin blade on his back, one silver earpiece glowing red, sharp confident sideways glance, one hand adjusting his glove',
};

/** 金や火の光は 緑の地と混ざって黄緑になる。その子だけ 黄緑を金に戻す */
const GOLD = new Set(['s03', 's04', 's09', 's12']);
async function cutGreen(buf, gold) {
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], over = g - Math.max(r, b);   // 緑がどれだけ勝っているか
        const a = over > 150 ? 0 : over < 40 ? 255 : Math.round(((150 - over) / 110) * 255);
        data[i + 3] = a;
        if (over > 0) data[i + 1] = Math.max(r, b);   // ふちに残る緑を落とす
        if (gold && data[i + 1] > r * .84 && b < r * .72) data[i + 1] = Math.round(r * .84);
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
let sum = 0;
const one = async id => {
    const file = path.join(OUT, `${id}.webp`), raw = path.join(RAW, `koe-${id}.png`), man = A[id].startsWith('MAN|');
    if (fs.existsSync(file) && !REDO.includes(id)) return;
    if (!fs.existsSync(raw) || REDO.includes(id)) {
        const fd = new FormData();
        fd.append('model', 'gpt-image-2'); fd.append('quality', 'high'); fd.append('size', man ? '1024x1536' : '1024x1024'); fd.append('output_format', 'png');
        fd.append('prompt', man ? `${MAN}\n\nThe character: ${A[id].slice(4)}.\n\n${BG}` : `${MON}\n\nThe creature: ${A[id]}.\n\n${BG}`);
        for (const f of man ? ['public/quest/boss.webp'] : ['m147', 'm149', 'm150'].map(x => `public/monster/${x}.webp`)) fd.append('image[]', new Blob([await sharp(f).flatten({ background: '#ffffff' }).png().toBuffer()], { type: 'image/png' }), path.basename(f, '.webp') + '.png');
        const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd });
        const j = await r.json();
        if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', id, r.status, JSON.stringify(j).slice(0, 300)); return; }
        fs.writeFileSync(raw, Buffer.from(j.data[0].b64_json, 'base64'));
        const u = j.usage || {}, d = u.input_tokens_details || {}, usd = ((d.text_tokens || 0) * 5 + (d.image_tokens || 0) * 8 + (u.output_tokens || 0) * 30) / 1e6;
        sum += usd; console.log('drew', id, `$${usd.toFixed(3)}`, u.output_tokens);
    }
    await sharp(await cutGreen(fs.readFileSync(raw), GOLD.has(id))).trim({ threshold: 8 }).resize({ width: man ? 900 : 1024, height: 1024, fit: 'inside', withoutEnlargement: true }).webp({ quality: 90, alphaQuality: 100 }).toFile(file);
};
const ids = Object.keys(A).filter(k => !ONLY.length || ONLY.includes(k));
for (let i = 0; i < ids.length; i += 7) await Promise.all(ids.slice(i, i + 7).map(one));
console.log(`合計 $${sum.toFixed(3)}`);
