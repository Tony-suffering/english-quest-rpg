#!/usr/bin/env node
// 151体の図鑑を作る。roster.mjs(下書き) + names.json(別のAIで直した名前) → src/data/monster-dex.json
//   node scripts/monster-dex/build.mjs --check <ポケモン名CSV>     名前を既存作品の名前と照らすだけ(書かない)
//   node scripts/monster-dex/build.mjs --polish                    名前を別のAI(GPT)に直させて names.json に書く(お金が少しかかる)
//   node scripts/monster-dex/build.mjs --write <ポケモン名CSV>     照合が全部通ったら monster-dex.json を書く
// ポケモン名CSV = PokeAPI の data/v2/csv/pokemon_species_names.csv(全1025種の日本語名を照合に使う。リポには入れない)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TYPES, LINES, SINGLES, LEGENDS } from './roster.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const NAMES = path.join(HERE, 'names.json');
const OUT = path.join(ROOT, 'src', 'data', 'monster-dex.json');
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };

/** 図鑑の並び: 系統 → 1段の子 → 伝説・幻。番号は 1 から */
function roster() {
    const out = [];
    let line = 0;
    for (const [type, land, stages, o = {}] of LINES) {
        line++;
        stages.forEach(([name, brief], k) => out.push({
            type, land, line, stage: k + 1, stages: stages.length, name, brief,
            rarity: o.partner ? 'partner' : stages.length === 3 && k === 2 ? 'rare' : k > 0 ? 'uncommon' : 'common',
            art: o.art === 'study' && !(o.redo || []).includes(k + 1) ? `/study-monster/${o.old}-${k + 1}.webp` : null,   // null = /monster/<id>.webp を描く
            old: o.old ? `${o.old}-${k + 1}` : undefined,
        }));
    }
    for (const [type, land, name, brief] of SINGLES) { line++; out.push({ type, land, line, stage: 1, stages: 1, name, brief, rarity: 'uncommon', art: null }); }
    for (const [type, land, name, brief, rarity] of LEGENDS) { line++; out.push({ type, land, line, stage: 1, stages: 1, name, brief, rarity, art: null }); }
    return out.map((m, i) => ({ no: i + 1, id: `m${String(i + 1).padStart(3, '0')}`, ...m }));
}

/** 照合: 完全一致 / 3文字以上の包含 / 1文字ちがい(3文字以上) */
function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
}
function loadPoke(csv) {
    if (!csv || !fs.existsSync(csv)) { console.error('ポケモン名CSVが要る(PokeAPI pokemon_species_names.csv)'); process.exit(1); }
    return fs.readFileSync(csv, 'utf8').split(/\r?\n/).map(l => l.split(',')).filter(c => c[1] === '1').map(c => c[2]);
}
function clash(name, poke) {
    const hits = [];
    for (const p of poke) {
        if (p === name) hits.push(`同名 ${p}`);
        else if (p.length >= 3 && name.includes(p)) hits.push(`含む ${p}`);
        else if (name.length >= 3 && p.includes(name)) hits.push(`含まれる ${p}`);
        else if (name.length >= 3 && p.length >= 3 && Math.abs(p.length - name.length) <= 1 && lev(p, name) <= 1) hits.push(`1字ちがい ${p}`);
    }
    return hits;
}
function withNames(list) {
    if (!fs.existsSync(NAMES)) return list;
    const n = JSON.parse(fs.readFileSync(NAMES, 'utf8'));
    return list.map(m => ({ ...m, draft: m.name, name: n[m.id]?.name || m.name, read: n[m.id]?.why || undefined }));
}
function check(list, poke) {
    let bad = 0;
    const seen = new Map();
    for (const m of list) {
        const h = clash(m.name, poke);
        if (seen.has(m.name)) h.push(`図鑑の中で重複 ${seen.get(m.name)}`);
        seen.set(m.name, m.id);
        if (h.length) { bad++; console.log(`NG ${m.id} ${m.name}: ${h.join(' / ')}`); }
    }
    console.log(`${list.length}体 / 照合NG ${bad}`);
    return bad;
}

const list = withNames(roster());
if (list.length !== 151) { console.error(`151体ではない: ${list.length}`); process.exit(1); }

