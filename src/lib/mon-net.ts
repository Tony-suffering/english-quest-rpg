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
    // 技の言葉(2026-12-20 技を選ぶ勝負に): 撃つ側の答えに、選んだ言葉の番号を残す
    try { await d1('ALTER TABLE mon_answers ADD COLUMN word TEXT'); } catch { /* もうある */ }
    // 自分の単語の山で戦うとき: 撃った言葉の 英語|意味(相手の画面に出すため。2026-12-20)
    try { await d1('ALTER TABLE mon_answers ADD COLUMN txt TEXT'); } catch { /* もうある */ }
    // 文字のチャット。部屋の2人だけが読める。顔も声も扱わない
    await d1(`CREATE TABLE IF NOT EXISTS mon_chat (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, who INTEGER NOT NULL, text TEXT NOT NULL, at TEXT NOT NULL)`);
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
export type MonChat = { id: number; who: number; text: string };
export async function seeRoom(code: string, who: number, since = 0): Promise<{ room: MonRoom; answers: { round: number; who: number; ok: number; ms: number; word: string | null; txt?: string | null }[]; chat: MonChat[] } | null> {
    await ensure();
    const col = who === 1 ? 'guest_seen' : 'host_seen';
    const r = await d1<MonRoom>(`UPDATE mon_rooms SET ${col} = ? WHERE code = ? RETURNING *`, [new Date().toISOString(), code]);
    if (!r[0]) return null;
    const answers = r[0].guest_joined ? await d1<{ round: number; who: number; ok: number; ms: number; word: string | null; txt: string | null }>('SELECT round, who, ok, ms, word, txt FROM mon_answers WHERE code = ? ORDER BY round, who', [code]) : [];
    const chat = r[0].guest_joined ? await d1<MonChat>('SELECT id, who, text FROM mon_chat WHERE code = ? AND id > ? ORDER BY id LIMIT 50', [code, since]) : [];
    return { room: r[0], answers, chat };
}
export async function putAnswer(code: string, round: number, who: number, ok: boolean, ms: number, word: string | null = null, txt: string | null = null): Promise<void> {
    await ensure();
    await d1('INSERT OR IGNORE INTO mon_answers (code, round, who, ok, ms, word, txt) VALUES (?, ?, ?, ?, ?, ?, ?)', [code, round, who, ok ? 1 : 0, ms, word, txt]);
}
/** ひとこと足す。1部屋 200通まで、同じ人は 1.2秒に1通まで */
export async function putChat(code: string, who: number, text: string): Promise<boolean> {
    await ensure();
    const r = await d1<{ n: number; last: string | null }>('SELECT COUNT(*) AS n, MAX(CASE WHEN who = ? THEN at END) AS last FROM mon_chat WHERE code = ?', [who, code]);
    if ((r[0]?.n || 0) >= 200 || (r[0]?.last && r[0].last > ago(1200))) return false;
    const room = await d1<{ g: number }>('SELECT guest_joined AS g FROM mon_rooms WHERE code = ?', [code]);
    if (!room[0]?.g) return false;
    await d1('INSERT INTO mon_chat (code, who, text, at) VALUES (?, ?, ?, ?)', [code, who, text, new Date().toISOString()]);
    return true;
}
export const aliveSince = () => ago(ALIVE_MS + 6000);
