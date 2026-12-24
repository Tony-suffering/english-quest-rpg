// 声の国の入口(/word-monsters/koe)を SNS に貼った時の絵。 node scripts/koe-og.mjs   出力 public/duel/koe/og.jpg(1200x630)
// 絵は 今ある public/duel/hino/fleet.webp(灯をともした船団が 沖の嵐へ出ていく)を切るだけ。字は SVG を重ねる。新しい絵は描かない
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const at = p => fileURLToPath(new URL(`../${p}`, import.meta.url));   // どこから動かしても レポの中の同じ場所を見る
const SRC = at('public/duel/hino/fleet.webp'), OUT = at('public/duel/koe/og.jpg'), W = 1200, H = 630;
/** 元の絵(1536x1024)を 幅 1200 にした時の、上から切り捨てる高さ。夕焼けと稲妻と 船団の列が 全部入る所 */
const TOP = 84;
// 字体は この PC(Windows)に入っている明朝。太い游明朝は「Yu Mincho Demibold」という別の名前で入っている(font-weight では選ばれない)。
// 名前が通じないと ゴシックに落ちるので(serif だけでは明朝にならない)、出来た絵は 必ず目で見る
const MINCHO = `'Yu Mincho Demibold', 'Yu Mincho', 'BIZ UDMincho Medium', 'BIZ UDMincho', 'MS Mincho', serif`;
const INK = '#05050E';   // 入口の頁の地の色(themeColor)と同じ
/** 1行めの字の下の線。水平線(上から 245 あたり)より下に置いて、空は そのまま見せる */
const Y = 340, STEP = 130;

// 暗くするのは 字のうしろだけ(丸くぼかす)。全体を暗くすると 夕焼けも嵐も消えて、「静かです」と言う声と 絵の食い違いが見えなくなる
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${INK}" stop-opacity=".68"/><stop offset=".55" stop-color="${INK}" stop-opacity=".42"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></radialGradient>
<filter id="sh" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b1"/><feGaussianBlur in="SourceAlpha" stdDeviation="14" result="b2"/><feFlood flood-color="#02020A" flood-opacity=".85" result="f"/><feComposite in="f" in2="b1" operator="in" result="s1"/><feComposite in="f" in2="b2" operator="in" result="s2"/><feMerge><feMergeNode in="s2"/><feMergeNode in="s2"/><feMergeNode in="s1"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<ellipse cx="350" cy="${Y + 22}" rx="600" ry="300" fill="url(#pool)"/>
<ellipse cx="1040" cy="556" rx="330" ry="150" fill="url(#pool)"/>
<g filter="url(#sh)" font-family="${MINCHO}" fill="#FFFFFF">
<text x="74" y="${Y}" font-size="100" letter-spacing="3">今夜の海は、</text>
<text x="74" y="${Y + STEP}" font-size="100" letter-spacing="3">静かです。</text>
<text x="1128" y="540" font-size="40" letter-spacing="8" text-anchor="end">声の国</text>
<text x="1128" y="583" font-size="23" letter-spacing="6" text-anchor="end" fill="#E6E9FF">WORD MONSTERS</text>
</g>
</svg>`;

fs.mkdirSync(at('public/duel/koe'), { recursive: true });
const info = await sharp(SRC).resize({ width: W }).extract({ left: 0, top: TOP, width: W, height: H })
    .composite([{ input: Buffer.from(svg), left: 0, top: 0 }])
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })   // 白い字のふちが にじまないように、色を間引かない
    .toFile(OUT);
console.log(`${OUT}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
