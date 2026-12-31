import { d1, foreign, line, withTable } from '../../../sion/d1';

/**
 * 除夜の鐘。鐘は世界に1つで、108打で終わる。
 * GET: これまでの全部の打(番号・声の高さ・強さ)。POST: 次の1打を撞く(同時に撞いても、番号は重ならない)。
 * 残すのは、打の番号・時刻・声の高さ(Hz)・強さ・その日だけ通じる回線の印。声そのものも、名前も住所も受け取らない。1回線 ONE 打まで。
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const TOTAL = 108, ONE = 18;
const T = process.env.NODE_ENV === 'production' ? 'muzai_kane' : 'muzai_kane_dev';
const CREATE = `CREATE TABLE IF NOT EXISTS ${T} (n INTEGER PRIMARY KEY, at TEXT NOT NULL, who TEXT NOT NULL, hz REAL NOT NULL DEFAULT 0, vol REAL NOT NULL DEFAULT 0)`;
const all = () => withTable(CREATE, () => d1<{ n: number; hz: number; vol: number }>(`SELECT n, hz, vol FROM ${T} ORDER BY n`));
const pack = (rows: { n: number; hz: number; vol: number }[]) => ({ n: rows.length, hits: rows.map((r) => [r.hz, r.vol]) });
const num = (v: unknown, lo: number, hi: number) => { const x = Number(v); return Number.isFinite(x) && x >= lo && x <= hi ? x : 0; };

export async function GET() {
    try { return Response.json({ ok: true, ...pack(await all()) }, { headers: { 'cache-control': 'no-store' } }); }
    catch { return Response.json({ ok: false }, { status: 503 }); }
}

export async function POST(req: Request) {
    if (foreign(req)) return Response.json({ ok: false }, { status: 403 });
    let b: Record<string, unknown> = {}; try { b = await req.json(); } catch { /* 声なしの1打 */ }
    const hz = num(b.hz, 60, 450), vol = num(b.vol, 0, 1);
    try {
        const who = line(req), at = new Date().toISOString();
        const hit = await withTable(CREATE, () => d1<{ n: number }>(
            `INSERT INTO ${T} (n, at, who, hz, vol) SELECT COALESCE(MAX(n), 0) + 1, ?, ?, ?, ? FROM ${T} HAVING COALESCE(MAX(n), 0) < ? AND (SELECT COUNT(*) FROM ${T} WHERE who = ?) < ? RETURNING n`, [at, who, hz, vol, TOTAL, who, ONE]));
        const s = pack(await all());
        if (hit[0]) return Response.json({ ok: true, hit: hit[0].n, ...s });
        return Response.json({ ok: false, ...s, why: s.n >= TOTAL ? 'done' : 'limit' }, { status: s.n >= TOTAL ? 409 : 429 });
    } catch (e) {
        if (/UNIQUE|constraint/i.test(String(e))) return Response.json({ ok: false, why: 'again' }, { status: 503 });
        console.error('kane', String(e).slice(0, 200));
        return Response.json({ ok: false }, { status: 503 });
    }
}
