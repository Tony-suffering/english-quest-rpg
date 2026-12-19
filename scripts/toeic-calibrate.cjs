// node scripts/toeic-calibrate.cjs [--write]
// 集めた本物の答え (D1 の表 toeic_snap、/toeic-data が書く) で、模試の問題の難しさ b を測り直す。
//   1. 1人ずつの実力 θ は、その端末が送ってきた いまの θ を使う (全部の材料から出した値)
//   2. 問題ごとに、答えた人の θ と 当たり外れから、いちばん起こりやすい b を探す (a と c は今のまま)
//      見積もり (いまの b) を中心に ±0.5 の重しをかける。答えた人が少ないうちは、見積もりから大きく動かない
//   3. 答えた人が MIN_N 人以上の問題だけ書く (--write のとき src/data/english/toeic-irt-measured.ts へ)
// あわせて、本物の点を入れた人の 予想とのずれと、つまずき帳で とにおラボにまだ無い語を出す。
// 作者の端末 (own=1) の答えも使う (作者も1人の受験者)。書いたら node scripts/eater-items.cjs を回す。
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, '..', p);
const env = fs.readFileSync(R('.env.local'), 'utf8');
const TOKEN = (env.match(/^CLOUDFLARE_API_TOKEN=["']?([^"'\r\n]+)/m) || [])[1];
if (!TOKEN) { console.error('CLOUDFLARE_API_TOKEN が .env.local に無い'); process.exit(1); }
const URL = 'https://api.cloudflare.com/client/v4/accounts/7efac1047fba804c1b7ea5a10868dbfc/d1/database/f4801cde-0f1d-4bc9-beec-5d8709813798/query';
const MIN_N = 30, PRIOR_SD = 0.5, WRITE = process.argv.includes('--write');

async function d1(sql, params = []) {
    const r = await fetch(URL, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }) });
    const j = await r.json(); if (!j.success) throw new Error(JSON.stringify(j.errors)); return j.result[0].results;
}
const irtSrc = fs.readFileSync(R('src/data/english/toeic-irt.ts'), 'utf8');
const FORMS = JSON.parse(irtSrc.match(/IRT_FORMS[^=]*=\s*(\{[\s\S]*?\});/)[1]);
const p3 = (a, b, c, th) => c + (1 - c) / (1 + Math.exp(-1.7 * a * (th - b)));

(async () => {
    let rows;
    try { rows = await d1('SELECT v, own, theta, est, data, real FROM toeic_snap'); }
    catch (e) { if (/no such table/.test(String(e))) { console.log('まだ1人も送ってきていない (表が無い)'); return; } throw e; }
    console.log(`端末 ${rows.length} (うち作者 ${rows.filter(r => r.own).length})`);

    // 問題ごとに [θ, 当たり(1)/外れ(0)] を集める。通しで解いた答えを優先、無ければ言葉喰いの1問ずつ
    const resp = new Map();   // "toeic-test-12|101" → [[θ, ok], ...]
    const put = (k, th, ok) => { if (!resp.has(k)) resp.set(k, []); resp.get(k).push([th, ok]); };
    for (const r of rows) {
        if (r.theta === null) continue;
        const d = JSON.parse(r.data || '{}'), done = new Set();
        for (const f of d.forms || []) for (const s of String(f.a || '').split(',')) {
            const m = /^(\d{3})([+-])$/.exec(s); if (!m) continue;
            put(`${f.form}|${m[1]}`, r.theta, m[2] === '+' ? 1 : 0); done.add(`${f.form.replace('toeic-test-', '')}-${m[1]}`);
        }
        for (const [k, [ok, miss]] of Object.entries(d.items || {})) {
            if (done.has(k)) continue;
            const [n, no] = k.split('-');
            // 同じ人が同じ問題を何度も解いた分は、最初の1回ぶんとして数える (外したことがあれば外れ)
            if (ok || miss) put(`toeic-test-${n}|${no}`, r.theta, miss ? 0 : 1);
        }
    }

    const out = {}; let moved = 0, considered = 0;
    const rep = [];
    for (const [k, list] of resp) {
        const [form, no] = k.split('|'), P = FORMS[form]?.[Number(no) - 101]; if (!P) continue;
        considered++;
        if (list.length < MIN_N) continue;
        const [a, b0, c] = P;
        let best = b0, bestLL = -Infinity;
        for (let b = -3; b <= 3.0001; b += 0.01) {
            let ll = -((b - b0) ** 2) / (2 * PRIOR_SD ** 2);
            for (const [th, ok] of list) { const p = p3(a, b, c, th); ll += ok ? Math.log(p) : Math.log(1 - p); }
            if (ll > bestLL) { bestLL = ll; best = b; }
        }
        best = Math.round(best * 1000) / 1000;
        (out[form] ||= {})[no] = best; moved++;
        rep.push({ k, n: list.length, right: Math.round(100 * list.filter(x => x[1]).length / list.length), b0, b: best });
    }
    console.log(`問題 ${considered} のうち、${MIN_N}人以上が答えた問題 ${moved}`);
    rep.sort((x, y) => Math.abs(y.b - y.b0) - Math.abs(x.b - x.b0)).slice(0, 15).forEach(x => console.log(`  ${x.k}  ${x.n}人 正答${x.right}%  b ${x.b0} → ${x.b}`));

    // 本物の点とのずれ
    const errs = [];
    for (const r of rows) {
        const list = JSON.parse(r.real || '[]').filter(x => x.est != null).sort((a, b) => b.month.localeCompare(a.month));
        if (list[0]) errs.push(list[0].est - list[0].total);
    }
    if (errs.length) {
        const mae = errs.reduce((s, e) => s + Math.abs(e), 0) / errs.length, bias = errs.reduce((s, e) => s + e, 0) / errs.length;
        console.log(`本物の点 ${errs.length}人: 平均のずれ ${mae.toFixed(0)}点、かたより ${bias > 0 ? '+' : ''}${bias.toFixed(0)}点`);
    } else console.log('本物の点を入れた人: 0');

    // つまずき帳: とにおラボにまだ無い語を、打った端末の数で並べる (多い語から声と英文をつけて足す)
    const gaps = new Map();
    for (const r of rows) for (const [w, id] of Object.entries(JSON.parse(r.data || '{}').stuck || {})) if (!id) gaps.set(w, (gaps.get(w) || 0) + 1);
    const top = [...gaps].sort((a, b) => b[1] - a[1]).slice(0, 30);
    console.log(`つまずき帳の まだ無い語 ${gaps.size}${top.length ? ': ' + top.map(([w, n]) => `${w}(${n})`).join(' ') : ''}`);

    if (!WRITE) { console.log('(書きこむときは --write)'); return; }
    const ts = `// 自動生成 (scripts/toeic-calibrate.cjs)。手で直さない。
// 集めた本物の答えで測り直した 問題の難しさ b。回 → 問題番号 → b。ここに無い問題は toeic-irt.ts の見積もりのまま
export const IRT_MEASURED: Record<string, Record<string, number>> = ${JSON.stringify(out)};
export const IRT_MEASURED_AT = '${new Date().toISOString().slice(0, 10)}';
`;
    fs.writeFileSync(R('src/data/english/toeic-irt-measured.ts'), ts);
    console.log('書いた: src/data/english/toeic-irt-measured.ts。続けて node scripts/eater-items.cjs');
})().catch(e => { console.error(e); process.exit(1); });
