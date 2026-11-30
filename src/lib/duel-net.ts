/**
 * WORD DUEL の友だち対戦の部屋(とにおラボ)。/life の日記や /duel-count と同じ D1 の表 duel_rooms を使う。
 * 部屋に入っているのは、合言葉(6文字)・乱数の種・両者の山札(20枚ずつ)・行動の列だけ。名前もメールも端末の印も無い。
 */
const CLOUDFLARE_ACCOUNT_ID = '7efac1047fba804c1b7ea5a10868dbfc';
const DATABASE_ID = 'f4801cde-0f1d-4bc9-beec-5d8709813798';

async function d1<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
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
    ready = true;
}
export type DuelRoom = { code: string; seed: number; host_deck: string; guest_deck: string; actions: string; guest_joined: number; created_at: string };

export async function createDuelRoom(code: string, seed: number, hostDeck: string, guestDeck: string): Promise<void> {
    await ensure();
    await d1('INSERT INTO duel_rooms (code, seed, host_deck, guest_deck, actions, guest_joined, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)', [code, seed, hostDeck, guestDeck, '[]', new Date().toISOString()]);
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
