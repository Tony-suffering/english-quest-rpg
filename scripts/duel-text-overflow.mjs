#!/usr/bin/env node
// 日本語の文字が枠からはみ出していないかを、スマホの幅で洗う(開発室 craft-08.3、2026-12-09)。
// 場面と開き方は画面の検査(scripts/duel-screen-check.mjs、関門の席)の SEED と SCENES をそのまま読む。場面が増えればこちらも増える。
// 画面の検査が見るのは「画面の外に出た物」。こちらが見るのは「枠(背景か線のある箱)の中から文字が出た・切れた所」。
//
//   (dev サーバーを起こしてから) node scripts/duel-text-overflow.mjs [--base http://localhost:3033]
//   → src/data/duel-text-overflow.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3033');
const SIZES = [[360, 640], [390, 844]];
const wait = ms => new Promise(r => setTimeout(r, ms));

// 画面の検査から SEED と SCENES を取り出す
const src = fs.readFileSync(path.join(ROOT, 'scripts/duel-screen-check.mjs'), 'utf8').split(/\r?\n/);
const a = src.findIndex(l => l.startsWith('const SEED')), b = src.findIndex(l => l.startsWith('const SCENES')), e = src.findIndex((l, i) => i > b && l.startsWith('];'));
const { SEED, SCENES } = new Function(`${src[a]}\n${src.slice(b, e + 1).join('\n')}\nreturn { SEED, SCENES };`)();

/** ページの中で走る: 枠から出た・切れた日本語を拾う */
const probe = () => {
    const JA = /[぀-ヿ一-鿿]/, out = [];
    const boxed = el => { const s = getComputedStyle(el); return (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderLeftWidth) > 0 || s.backgroundImage !== 'none'; };
    const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > .05; };
    const label = el => (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    for (const el of document.querySelectorAll('body *')) {
        if (!visible(el)) continue;
        const own = [...el.childNodes].filter(n => n.nodeType === 3 && JA.test(n.textContent || ''));
        // 1) 切れた: 中身が箱より大きく、はみ出しを隠している(中をスクロールする箱は除く)
        const s = getComputedStyle(el);
        if (JA.test(el.textContent || '') && /hidden|clip/.test(s.overflowX + s.overflowY) && !/auto|scroll/.test(s.overflowX + s.overflowY)) {
            const cutX = el.scrollWidth - el.clientWidth, cutY = el.scrollHeight - el.clientHeight;
            if ((cutX > 2 || cutY > 2) && el.children.length < 6 && (el.textContent || '').length < 200) out.push({ kind: s.textOverflow === 'ellipsis' ? '…で切れる' : '切れる', px: Math.max(cutX, cutY), text: label(el) });
        }
        // 2) はみ出た: 文字の範囲が、いちばん近い枠の外に出る
        if (!own.length) continue;
        let box = el; while (box && box !== document.body && !boxed(box)) box = box.parentElement;
        if (!box || box === document.body) continue;
        const br = box.getBoundingClientRect();
        for (const n of own) {
            const rg = document.createRange(); rg.selectNodeContents(n);
            for (const r of rg.getClientRects()) {
                const over = Math.max(br.left - r.left, r.right - br.right, br.top - r.top, r.bottom - br.bottom);
                if (over > 2 && r.width > 0) { out.push({ kind: '枠から出る', px: Math.round(over), text: (n.textContent || '').trim().slice(0, 40) }); break; }
            }
        }
    }
    const seen = new Set(); return out.filter(x => { const k = x.kind + x.text; if (seen.has(k)) return false; seen.add(k); return true; });
};

const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.evaluateOnNewDocument(seed => { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null; }, SEED);
const report = [];
for (const [w, h] of SIZES) for (const [name, open] of SCENES) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    try {
        await page.goto(BASE + '/word-duel/quest', { waitUntil: 'domcontentloaded', timeout: 120000 });
        await wait(6000);
        await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから|はじめる/.test(x.textContent || '')); b?.click(); });
        await wait(2500);
        await page.evaluate(open);
        await wait(2500);
        const found = await page.evaluate(probe);
        report.push({ scene: name, size: `${w}x${h}`, found });
        console.log(name, `${w}x${h}`, found.length ? found.map(f => `[${f.kind} ${f.px}px] ${f.text}`).join(' / ') : 'ok');
    } catch (err) { report.push({ scene: name, size: `${w}x${h}`, error: String(err.message).slice(0, 100) }); console.log(name, w, 'ERR', String(err.message).slice(0, 80)); }
}
await browser.close();
fs.writeFileSync(path.join(ROOT, 'src/data/duel-text-overflow.json'), JSON.stringify({ made: new Date().toISOString().slice(0, 10), base: BASE, report }, null, 1) + '\n');
console.log('見つけた所', report.reduce((n, r) => n + (r.found?.length || 0), 0));