if (process.argv.includes('--check')) { check(list, loadPoke(arg('--check'))); }
else if (process.argv.includes('--polish')) {
    for (const l of fs.readFileSync(path.join('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local'), 'utf8').split(/\r?\n/)) {
        const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
    }
    const only = arg('--only')?.split(',');
    const prev = fs.existsSync(NAMES) ? JSON.parse(fs.readFileSync(NAMES, 'utf8')) : {};
    const target = list.filter(m => !only || only.includes(m.id));
    const brief = `あなたは日本のモンスター収集RPGのネーミング担当。151体の図鑑の名前を直す。
- 入力は各モンスターの id、タイプ、土地、進化の段、下書きの名前、見た目の注文(英語)。
- 出力はカタカナの名前。2〜6文字。声に出して気持ちよく、子どもでも覚えられ、見た目と性格が浮かぶ造語にする。
- 下書きがただの動物名・物の名前(例: セミ、ウニ、カワセミ)なら必ず造語に変える。良い下書きは残してよい。
- 同じ系統(line が同じ)の名前は響きをそろえ、段が上がるほど強く聞こえるようにする。
- 既存の作品の名前は絶対に使わない: ポケモン全種、デジモン、妖怪ウォッチ、ドラゴンクエスト、ファイナルファンタジー、遊戯王、シャドウバース、モンスターストライク、パズドラ、その他有名作品のキャラ名・モンスター名。迷ったら別の名前にする。
- 実在の商品名・会社名・人名も使わない。図鑑の中で重複させない。
- 調子: 大人がスマホで遊んでも恥ずかしくない、かっこよくて品のある響き。幼児語の語尾(〜ポ、〜ピュ、〜チョコ、〜ポチ、〜ポコ、〜ポン、〜ピヨ、〜プル、〜ニャ)は使わない。1段目は小さく可愛くてよいが、安っぽくしない。最終段と伝説は重く強く。
- 呪文名・技名として有名な語(メラ、ギラ、ヒャド、バギ、イオ、ザキ、ホイミ、ケアル、ファイア、ブリザド、サンダガ など)を含めない。
- 系統ごとに頭の2文字を毎回そろえる必要はない。響きか意味でつながっていればよい。
${arg('--avoid') ? `- 次の名前とその1文字ちがいは使えない(既存作品と衝突した): ${arg('--avoid')}
` : ''}JSON で返す: {"names": {"<id>": {"name": "...", "why": "10字ほどの由来"}}}`;
    const input = target.map(m => ({ id: m.id, line: m.line, type: TYPES[m.type].ja, land: m.land, stage: `${m.stage}/${m.stages}`, rarity: m.rarity, draft: m.draft || m.name, look: m.brief === 'existing' ? `(既存の絵: ${m.old})` : m.brief }));
    const model = arg('--model') || 'gpt-6.2-sol';
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: brief }, { role: 'user', content: JSON.stringify(input) }] }),
    });
    const d = await r.json();
    if (!d.choices) { console.error(JSON.stringify(d).slice(0, 400)); process.exit(1); }
    const got = JSON.parse(d.choices[0].message.content).names || {};
    fs.writeFileSync(NAMES, JSON.stringify({ ...prev, ...got }, null, 1) + '\n');
    console.log(`モデル ${model} / ${Object.keys(got).length}体 / usage ${JSON.stringify(d.usage)}`);
}
else if (process.argv.includes('--write')) {
    if (check(list, loadPoke(arg('--write')))) { console.error('照合NGがあるので書かない'); process.exit(1); }
    const dex = list.map(({ draft: _d, ...m }) => m);
    fs.writeFileSync(OUT, JSON.stringify({ types: TYPES, lands: { 500: 'はじまりの森', 600: '港町', 700: '時計塔', 800: '雪の峠', 900: '王城' }, mons: dex }, null, 1) + '\n');
    console.log(`書いた ${OUT}`);
    // 画面用の軽い版(注文書を抜く)。旅の画面はこちらを読む
    const LITE = OUT.replace(/\.json$/, '-lite.json');
    fs.writeFileSync(LITE, JSON.stringify({ types: Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, { ja: t.ja, color: t.color }])), mons: dex.map(({ brief: _b, read: _r, ...m }) => m) }) + '\n');
    console.log(`書いた ${LITE}`);
}
else console.log('--check <csv> / --polish / --write <csv>');
