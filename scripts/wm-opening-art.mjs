// WORD MONSTERS 主題歌の映像の原画。モンスターと主人公の絵を手本に渡して、劇場アニメのキービジュアルの絵を作る(gpt-image-2)。
//   node scripts/wm-opening-art.mjs [--only k01,k07] [--n 1] [--out C:/.../claudedocs/wm-opening/key]
// 鍵は .env.local の OPENAI_API_KEY。出力は <out>/<id>-<a|b>.png (1536x1024)
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const only = arg('--only', '').split(',').filter(Boolean), n = Number(arg('--n', 1));
const OUT = arg('--out', 'C:/Users/thaat/Desktop/iwasaki-naisou-website/claudedocs/wm-opening/key'); fs.mkdirSync(OUT, { recursive: true });
const dex = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const art = id => { const m = dex.mons.find(x => x.id === id); return path.join('public', (m.art || `/monster/${id}.webp`).replace(/^\//, '')); };
const HERO = 'public/duel/opening/hero.webp';

const STYLE = `Theatrical Japanese anime opening key visual, cinema quality. Bold graphic composition, extreme perspective and foreshortening, crisp confident line art, cel shading with painterly light, strong rim light, saturated colour blocking against deep darks, speed lines and flying particles where it fits. Landscape 3:2, the important subject kept inside the central 16:9 band. Absolutely no text, no letters, no numbers, no logos, no watermark, no borders, no panels.`;
const SAME = `Every creature must be the exact same creature as in its reference image: same species, same colours, same face, same markings, same proportions. Do not invent new creatures.`;
const BOY = `The boy is the same boy as in the boy reference image: about 12 years old, messy brown hair, aviator goggles pushed up on his forehead, long red scarf, teal jacket, brown shorts and boots, a satchel.`;

/** id: [手本(モンスターの番号 / 'hero'), 絵の中身] */
const K = {
    k01: [[], `A silent small town railway station at cold blue dawn. An old steam locomotive stands dead and cold at the platform: no smoke, dark windows. Every signboard, clock face and poster in the town is completely blank, as if all writing was erased. Thin mist, long empty platform, one street lamp still on. Muted blue-grey palette with a faint pink horizon. Wide establishing shot, low angle along the rails, lonely and beautiful.`],
    k02: [[], `Looking straight up at a vast dawn sky above town rooftops: thousands of small glowing golden glyph-like fragments and torn paper scraps are being pulled upward out of open books, signboards and windows into a dark swirling hole in the clouds. The fragments are abstract shapes of light, not readable letters. Ominous but gorgeous: deep indigo and violet clouds, gold sparks, strong upward motion blur, dramatic worm's-eye perspective.`],
    k03: [['m001'], `Extreme close-up of the little red fire lion cub from the reference, turning its head back over its shoulder toward the viewer and calling out with its mouth open and bright determined eyes, as if saying "let's go". Warm sunrise light hits one side of its face, the background is the cold blue silent town out of focus. Its small tail flame flares. Emotional, heroic, the moment the story starts.`],
    k04: [['hero', 'm001', 'm004', 'm007'], `${BOY} He sprints straight toward the viewer down a railway track at sunrise, grinning, one hand reaching forward, scarf whipping behind him. Running beside him: the red fire lion cub, the blue axolotl creature leaping through the air, and the green leaf fawn bounding. Very low wide-angle camera almost on the ground, huge sun bursting behind them, long shadows, dust and petals flying. Pure forward energy.`],
    k05: [['m004'], `A dark blue forest path at night. Floating paper lanterns are lighting up one after another in a long line receding into the distance, each lantern glowing warm gold with an abstract shining mark inside (not readable). In the foreground the small blue axolotl creature from the reference looks up in wonder, its eyes reflecting the golden light, one lantern lighting right above its head. Deep navy and teal with warm gold, magical, quiet before the storm.`],
    k06: [['m001'], `The red fire lion cub from the reference leaps straight at the camera in a ferocious heroic attack: mouth wide open, tiny fangs bared, a giant fang-shaped blade of golden-white fire erupting from its jaws, claws forward. Extreme fisheye foreshortening, the front paw huge in the foreground. Background: crimson and black radial speed lines with flying embers. Maximum impact frame.`],
    k07: [['hero', 'm003', 'm006', 'm009'], `${BOY} Heroic low-angle shot: he stands on a cliff edge thrusting his arm forward, pointing at the horizon and shouting, red scarf streaming in a strong wind. Behind and above him tower his three fully evolved partners from the references: the great flame lion, the flowing blue water dragon-serpent, and the majestic flowering stag, all roaring. Enormous bright sky of cyan and gold with racing clouds, light rays, flying leaves, water spray and embers. The single most triumphant image of the film.`],
    k08: [[], `A breathtaking panoramic vista of a whole fantasy world seen from a high cliff, five distinct regions receding into the distance in layers: a sunlit green forest with a small town and railway at its foot, a bright harbour city by a turquoise sea, golden desert canyons with ancient ruins, a snowy mountain range under an aurora, and far away a floating castle among storm clouds lit by lightning. A single railway line winds through all of them. Golden hour, immense depth, tiny birds, epic adventure scale.`],
    k09: [['hero', 'm001'], `${BOY} Surreal epic image: the boy and the red fire lion cub stand tiny on the page of a gigantic open book as large as a landscape. The enormous page ahead of them is lifting and turning in the wind like a great wave of paper, and behind the turning page a brilliant new landscape of mountains and sky is being revealed. The page surface carries faint abstract glowing lines, not readable letters. Warm gold and cream paper, deep blue sky, strong wind, awe.`],
    k10: [['m147', 'm149', 'm150'], `Three colossal legendary creatures from the references loom out of darkness above the viewer, seen from far below: the vast blue whale-like sea legend carrying a coral city, the crystalline ice stag with glowing antlers, and the dark serpent-dragon coiled around them, eyes glowing. Lightning and aurora light them from behind, storm clouds, a tiny boy silhouette with a red scarf stands at the bottom edge facing them. Black, deep purple, electric blue and white. Terrifying and magnificent.`],
    k11: [['m148', 'm151'], `A cosmic night sky full of stars. The spectral bell guardian creature from the first reference hangs in the air wrapped in blue spirit flames, and the soft glowing white star-spirit creature from the second reference floats in the very centre radiating gentle light, surrounded by rings of tiny golden glyph-like sparks orbiting it like a galaxy (abstract shapes, not readable letters). Deep indigo, violet and gold. Mysterious, sacred, the heart of the mystery.`],
    k12: [['hero', 'm001', 'm004', 'm007'], `${BOY} The steam locomotive is alive again: it charges out of the town station toward the viewer's left in a huge burst of white steam and golden sparks, windows glowing, wheels blurred. The boy leans out from the back platform of the last car waving his arm high and laughing, scarf flying, with the red fire lion cub, the blue axolotl creature and the green leaf fawn beside him. The whole town behind is lit warm, flags flying, the sky a brilliant sunrise of orange, pink and blue. Joyful, triumphant, speed.`],
    k13: [['hero', 'm001', 'm004', 'm007', 'm010'], `${BOY} Final group key art: the boy stands in the centre with his fist raised to the sky and a fearless grin. Around him the red fire lion cub on his shoulder side, the blue axolotl creature floating, the green leaf fawn, and the small thunder raccoon creature with a lightning-striped tail, all facing the viewer in dynamic hero poses. Behind them a giant rising sun and radiating light rays over a sea of clouds, wind in fur and scarf. Bright, saturated, iconic poster composition with clear empty sky in the upper third.`],
    k14: [['m001', 'm004', 'm007'], `Three small partner creatures from the references shown as dramatic black silhouettes with only their eyes glowing (orange for the fire lion cub, cyan for the axolotl creature, green for the leaf fawn), standing side by side on a ridge against a huge pale dawn disc. Minimal graphic composition, strong negative space, a few drifting embers, droplets and leaves in their colours. Mysterious introduction shot.`],
};

const one = async (id, tag) => {
    const [refs, p] = K[id];
    const fd = new FormData();
    const hasBoy = refs.includes('hero'), mons = refs.filter(r => r !== 'hero');
    const prompt = `${STYLE}\n${mons.length ? SAME + '\nReference images in order: ' + refs.map((r, i) => `${i + 1}) ${r === 'hero' ? 'the boy (use only his character design, ignore the rest of that picture)' : 'a creature'}`).join(', ') + '.\n' : ''}${hasBoy && !mons.length ? 'Reference image: the boy (use only his character design).\n' : ''}\nSCENE: ${p}`;
    fd.append('model', 'gpt-image-2'); fd.append('prompt', prompt); fd.append('size', '1536x1024'); fd.append('quality', 'high'); fd.append('n', '1');
    let url = 'https://api.openai.com/v1/images/generations', body, headers = { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` };
    if (refs.length) {
        for (const r of refs) { const buf = r === 'hero' ? await sharp(HERO).png().toBuffer() : await sharp(art(r)).flatten({ background: '#ffffff' }).png().toBuffer(); fd.append('image[]', new Blob([buf], { type: 'image/png' }), `${r}.png`); }
        url = 'https://api.openai.com/v1/images/edits'; body = fd;
    } else { body = JSON.stringify({ model: 'gpt-image-2', prompt, size: '1536x1024', quality: 'high', n: 1 }); headers['content-type'] = 'application/json'; }
    for (let t = 0; t < 2; t++) {
        const r = await fetch(url, { method: 'POST', headers, body });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.data?.[0]?.b64_json) { const file = path.join(OUT, `${id}-${tag}.png`); await sharp(Buffer.from(j.data[0].b64_json, 'base64')).png().toFile(file); console.log('saved', file); return; }
        console.error(id, tag, r.status, JSON.stringify(j).slice(0, 240));
        if (refs.length) { // FormData は1回しか送れないので 作り直しはしない
            return;
        }
    }
};
const ids = Object.keys(K).filter(e => !only.length || only.includes(e));
const jobs = ids.flatMap(e => ['a', 'b', 'c'].slice(0, n).map(t => [e, t]));
for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map(([e, t]) => one(e, t)));
