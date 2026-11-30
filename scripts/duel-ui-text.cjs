/**
 * カード対戦の「画面に出る日本語」を、ソースから全部抜き出して md にする / 直した文をソースに戻す。
 * 本人(2026-11-30)「こういう言葉が全部よくわからないから、全ての言葉を md で書き出して、ジェミニに直してもらおう」
 *
 *   書き出す: node scripts/duel-ui-text.cjs export <接頭辞> <出力.md> <ファイル...>
 *             例) node scripts/duel-ui-text.cjs export G claudedocs/duel-ui-text.md src/app/english/duel/DuelGame.tsx src/app/english/duel/DuelExtras.tsx
 *             番号と元の文の対応は <出力>.json に残す(戻すときに使う)
 *   戻す:     node scripts/duel-ui-text.cjs apply <対応.json> <直し.md> <ファイル...>
 *             直し.md は「- G0123 直した文」の行。元の文と同じ行は何もしない。${...} が元と合わない直しは、入れずに知らせる
 *
 * 抜き出すのは、文字列('…' "…" `…`)と、タグのあいだに直に書いた文のうち、日本語を含むもの。コメントは見ない。
 */
const fs = require('fs');
const JA = /[぀-ヿ一-鿿]/;

/** ソースを走って、文字列と JSX の文を拾う。{ text, raw, kind, pos } */
function scan(src) {
    const out = [];
    let i = 0; const n = src.length;
    let jsxFrom = -1;
    const push = (a, b, kind) => { const text = src.slice(a, b); if (JA.test(text)) out.push({ text, kind, pos: a }); };
    while (i < n) {
        const c = src[i], d = src[i + 1];
        if (c === '/' && d === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; jsxFrom = -1; continue; }
        if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; jsxFrom = -1; continue; }
        if (c === "'" || c === '"') {
            let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; if (src[j] === '\n') break; j++; }
            if (src[j] === c) { push(i + 1, j, 'str'); i = j + 1; jsxFrom = -1; continue; }
            i++; continue;   // 文の中のアポストロフィなど
        }
        if (c === '`') {
            let j = i + 1, depth = 0;
            while (j < n) { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '$' && src[j + 1] === '{') { depth++; j += 2; continue; } if (src[j] === '}' && depth) { depth--; j++; continue; } if (src[j] === '`' && !depth) break; j++; }
            push(i + 1, j, 'tpl'); i = j + 1; jsxFrom = -1; continue;
        }
        if (c === '>') { jsxFrom = i + 1; i++; continue; }
        if ((c === '<' || c === '{') && jsxFrom >= 0) { const t = src.slice(jsxFrom, i); if (JA.test(t) && !/[;=()]/.test(t)) { const a = jsxFrom + (t.length - t.trimStart().length), b = i - (t.length - t.trimEnd().length); push(a, b, 'jsx'); } jsxFrom = c === '{' ? -1 : -1; i++; continue; }
        if (c === '}' ) { jsxFrom = i + 1; i++; continue; }
        i++;
    }
    return out;
}
/** その位置を含む関数の名前(見出し用) */
function owners(src) {
    const marks = [];
    const re = /\n(?:export )?(?:default )?(?:async )?function (\w+)|\nconst (\w+)(?:: [^=\n]+)? = (?:memo\()?(?:function|\(|\[|\{|`|')|\n    const (\w+) = \([^)]*\) => \{\n/g;
    let m; while ((m = re.exec(src))) marks.push({ pos: m.index, name: m[1] || m[2] || m[3] });
    return pos => { let name = '(先頭)'; for (const k of marks) { if (k.pos > pos) break; if (!/^[a-z]/.test(k.name) || k.name.length > 3) name = k.name; } return name; };
}
const ph = t => (t.match(/\$\{/g) || []).length;

const [, , cmd, ...rest] = process.argv;
if (cmd === 'export') {
    const [prefix, outMd, ...files] = rest;
    const seen = new Map(); const sections = [];
    for (const f of files) {
        const src = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
        const own = owners(src);
        const by = new Map();
        for (const it of scan(src)) {
            if (seen.has(it.text)) continue;
            const id = prefix + String(seen.size + 1).padStart(4, '0');
            seen.set(it.text, id);
            const o = own(it.pos); if (!by.has(o)) by.set(o, []); by.get(o).push({ id, text: it.text });
        }
        sections.push({ f, by });
    }
    const md = ['# 画面の言葉(直してもらう用)', '', '- 番号は変えない。直した行だけ「- 番号 直した文」で返す。直さない行は返さなくていい。', '- `${...}` は、数字や名前が入る場所。消さない・中身を変えない(位置は動かしていい)。', '- `\\n` は改行、`\\\'` はアポストロフィ。そのまま残す。', '- 見出しは、その言葉が書いてある部品の名前(プログラム上の名前)。意味が分からなければ無視していい。', ''];
    for (const { f, by } of sections) { md.push(`## ファイル: ${f}`, ''); for (const [o, list] of by) { md.push(`### ${o}`, ''); for (const x of list) md.push(`- ${x.id} ${x.text.replace(/\n/g, '\\n')}`); md.push(''); } }
    fs.writeFileSync(outMd, md.join('\n'));
    fs.writeFileSync(outMd.replace(/\.md$/, '.json'), JSON.stringify(Object.fromEntries([...seen].map(([t, id]) => [id, t])), null, 1));
    console.log(`書き出した: ${seen.size} 行、${md.join('\n').length} 字 → ${outMd}`);
} else if (cmd === 'apply') {
    const [mapFile, fixMd, ...files] = rest;
    const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
    const fixes = fs.readFileSync(fixMd, 'utf8').replace(/\r\n/g, '\n').split('\n').map(l => l.match(/^[-*] ([A-Z]\d{4}) (.+)$/)).filter(Boolean).map(m => [m[1], m[2]]);
    let changed = 0, same = 0; const bad = [];
    const srcs = files.map(f => { const raw = fs.readFileSync(f, 'utf8'); return { f, crlf: raw.includes('\r\n'), s: raw.replace(/\r\n/g, '\n'), hit: 0 }; });
    for (const [id, nu0] of fixes) {
        const old = map[id];
        // 書き出すとき、文の中の本当の改行を \n と書いた。元の文に本当の改行があるときだけ、それを改行に戻す(元から \n と書いてある文は、そのまま)
        const nu = old !== undefined && old.includes('\n') ? nu0.split('\\n').join('\n') : nu0;
        if (old === undefined) { bad.push(id + ' 番号が無い'); continue; }
        if (old === nu) { same++; continue; }
        const a = (old.match(/\$\{[^}]*\}/g) || []).sort().join('|'), b = (nu.match(/\$\{[^}]*\}/g) || []).sort().join('|');
        if (a !== b) { bad.push(id + ' ${...} が元と合わない'); continue; }
        if (/['"`]/.test(nu.replace(/\\['"`]/g, '')) && !/['"`]/.test(old.replace(/\\['"`]/g, ''))) { bad.push(id + ' 引用符が増えている(入れると壊れる)'); continue; }
        // 文字列(または タグのあいだの文)が、まるごと元の文と同じ所だけ差し替える。長い文の一部や、プログラムの中の同じ字は触らない
        let n = 0;
        for (const x of srcs) {
            const hits = scan(x.s).filter(it => it.text === old).sort((p, q) => q.pos - p.pos);
            for (const it of hits) { x.s = x.s.slice(0, it.pos) + nu + x.s.slice(it.pos + old.length); n++; }
            if (hits.length) x.hit++;
        }
        if (n) changed++; else bad.push(id + ' 元の文がソースに見つからない(もう変わっている)');
    }
    for (const x of srcs) if (x.hit) fs.writeFileSync(x.f, x.crlf ? x.s.replace(/\n/g, '\r\n') : x.s);
    console.log(`直し ${fixes.length} 行: 入れた ${changed}、元と同じ ${same}、入れなかった ${bad.length}`);
    if (bad.length) console.log(bad.join('\n'));
} else {
    console.log('使い方は、このファイルの頭を見る');
}
