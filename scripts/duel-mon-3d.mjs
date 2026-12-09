// モンスターの絵1枚 → Meshy で本物の3Dモデル(GLB)。戦いの山場(大技・言葉の技)で、その子が立体で飛び出す
// (2026-12-09 本人「バトルの核とかどこかで3D演出とかできるよね？せっかくこないだ作ったじゃん？アカウント」)
// モンスターは人型でないので骨入れはしない(Meshy の骨入れは人型だけ)。動きは three.js 側で付ける
// 使い方: node scripts/duel-mon-3d.mjs m001 m004 m007   1体 30クレジット前後。途中経過は claudedocs/duel-3d/mon.json(止まっても続きから)
// 出力: public/duel/3d/mon/<id>.glb
import fs from 'fs'; import sharp from 'sharp';
// 鍵は iwasaki の .env.local(前回の make-3d.cjs と同じ場所)
const key = (fs.readFileSync('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local', 'utf8').match(/^MESHY_API_KEY=["']?([^"'\r\n]+)/m) || [])[1];
const D = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const SF = 'claudedocs/duel-3d/mon.json'; fs.mkdirSync('claudedocs/duel-3d', { recursive: true });
const st = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : {};
const save = () => fs.writeFileSync(SF, JSON.stringify(st, null, 1));
const H = { Authorization: 'Bearer ' + key, 'content-type': 'application/json' };
const api = async (method, p, body) => {
    for (let k = 0; k < 6; k++) {
        try {
            const r = await fetch('https://api.meshy.ai' + p, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
            if (r.status === 429) { await new Promise(x => setTimeout(x, 4000)); continue; }
            const j = await r.json().catch(() => ({}));
            if (!r.ok) throw new Error(`${method} ${p} ${r.status} ${JSON.stringify(j).slice(0, 300)}`);
            return j;
        } catch (e) { if (String(e.message).includes(' 4')) throw e; await new Promise(x => setTimeout(x, 4000)); }
    }
    throw new Error('failed: ' + p);
};
const one = async (id) => {
    const m = D.mons.find(x => x.id === id); if (!m) throw new Error('no ' + id);
    const out = `public/duel/3d/mon/${id}.glb`; if (fs.existsSync(out)) return console.log(id, 'already');
    st[id] = st[id] || {};
    if (!st[id].task) {
        const src = 'public' + (m.art || `/monster/${id}.webp`);
        const png = await sharp(src).flatten({ background: '#ffffff' }).png().toBuffer();
        st[id].task = (await api('POST', '/openapi/v1/image-to-3d', { image_url: 'data:image/png;base64,' + png.toString('base64'), ai_model: 'latest', should_remesh: true, topology: 'triangle', target_polycount: 8000, should_texture: true, texture_resolution: '2k', target_formats: ['glb'] })).result; save();
    }
    for (let k = 0; k < 240; k++) {
        const j = await api('GET', `/openapi/v1/image-to-3d/${st[id].task}`);
        if (j.status === 'SUCCEEDED') {
            const r = await fetch(j.model_urls.glb); fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
            st[id].credits = j.consumed_credits; save();
            return console.log(id, m.name, 'done', fs.statSync(out).size, 'bytes', j.consumed_credits ?? '?', 'credits');
        }
        if (j.status === 'FAILED' || j.status === 'CANCELED') throw new Error(id + ' ' + j.status);
        if (k % 6 === 0) console.log(id, j.status, j.progress ?? '');
        await new Promise(x => setTimeout(x, 5000));
    }
};
await Promise.all(process.argv.slice(2).map(id => one(id).catch(e => console.log(id, 'ERR', String(e.message).slice(0, 300)))));
