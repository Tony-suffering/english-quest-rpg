// 声の国の続きの話(src/app/word-duel/quest/KoeStory.ts)を 確かめる。画面は開かない。
//   node scripts/duel-koe-tale-check.mjs          行の長さ(45字まで)・後ろの絵と人の絵のファイル・山場の選択肢 を見る
//   node scripts/duel-koe-tale-check.mjs --text   話ごとに 全文を出す
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// 改行は \n にそろえて読む(Windows の取り出しは CRLF で、そのままだと 話が 0 個に切れて 何も見ないまま「よし」になっていた)
const read = f => readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const src = read('src/app/word-duel/quest/KoeStory.ts');
const koe = read('src/app/word-duel/quest/Koe.tsx');
const NAME = Object.fromEntries([...koe.match(/const NAME: Record<Who, string> = \{([^}]*)\}/)[1].matchAll(/(\w+): '([^']*)'/g)].map(m => [m[1], m[2]]));
const CONST = Object.fromEntries([...src.matchAll(/\b([A-Z]+) = '(\/[^']+)'/g)].map(m => [m[1], m[2]]));
const MAX = 45, bad = [], show = process.argv.includes('--text');
const body = src.slice(src.indexOf('export const TALE'), src.indexOf('export const TALE_KEY'));
const acts = body.split(/\n {4}\{\n/).slice(1);
let all = 0;
for (const a of acts) {
    const id = a.match(/id: '(\w+)'/)[1], no = a.match(/no: '([^']+)'/)[1], title = a.match(/title: '([^']+)'/)[1];
    const say = a.match(/say: \{ ask: '([^']+)', ok: '([^']+)', ja: '([^']+)', ng: \[(.*)\] \},/);
    const parts = a.split(/\n {8}(?:b|say|mon): /), count = [];
    if (show) console.log(`\n## ${no}「${title}」(${id})`);
    for (const [pi, p] of [parts[0], ...parts.slice(1).filter(x => x.startsWith('['))].entries()) {
        let n = 0;
        if (show && pi === 1 && say) console.log(`  [山場] ${say[1]} → ${say[2]} (${say[3]})  はずれ: ${[...say[4].matchAll(/\[(?:'([^']+)'|"([^"]+)"), '([^']+)'\]/g)].map(m => [0, m[1] || m[2], m[3]]).map(m => `${m[1]} → ${m[2]}`).join(' / ')}`);
        for (const m of p.matchAll(/(?:\{ k: '(\w+)', t: '([^']*)'|cut\('(\w+)', '([^']*)')([^\n]*)/g)) {
            const k = m[1] || m[3], t = m[2] || m[4], rest = m[5]; n++; all++;
            const len = [...t.replace(/[ 　]/g, '')].length;
            if (len > MAX) bad.push(`${id}: ${len}字 ${t}`);
            if (!(k in NAME)) bad.push(`${id}: 話す人 ${k} が Koe.tsx の NAME に無い`);
            const sc = rest.match(/sc: '([^']*)'/)?.[1], art = rest.match(/art: (\w+)/)?.[1];
            if (sc) { const f = sc.startsWith('/') ? sc : `/duel/${sc}.webp`; if (!existsSync(path.join(root, 'public', f))) bad.push(`${id}: 絵が無い ${f}`); }
            if (art && !CONST[art]) bad.push(`${id}: 絵の名前 ${art} が決まっていない`);
            if (show) console.log(`  ${(NAME[k] || '(地の文)').padEnd(4, '　')}｜${t}${m[3] ? ' [声が切れる]' : ''}`);
        }
        count.push(n);
    }
    if (say && [...say[4].matchAll(/\[['"]/g)].length !== 2) bad.push(`${id}: はずれの選択肢は 2つ`);
    console.log(`${show ? '  ' : ''}${no}「${title}」 ${count.join(' + ')} = ${count.reduce((x, y) => x + y, 0)} 行${say ? `  山場: ${say[2]}` : ''}`);
}
for (const [k, f] of Object.entries(CONST)) if (!existsSync(path.join(root, 'public', f))) bad.push(`絵が無い ${k} ${f}`);
console.log(`\n${acts.length} 話 ${all} 行`);
if (!acts.length || !all) bad.push('話が 1つも読めていない(ファイルの形が変わった)');
if (bad.length) { console.error('\n直す所:\n' + bad.join('\n')); process.exit(1); }
console.log('長さ・絵・話す人、ぜんぶ よし');
