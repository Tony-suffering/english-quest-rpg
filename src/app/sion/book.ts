/** 手帳の形。端末にも、あずけた先にも、この形で残る */
export type Aim = 'talk' | 'listen' | 'word' | 'score';
export type Note = { d: string; you: string; fixed: string; note: string; point: string };
export type Book = { name: string; aim: Aim | ''; days: string[]; read: number; notes: Note[]; next: string; hint: string; point: string };
export const EMPTY: Book = { name: '', aim: '', days: [], read: -1, notes: [], next: '', hint: '', point: '' };

const s = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
/** よそから来た手帳を、知っている形だけにする */
export function clean(x: unknown): Book {
    const b = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    return {
        name: s(b.name, 20), aim: (['talk', 'listen', 'word', 'score'] as const).find((a) => a === b.aim) ?? '',
        days: [...new Set((Array.isArray(b.days) ? b.days : []).filter(isDay))].sort().slice(-2000),
        read: Number.isInteger(b.read) ? Math.max(-1, Math.min(9999, b.read as number)) : -1,
        notes: (Array.isArray(b.notes) ? b.notes : []).slice(0, 200).filter((n) => n && isDay(n.d)).map((n) => ({ d: n.d, you: s(n.you, 240), fixed: s(n.fixed, 300), note: s(n.note, 60), point: s(n.point, 24) })),
        next: s(b.next, 60), hint: s(b.hint, 80), point: s(b.point, 24),
    };
}
/** 2つの端末の手帳を1つにする。線も英文も、どちらかにあれば残す。次のお題は、あとに来た日のほう(同じ日なら a) */
export function merge(a: Book, b: Book): Book {
    const last = (x: Book) => x.days[x.days.length - 1] ?? '';
    const [n, o] = last(b) > last(a) ? [b, a] : [a, b];
    const seen = new Set<string>();
    return {
        ...n, name: n.name || o.name, aim: n.aim || o.aim, read: Math.max(a.read, b.read),
        next: n.next || o.next, hint: n.next ? n.hint : o.hint, point: n.next ? n.point : o.point,
        days: [...new Set([...a.days, ...b.days])].sort(),
        notes: [...n.notes, ...o.notes].filter((x) => { const k = `${x.d}|${x.fixed}`; return seen.has(k) ? false : (seen.add(k), true); }).sort((x, y) => (x.d < y.d ? 1 : x.d > y.d ? -1 : 0)).slice(0, 200),
    };
}
