import { NextResponse } from 'next/server';

/**
 * WORD DUEL の足あと(1人ずつ)と感想。管理画面 /word-duel/admin が読む。
 * 受け取るもの: 端末ごとの番号(端末の中で作った乱数。名前・メール・IP は持たない)、段の名前、どの入口か、端末の種類、最初に来た所、感想の文。
 * 作者の端末(管理画面を開いた端末)と、機械で動かしているブラウザは、送る側で外している。
 * 保存先は /duel-count と同じ D1(表 duel_log)。表が無ければ最初の1回で作る。/api の下に置かない(/english の下では横取りされる)。
 * 本人(2026-12-07)「合言葉とかいらない」: 読むのに合言葉は付けない。
 */
export const dynamic = 'force-dynamic';

const CLOUDFLARE_ACCOUNT_ID = '7efac1047fba804c1b7ea5a10868dbfc';
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const DATABASE_ID = 'f4801cde-0f1d-4bc9-beec-5d8709813798';
const STEP = /^[a-z0-9_-]{1,40}$/;
const VID = /^[a-z0-9]{6,16}$/;
const AREAS = ['quest', 'play', 'town', 'official'];
const NOTED = ['feedback', 'env', 'hand', 'leave', 'react'];   // 文を一緒に残す段。env には国とブラウザの名乗りを足す(機械か人かの見分け用。IP は残さない)
const day = (t = Date.now()) => new Date(t + 9 * 3600 * 1000).toISOString().slice(0, 10);   // 日本時間
const clip = (x: unknown, n: number) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

async function d1<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    if (!CLOUDFLARE_API_TOKEN) throw new Error('no token');
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`, {
        method: 'POST', headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }), cache: 'no-store',
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.errors?.[0]?.message || 'D1 error');
    return data.result[0].results as T[];
}
const CREATE = 'CREATE TABLE IF NOT EXISTS duel_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, day TEXT NOT NULL, v TEXT NOT NULL, area TEXT NOT NULL, step TEXT NOT NULL, dev TEXT, os TEXT, src TEXT, page TEXT, note TEXT)';
const INSERT = 'INSERT INTO duel_log (ts, day, v, area, step, dev, os, src, page, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

export async function POST(req: Request) {
    let b: Record<string, unknown> = {};
    try { b = (await req.json()) as Record<string, unknown>; } catch { /* 形がちがえば捨てる */ }
    const v = clip(b.v, 16), step = clip(b.step, 40), area = clip(b.area, 12);
    if (!VID.test(v) || !STEP.test(step) || !AREAS.includes(area)) return NextResponse.json({ ok: false }, { status: 400 });
    if (!CLOUDFLARE_API_TOKEN) return NextResponse.json({ ok: false, stored: false });
    const now = Date.now();
    const row = [now, day(now), v, area, step, clip(b.dev, 12), clip(b.os, 16), clip(b.src, 40), clip(b.page, 60), NOTED.includes(step) ? (clip(b.note, 600) + (step === 'env' ? ` ・ 国 ${clip(req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country'), 4) || '?'} ・ ${clip(req.headers.get('user-agent'), 150)}` : '')) || null : null];
    try {
        try { await d1(INSERT, row); }
        catch { await d1(CREATE); await d1(INSERT, row); }
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ ok: false, stored: false });
    }
}

export async function GET() {
    try {
        const rows = await d1<{ ts: number; v: string; area: string; step: string; dev: string; os: string; src: string; page: string; note: string | null }>(
            'SELECT ts, v, area, step, dev, os, src, page, note FROM duel_log WHERE day >= ? ORDER BY ts DESC LIMIT 5000', [day(Date.now() - 60 * 864e5)]);
        return NextResponse.json({ ok: true, rows });
    } catch (e) {
        const msg = String(e);
        if (/no such table/i.test(msg)) return NextResponse.json({ ok: true, rows: [] });
        return NextResponse.json({ ok: false, error: msg.slice(0, 120) });
    }
}
