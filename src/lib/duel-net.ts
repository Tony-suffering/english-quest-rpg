/**
 * WORD DUEL の友だち対戦の部屋(とにおラボ)。/life の日記や /duel-count と同じ D1 の表 duel_rooms を使う。
 * 部屋に入っているのは、合言葉(6文字)・乱数の種・両者の山札(20枚ずつ)・行動の列だけ。名前もメールも端末の印も無い。
 */
const CLOUDFLARE_ACCOUNT_ID = '7efac1047fba804c1b7ea5a10868dbfc';
const DATABASE_ID = 'f4801cde-0f1d-4bc9-beec-5d8709813798';

export async function d1<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    const token = process.env.CLOUDFLARE_API_TOKEN;
    if (!token) throw new Error('no token');
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql, params }), cache: 'no-store',
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.errors?.[0]?.message || 'D1 error');
    return data.result[0].results as T[];
}
let ready = false;
async function ensure() {
    if (ready) return;
    await d1(`CREATE TABLE IF NOT EXISTS duel_rooms (
        code TEXT PRIMARY KEY, seed INTEGER NOT NULL, host_deck TEXT NOT NULL, guest_deck TEXT NOT NULL,
        actions TEXT NOT NULL DEFAULT '[]', guest_joined INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`);
    // だれでも入れる席(/battle): open = 1 の部屋は、相手を /duel-net/match が連れてくる。host_seen = 待っている側が最後に見に来た時刻(閉じた席に人を送らないため)
    for (const col of ['open INTEGER NOT NULL DEFAULT 0', 'host_seen TEXT']) { try { await d1(`ALTER TABLE duel_rooms ADD COLUMN ${col}`); } catch { /* もうある */ } }
    ready = true;
}
const ALIVE_MS = 9000;   // 待っている側は2秒おきに見に来る。9秒来なければ、席を立ったとみなす
const alive = () => new Date(Date.now() - ALIVE_MS).toISOString();
export type DuelRoom = { code: string; seed: number; host_deck: string; guest_deck: string; actions: string; guest_joined: number; created_at: string; open?: number; host_seen?: string | null };

export async function createDuelRoom(code: string, seed: number, hostDeck: string, guestDeck: string, open = false): Promise<void> {
    await ensure();
    const now = new Date().toISOString();
    await d1('INSERT INTO duel_rooms (code, seed, host_deck, guest_deck, actions, guest_joined, created_at, open, host_seen) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)', [code, seed, hostDeck, guestDeck, '[]', now, open ? 1 : 0, now]);
}
/** 待っている側が見に来た印をつける(だれでも入れる席だけ) */
export async function beatDuelRoom(code: string): Promise<void> {
    await d1('UPDATE duel_rooms SET host_seen = ? WHERE code = ? AND open = 1 AND guest_joined = 0', [new Date().toISOString(), code]);
}
/** いま相手を待っている席の数 */
export async function countOpenRooms(): Promise<number> {
    await ensure();
    const r = await d1<{ n: number }>('SELECT COUNT(*) AS n FROM duel_rooms WHERE open = 1 AND guest_joined = 0 AND host_seen > ?', [alive()]);
    return r[0]?.n || 0;
}
/** いちばん長く待っている席を1つ取る(取れるのは1人だけ)。before = 自分の席の合言葉。自分より先に待っていた席だけを取る */
export async function claimOpenRoom(before?: string): Promise<string | null> {
    await ensure();
    const older = before ? ' AND code != ? AND created_at < (SELECT created_at FROM duel_rooms WHERE code = ?)' : '';
    const r = await d1<{ code: string }>(
        `UPDATE duel_rooms SET guest_joined = 1 WHERE guest_joined = 0 AND code = (SELECT code FROM duel_rooms WHERE open = 1 AND guest_joined = 0 AND host_seen > ?${older} ORDER BY created_at LIMIT 1) RETURNING code`,
        before ? [alive(), before, before] : [alive()]);
    if (r[0] && before) await closeDuelRoom(before);
    return r[0]?.code || null;
}
/** 席を立つ(まだ相手が来ていない席だけ) */
export async function closeDuelRoom(code: string): Promise<void> {
    await d1('UPDATE duel_rooms SET open = 0 WHERE code = ? AND guest_joined = 0', [code]);
}
export async function getDuelRoom(code: string): Promise<DuelRoom | null> {
    await ensure();
    const r = await d1<DuelRoom>('SELECT * FROM duel_rooms WHERE code = ?', [code]);
    return r[0] || null;
}
export async function joinDuelRoom(code: string): Promise<void> {
    await d1('UPDATE duel_rooms SET guest_joined = 1 WHERE code = ?', [code]);
}
/** 行動を1つ足す。n(これが何手目か)が今の長さと合うときだけ足す。合わなければ false */
export async function appendDuelAction(code: string, n: number, action: unknown): Promise<boolean> {
    const room = await getDuelRoom(code);
    if (!room) return false;
    const list = JSON.parse(room.actions) as unknown[];
    if (list.length !== n || list.length >= 600) return false;
    list.push(action);
    await d1('UPDATE duel_rooms SET actions = ? WHERE code = ?', [JSON.stringify(list), code]);
    return true;
}
