import { NextResponse } from 'next/server';

/**
 * WORD DUEL で、どこまで進んだ人が何人いるかを数える。
 * 受け取るのは段の名前だけ(begin / sort_done / win など)。名前もメールも端末の印も受け取らない。1つの端末が1つの段を送るのは1回だけ(端末側で止めている)。
 * 保存先は /life の日記と同じ D1(表 duel_count。日付 × 段 × 人数)。表が無ければ、最初の1回で作る。
 * /api の下に置かない: /english の下では、ブラウザの中の仕組みが /api/ への通信を横取りする。
 * 見るとき: GET /duel-count?k=<LIFE_ADMIN_TOKEN>
 */
export const dynamic = 'force-dynamic';

const CLOUDFLARE_ACCOUNT_ID = '7efac1047fba804c1b7ea5a10868dbfc';
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const DATABASE_ID = 'f4801cde-0f1d-4bc9-beec-5d8709813798';
const STEP = /^[a-z0-9_-]{1,40}$/;
const day = (back = 0) => new Date(Date.now() + 9 * 3600 * 1000 - back * 86400000).toISOString().slice(0, 10);   // 日本時間

async function d1<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    if (!CLOUDFLARE_API_TOKEN) throw new Error('no token');
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`, {
        method: 'POST', headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }), cache: 'no-store',
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.errors?.[0]?.message || 'D1 error');
    return data.result[0].results as T[];
}
const UPSERT = 'INSERT INTO duel_count (day, step, n) VALUES (?, ?, ?) ON CONFLICT(day, step) DO UPDATE SET n = n + ?';

export async function POST(req: Request) {
    let step = '', add = 1;   // add = 足す数(ふつうは1人ぶんの1。かかった秒の合計を貯める段だけ 1〜900)
    try { const b = (await req.json()) as { step?: string; add?: number }; step = String(b.step || ''); const a = Math.round(Number(b.add)); if (a >= 1 && a <= 900) add = a; } catch { /* 形がちがう */ }
    if (!STEP.test(step)) return NextResponse.json({ ok: false }, { status: 400 });
    if (!CLOUDFLARE_API_TOKEN) return NextResponse.json({ ok: false, stored: false });
    try {
        try { await d1(UPSERT, [day(), step, add, add]); }
        catch {
            await d1('CREATE TABLE IF NOT EXISTS duel_count (day TEXT NOT NULL, step TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, step))');
            await d1(UPSERT, [day(), step, add, add]);
        }
        return NextResponse.json({ ok: true, stored: true });
    } catch {
        return NextResponse.json({ ok: false, stored: false });
    }
}

export async function GET(req: Request) {
    const k = new URL(req.url).searchParams.get('k');
    if (!process.env.LIFE_ADMIN_TOKEN || k !== process.env.LIFE_ADMIN_TOKEN) return NextResponse.json({ ok: false }, { status: 401 });
    try {
        const rows = await d1<{ day: string; step: string; n: number }>('SELECT day, step, n FROM duel_count WHERE day >= ? ORDER BY day DESC, n DESC', [day(30)]);
        const all = await d1<{ step: string; n: number }>('SELECT step, SUM(n) AS n FROM duel_count GROUP BY step ORDER BY n DESC');
        const days: Record<string, Record<string, number>> = {};
        for (const r of rows) (days[r.day] ||= {})[r.step] = r.n;
        return NextResponse.json({ ok: true, all: Object.fromEntries(all.map(r => [r.step, r.n])), days });
    } catch (e) {
        return NextResponse.json({ ok: false, error: String(e).slice(0, 120) });
    }
}
