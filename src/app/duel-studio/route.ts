import { NextResponse } from 'next/server';

/**
 * WORD DUEL の開発体制の管理画面(/word-duel/admin)で、総合ディレクター(本人)が書きかえたものを置く所。
 * 置くもの: 課題の状態と優先度、席への指示、部門へのメモ、足した課題。鍵と文の組だけ(名前・メール・IP は持たない)。
 * 保存先は /duel-log と同じ D1(表 duel_studio)。表が無ければ最初の1回で作る。/api の下に置かない(/english の下では横取りされる)。
 * 合言葉は付けていない(/duel-log と同じ扱い。本人 2026-12-07「合言葉とかいらない」)。場所を知っている人は書ける、という前提。
 * AI(Claude)はここを GET で読んで、本人の指示を受け取る。
 */
export const dynamic = 'force-dynamic';

const CLOUDFLARE_ACCOUNT_ID = '7efac1047fba804c1b7ea5a10868dbfc';
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const DATABASE_ID = 'f4801cde-0f1d-4bc9-beec-5d8709813798';
const KEY = /^[a-z]:[a-z0-9:._-]{1,60}$/;

async function d1<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    if (!CLOUDFLARE_API_TOKEN) throw new Error('no token');
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`, {
        method: 'POST', headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }), cache: 'no-store',
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.errors?.[0]?.message || 'D1 error');
    return data.result[0].results as T[];
}
const CREATE = 'CREATE TABLE IF NOT EXISTS duel_studio (k TEXT PRIMARY KEY, v TEXT NOT NULL, ts INTEGER NOT NULL)';
const UPSERT = 'INSERT INTO duel_studio (k, v, ts) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, ts = excluded.ts';

export async function GET() {
    try {
        const rows = await d1<{ k: string; v: string; ts: number }>('SELECT k, v, ts FROM duel_studio');
        return NextResponse.json({ ok: true, rows });
    } catch (e) {
        if (/no such table/i.test(String(e))) return NextResponse.json({ ok: true, rows: [] });
        return NextResponse.json({ ok: false, error: String(e).slice(0, 120) });
    }
}

export async function POST(req: Request) {
    let b: Record<string, unknown> = {};
    try { b = (await req.json()) as Record<string, unknown>; } catch { /* 形がちがえば捨てる */ }
    const k = String(b.k ?? ''), v = String(b.v ?? '').slice(0, 4000);
    if (!KEY.test(k)) return NextResponse.json({ ok: false }, { status: 400 });
    if (!CLOUDFLARE_API_TOKEN) return NextResponse.json({ ok: false, stored: false });
    try {
        const run = () => (v ? d1(UPSERT, [k, v, Date.now()]) : d1('DELETE FROM duel_studio WHERE k = ?', [k]));
        try { await run(); } catch { await d1(CREATE); await run(); }
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ ok: false, stored: false });
    }
}
