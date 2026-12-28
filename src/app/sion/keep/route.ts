import { randomBytes } from 'node:crypto';
import { clean, merge } from '../book';
import { count, d1, day, foreign, hash, line, withTable } from '../d1';

/**
 * 手帳をあずかる。本人が「あずける」を押した時だけ。名前とメールの登録は無く、鍵(長いでたらめな字)を持つ人だけが開ける。
 * 鍵そのものは表に置かない(置くのは指紋だけ)ので、表を見ても、だれの手帳も開けない鍵になる。
 * iPhone の Safari は7日開かないと端末の記録を消す。サーバーが置いた cookie は消えないので、そこから手帳を戻す。
 */
export const runtime = 'nodejs';
export const maxDuration = 20;
const NAME = 'sion_k', MAX_ROWS = 20000, NEW_A_DAY = 5, A_DAY = 200;
const TABLE = 'CREATE TABLE IF NOT EXISTS sion_book (id TEXT PRIMARY KEY, book TEXT NOT NULL, made TEXT NOT NULL, seen TEXT NOT NULL)';
const ok = (k: unknown): k is string => typeof k === 'string' && /^[A-Za-z0-9_-]{32}$/.test(k);
const bake = (k: string, age = 31536000) => `${NAME}=${k}; Path=/sion; Max-Age=${age}; HttpOnly; SameSite=Lax; Secure`;

export async function POST(req: Request) {
    if (foreign(req)) return Response.json({ error: 'origin' }, { status: 403 });
    const raw = await req.text();
    if (raw.length > 200_000) return Response.json({ error: 'big' }, { status: 413 });
    let b: { op?: string; k?: string; book?: unknown };
    try { b = JSON.parse(raw); } catch { return Response.json({ error: 'json' }, { status: 400 }); }
    const cookie = (req.headers.get('cookie') || '').split(/;\s*/).find((x) => x.startsWith(`${NAME}=`))?.slice(NAME.length + 1);
    const k = ok(b.k) ? b.k : ok(cookie) ? cookie : '';
    if (b.op === 'load' && !k) return Response.json({ book: null });
    if (b.op !== 'load' && b.op !== 'save' && b.op !== 'drop') return Response.json({ error: 'op' }, { status: 400 });
    try {
        const who = line(req);
        if (await count(`k:${who}`) > A_DAY) return Response.json({ error: 'closed' }, { status: 429 });
        if (b.op === 'drop') {
            if (k) await withTable(TABLE, () => d1('DELETE FROM sion_book WHERE id = ?', [hash(k)]));
            return Response.json({ ok: true }, { headers: { 'set-cookie': bake('', 0) } });
        }
        const old = k ? (await withTable(TABLE, () => d1<{ book: string }>('SELECT book FROM sion_book WHERE id = ?', [hash(k)])))[0] : undefined;
        if (b.op === 'load') {
            if (!old) return Response.json({ book: null });
            return Response.json({ book: clean(JSON.parse(old.book)), k }, { headers: { 'set-cookie': bake(k), 'cache-control': 'no-store' } });
        }
        // 鍵があるのに中身が無い = よその端末で「やめる」を押した。勝手に作り直さない
        if (b.k && !old) return Response.json({ error: 'gone' }, { status: 410, headers: { 'set-cookie': bake('', 0) } });
        const key = old ? k : randomBytes(24).toString('base64url');
        const book = old ? merge(clean(b.book), clean(JSON.parse(old.book))) : clean(b.book);
        if (old) await d1('UPDATE sion_book SET book = ?, seen = ? WHERE id = ?', [JSON.stringify(book), day(), hash(key)]);
        else {
            if (await count(`n:${who}`) > NEW_A_DAY) return Response.json({ error: 'closed' }, { status: 429 });
            const [{ n }] = await withTable(TABLE, () => d1<{ n: number }>('SELECT COUNT(*) AS n FROM sion_book'));
            if (n >= MAX_ROWS) return Response.json({ error: 'full' }, { status: 503 });
            await d1('INSERT INTO sion_book (id, book, made, seen) VALUES (?, ?, ?, ?)', [hash(key), JSON.stringify(book), day(), day()]);
        }
        return Response.json({ book, k: key }, { headers: { 'set-cookie': bake(key), 'cache-control': 'no-store' } });
    } catch (e) {
        console.error('sion keep', String(e).slice(0, 160));
        return Response.json({ error: 'down' }, { status: 503 });
    }
}
