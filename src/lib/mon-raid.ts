/**
 * 週に1体の伝説(レイド)と、育てたカードの交換。どちらも /battle から使う。
 * レイド: みんなが当てた分だけ、1つの大きな体力が減る。週(月曜はじまり・日本時間)ごとに別の1体。
 *   入っているのは 週・合計・人数・端末の印(数字のかたまり。名前ではない)ごとの その週の合計だけ。
 * 交換: 1枚を出して合言葉を作る。相手が合言葉で開いて1枚を出し返すと、2人とも相手のカードを受け取る。
 */
import { d1 } from './duel-net';

let ready = false;
async function ensure() {
    if (ready) return;
    await d1(`CREATE TABLE IF NOT EXISTS mon_raid (week TEXT NOT NULL, me TEXT NOT NULL, dmg INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (week, me))`);
    await d1(`CREATE TABLE IF NOT EXISTS mon_trade (code TEXT PRIMARY KEY, a TEXT NOT NULL, b TEXT, created_at TEXT NOT NULL)`);
    ready = true;
}

/** 伝説の顔ぶれ。週ごとに順に出る */
export const BOSSES = [
    { id: 'm109', en: 'Wraithknight', ja: '霊騎士' },
    { id: 'm107', en: 'Stormsickle', ja: '雷の尾刃' },
    { id: 'm051', en: 'Anvilord', ja: '溶鉱炉の主' },
    { id: 'm039', en: 'Rosedome', ja: '薔薇窓の番人' },
    { id: 'm081', en: 'Brasseagle', ja: '真鍮の鷲' },
    { id: 'm065', en: 'Sailfin', ja: '帆のひれ' },
];
export const RAID_HP = 30000, RAID_PER_ME = 2400, RAID_PER_POST = 120;

/** 日本時間の 月曜はじまりの週。例 2026-12-14 */
export function weekOf(t = Date.now()): { key: string; n: number; ends: string } {
    const jst = new Date(t + 9 * 3600_000), day = (jst.getUTCDay() + 6) % 7;
    const mon = new Date(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate() - day));
    const n = Math.floor(mon.getTime() / (7 * 86400_000));
    return { key: mon.toISOString().slice(0, 10), n, ends: new Date(mon.getTime() + 7 * 86400_000 - 9 * 3600_000).toISOString() };
}
export function bossOf(n: number) { return BOSSES[((n % BOSSES.length) + BOSSES.length) % BOSSES.length]; }

export async function raidState(me?: string) {
    await ensure();
    const w = weekOf();
    const r = await d1<{ total: number | null; n: number }>('SELECT SUM(dmg) AS total, COUNT(*) AS n FROM mon_raid WHERE week = ?', [w.key]);
    const mine = me ? (await d1<{ dmg: number }>('SELECT dmg FROM mon_raid WHERE week = ? AND me = ?', [w.key, me]))[0]?.dmg || 0 : 0;
    const total = r[0]?.total || 0;
    return { week: w.key, ends: w.ends, boss: bossOf(w.n), hp: RAID_HP, left: Math.max(0, RAID_HP - total), players: r[0]?.n || 0, mine, cap: RAID_PER_ME };
}
/** 1回ぶんの与えた量を足す。1回は RAID_PER_POST まで、1人1週 RAID_PER_ME まで */
export async function raidHit(me: string, dmg: number) {
    await ensure();
    const w = weekOf(), d = Math.max(0, Math.min(RAID_PER_POST, Math.round(dmg)));
    const now = new Date().toISOString();
    await d1(`INSERT INTO mon_raid (week, me, dmg, at) VALUES (?, ?, ?, ?) ON CONFLICT(week, me) DO UPDATE SET dmg = MIN(?, dmg + excluded.dmg), at = excluded.at`, [w.key, me, Math.min(d, RAID_PER_ME), now, RAID_PER_ME]);
    return raidState(me);
}

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
/** 出す側: 1枚(英語|意味|当てた回数)を置いて 合言葉を作る */
export async function tradeOpen(card: string): Promise<string> {
    await ensure();
    for (let t = 0; t < 5; t++) {
        const code = newCode();
        try { await d1('INSERT INTO mon_trade (code, a, b, created_at) VALUES (?, ?, NULL, ?)', [code, card, new Date().toISOString()]); return code; } catch { /* かぶった。もう一度 */ }
    }
    throw new Error('code');
}
export async function tradeSee(code: string) {
    await ensure();
    return (await d1<{ code: string; a: string; b: string | null; created_at: string }>('SELECT code, a, b, created_at FROM mon_trade WHERE code = ?', [code]))[0] || null;
}
/** 受ける側: 出し返す1枚を置く。まだ誰も出し返していない合言葉だけ */
export async function tradeAnswer(code: string, card: string) {
    await ensure();
    await d1('UPDATE mon_trade SET b = ? WHERE code = ? AND b IS NULL', [card, code]);
    return tradeSee(code);
}
