/**
 * 相棒バトル(/battle)の部屋。人と人が、同じ英単語を同時に当てて、相棒に撃たせる。
 * 入っているのは、合言葉・乱数の種・両者の相棒の属性・各ラウンドの答え(当たったか、何ミリ秒か)だけ。名前も端末の印も無い。
 * 答えは1行ずつ足す(mon_answers)。2人が同時に送っても、どちらも消えない。
 */
import { d1 } from './duel-net';

const ALIVE_MS = 9000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
let ready = false;
async function ensure() {
    if (ready) return;
    await d1(`CREATE TABLE IF NOT EXISTS mon_rooms (
        code TEXT PRIMARY KEY, seed INTEGER NOT NULL, host_el TEXT NOT NULL, guest_el TEXT, guest_joined INTEGER NOT NULL DEFAULT 0,
        open INTEGER NOT NULL DEFAULT 1, host_seen TEXT, guest_seen TEXT, created_at TEXT NOT NULL)`);
    await d1(`CREATE TABLE IF NOT EXISTS mon_answers (code TEXT NOT NULL, round INTEGER NOT NULL, who INTEGER NOT NULL, ok INTEGER NOT NULL, ms INTEGER NOT NULL, PRIMARY KEY (code, round, who))`);
    ready = true;
}
export type MonRoom = { code: string; seed: number; host_el: string; guest_el: string | null; guest_joined: number; open: number; host_seen: string | null; guest_seen: string | null; created_at: string };
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');

export async function countWaiting(): Promise<number> {
    await ensure();
    const r = await d1<{ n: number }>('SELECT COUNT(*) AS n FROM mon_rooms WHERE open = 1 AND guest_joined = 0 AND host_seen > ?', [ago(ALIVE_MS)]);
    return r[0]?.n || 0;
}
/** いちばん長く待っている席に座る。before = 自分の席。自分より先に待っていた席だけを取り、取れたら自分の席をたたむ */
export async function claimSeat(el: string, before?: string): Promise<MonRoom | null> {
    await ensure();
    const older = before ? ' AND code != ? AND created_at < (SELECT created_at FROM mon_rooms WHERE code = ?)' : '';
    const now = new Date().toISOString();
    const r = await d1<MonRoom>(
        `UPDATE mon_rooms SET guest_joined = 1, guest_el = ?, guest_seen = ? WHERE guest_joined = 0 AND code = (SELECT code FROM mon_rooms WHERE open = 1 AND guest_joined = 0 AND host_seen > ?${older} ORDER BY created_at LIMIT 1) RETURNING *`,
        before ? [el, now, ago(ALIVE_MS), before, before] : [el, now, ago(ALIVE_MS)]);
    if (r[0] && before) await closeSeat(before);
    return r[0] || null;
}
/** 合言葉を知っている席に座る(友だちに送ったリンク) */
export async function joinSeat(code: string, el: string): Promise<MonRoom | null> {
    await ensure();
    const r = await d1<MonRoom>('UPDATE mon_rooms SET guest_joined = 1, guest_el = ?, guest_seen = ? WHERE code = ? AND guest_joined = 0 AND open = 1 RETURNING *', [el, new Date().toISOString(), code]);
    return r[0] || null;
}
export async function makeSeat(el: string): Promise<MonRoom> {
    await ensure();
    const code = newCode(), seed = Math.floor(Math.random() * 1e9), now = new Date().toISOString();
    await d1('INSERT INTO mon_rooms (code, seed, host_el, guest_joined, open, host_seen, created_at) VALUES (?, ?, ?, 0, 1, ?, ?)', [code, seed, el, now, now]);
    return { code, seed, host_el: el, guest_el: null, guest_joined: 0, open: 1, host_seen: now, guest_seen: null, created_at: now };
}
export async function closeSeat(code: string): Promise<void> {
    await d1('UPDATE mon_rooms SET open = 0 WHERE code = ? AND guest_joined = 0', [code]);
}
/** 部屋を見る。見に来た側の「いる印」も付ける */
export async function seeRoom(code: string, who: number): Promise<{ room: MonRoom; answers: { round: number; who: number; ok: number; ms: number }[] } | null> {
    await ensure();
    const col = who === 1 ? 'guest_seen' : 'host_seen';
    const r = await d1<MonRoom>(`UPDATE mon_rooms SET ${col} = ? WHERE code = ? RETURNING *`, [new Date().toISOString(), code]);
    if (!r[0]) return null;
    const answers = r[0].guest_joined ? await d1<{ round: number; who: number; ok: number; ms: number }>('SELECT round, who, ok, ms FROM mon_answers WHERE code = ? ORDER BY round, who', [code]) : [];
    return { room: r[0], answers };
}
export async function putAnswer(code: string, round: number, who: number, ok: boolean, ms: number): Promise<void> {
    await ensure();
    await d1('INSERT OR IGNORE INTO mon_answers (code, round, who, ok, ms) VALUES (?, ?, ?, ?, ?)', [code, round, who, ok ? 1 : 0, ms]);
}
export const aliveSince = () => ago(ALIVE_MS + 6000);
