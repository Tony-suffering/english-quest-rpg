import { NextResponse } from 'next/server';

/**
 * TOEIC 予想を本物にするための記録 (2026-12-18)。端末側は src/components/toeic/scoreSync.ts。
 * POST: 1端末1行 (表 toeic_snap)。言葉と模試の問題ごとの 当てた数・外した数、いまの予想、入れてくれた本物の点。名前・メール・IP は持たない。
 * GET : みんなの 予想と本物のずれ (/score に出す)。10分ためる。
 * /api の下に置かない (/english の下では fetch が横取りされる)。保存先は /duel-log と同じ D1。
 * 問題の難しさの測り直しは、この表を読んで行う (scripts/toeic-calibrate.cjs)。
 */
export const dynamic = 'force-dynamic';

const CLOUDFLARE_ACCOUNT_ID = '7efac1047fba804c1b7ea5a10868dbfc';
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const DATABASE_ID = 'f4801cde-0f1d-4bc9-beec-5d8709813798';
const VID = /^[a-z0-9]{6,16}$/;
const MAX = 200_000;

async function d1<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    if (!CLOUDFLARE_API_TOKEN) throw new Error('no token');
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`, {
        method: 'POST', headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }), cache: 'no-store',
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.errors?.[0]?.message || 'D1 error');
    return data.result[0].results as T[];
}
const CREATE = 'CREATE TABLE IF NOT EXISTS toeic_snap (v TEXT PRIMARY KEY, first_ts INTEGER NOT NULL, ts INTEGER NOT NULL, own INTEGER NOT NULL DEFAULT 0, est INTEGER, theta REAL, n_words INTEGER, n_items INTEGER, n_forms INTEGER, has_real INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, real TEXT)';
const UPSERT = `INSERT INTO toeic_snap (v, first_ts, ts, own, est, theta, n_words, n_items, n_forms, has_real, data, real) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
 ON CONFLICT(v) DO UPDATE SET ts = excluded.ts, own = excluded.own, est = excluded.est, theta = excluded.theta, n_words = excluded.n_words, n_items = excluded.n_items, n_forms = excluded.n_forms, has_real = excluded.has_real, data = excluded.data, real = excluded.real`;

type Real = { month: string; l?: number; r?: number; total: number; at: number; est?: number };
const num = (x: unknown, lo: number, hi: number) => { const n = Number(x); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };

/** 本物の点の形を確かめて、おかしい物は捨てる */
function cleanReal(x: unknown): Real[] {
    if (!Array.isArray(x)) return [];
    const out: Real[] = [];
    for (const r of x.slice(0, 12)) {
        if (!r || typeof r !== 'object') continue;
        const o = r as Record<string, unknown>;
        const month = String(o.month || ''); if (!/^\d{4}-\d{2}$/.test(month)) continue;
        const total = num(o.total, 10, 990), at = num(o.at, 1.7e12, 4e12); if (total === null || at === null) continue;
        const l = num(o.l, 5, 495), rr = num(o.r, 5, 495), est = num(o.est, 10, 990);
        out.push({ month, total, at, ...(l !== null ? { l } : {}), ...(rr !== null ? { r: rr } : {}), ...(est !== null ? { est } : {}) });
    }
    return out;
}

export async function POST(req: Request) {
    const text = await req.text().catch(() => '');
    if (!text || text.length > MAX) return NextResponse.json({ ok: false }, { status: 400 });
    let b: Record<string, unknown>;
    try { b = JSON.parse(text); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
    const v = String(b.v || '');
    if (!VID.test(v)) return NextResponse.json({ ok: false }, { status: 400 });
    if (!CLOUDFLARE_API_TOKEN) return NextResponse.json({ ok: false, stored: false });
    const est = (b.est || {}) as Record<string, unknown>;
    const words = b.words && typeof b.words === 'object' ? b.words as Record<string, unknown> : {};
    const items = b.items && typeof b.items === 'object' ? b.items as Record<string, unknown> : {};
    const forms = Array.isArray(b.forms) ? b.forms.slice(0, 40) : [];
    const real = cleanReal(b.real);
    // つまずき帳に打った語 (英字だけ・40字まで・300語まで)
    const stuck: Record<string, string> = {};
    if (b.stuck && typeof b.stuck === 'object') for (const [k, id] of Object.entries(b.stuck as Record<string, unknown>).slice(0, 300)) if (/^[a-z][a-z '\-]{0,39}$/.test(k)) stuck[k] = /^tw\d{3,4}$/.test(String(id)) ? String(id) : '';
    const data = JSON.stringify({ est, words, items, forms, stuck });
    const now = Date.now();
    const row = [v, now, now, b.own ? 1 : 0, est.thin ? null : num(est.total, 10, 990), num(est.theta, -6, 6), Object.keys(words).length, Object.keys(items).length, forms.length, real.length ? 1 : 0, data, real.length ? JSON.stringify(real) : null];
    try {
        try { await d1(UPSERT, row); }
        catch { await d1(CREATE); await d1(UPSERT, row); }
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ ok: false, stored: false });
    }
}

/**
 * ずれの数え方: 本物の点を入れた人ごとに、いちばん新しい本物の点と「入れた時の予想」を比べる。
 * 入れた時より 6か月以上前に受けた点は使わない (そのあと力が変わっている)。予想が出ていなかった人も使わない。
 */
export async function GET() {
    try {
        const [cnt] = await d1<{ n: number }>('SELECT COUNT(*) AS n FROM toeic_snap WHERE est IS NOT NULL');
        const rows = await d1<{ real: string }>('SELECT real FROM toeic_snap WHERE has_real = 1');
        const errs: number[] = [];
        for (const r of rows) {
            const list = cleanReal(JSON.parse(r.real || '[]')).filter(x => x.est !== undefined).sort((a, b) => b.month.localeCompare(a.month));
            const x = list[0]; if (!x) continue;
            const [y, m] = x.month.split('-').map(Number), took = Date.UTC(y, m - 1, 15);
            if (x.at - took > 183 * 864e5) continue;
            errs.push((x.est as number) - x.total);
        }
        const n = errs.length;
        const acc = { people: cnt?.n || 0, withReal: n, mae: n ? Math.round(errs.reduce((s, e) => s + Math.abs(e), 0) / n) : null, bias: n ? Math.round(errs.reduce((s, e) => s + e, 0) / n) : null, within50: n ? Math.round(100 * errs.filter(e => Math.abs(e) <= 50).length / n) : null };
        return NextResponse.json({ ok: true, acc }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=600' } });
    } catch (e) {
        if (/no such table/i.test(String(e))) return NextResponse.json({ ok: true, acc: { people: 0, withReal: 0, mae: null, bias: null, within50: null } });
        return NextResponse.json({ ok: false });
    }
}
