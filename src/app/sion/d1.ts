import { createHash } from 'node:crypto';

const DB = 'https://api.cloudflare.com/client/v4/accounts/7efac1047fba804c1b7ea5a10868dbfc/d1/database/f4801cde-0f1d-4bc9-beec-5d8709813798/query';
export const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
export const hash = (t: string) => createHash('sha256').update(t).digest('hex');

export async function d1<T>(sql: string, params: (string | number)[] = []): Promise<T[]> {
    const r = await fetch(DB, { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }) });
    const j = await r.json();
    if (!j.success) throw new Error(j.errors?.[0]?.message || 'D1');
    return j.result[0].results as T[];
}
/** 表が無い最初の1回だけ、表を作ってやり直す */
export async function withTable<T>(create: string, run: () => Promise<T>): Promise<T> {
    try { return await run(); } catch (e) {
        if (!/no such table/i.test(String(e))) throw e;
        await d1(create);
        return run();
    }
}
/** 今日の回数を1つ足して、足したあとの数を返す */
export const count = (who: string) => withTable('CREATE TABLE IF NOT EXISTS sion_use (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, who))',
    async () => (await d1<{ n: number }>('INSERT INTO sion_use (day, who, n) VALUES (?, ?, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1 RETURNING n', [day(), who]))[0].n);
/** その日だけ通じる、回線の印。住所そのものは残さない */
export const line = (req: Request) => hash(`${day()}:${(req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'none'}:${process.env.OPENAI_API_KEY}`).slice(0, 16);
export const foreign = (req: Request) => { const o = req.headers.get('origin'); try { return !!o && new URL(o).host !== req.headers.get('host'); } catch { return true; } };
