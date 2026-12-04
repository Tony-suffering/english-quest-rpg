/**
 * 自分のカード(/english/cards)の出し入れ
 *
 * - 貼られた文章をカードの行に分ける
 * - 端末の tl_phrases に足す(同じ日に同じ英語があれば足さない)
 * - 端末の保存(tl_ で始まるもの)を1つのファイルに書き出す / 戻す
 */

export type StoredPhrase = {
    id: string;
    english: string;
    japanese: string;
    category: string;
    date: string;
    created_at: string;
};

export type ParsedLine = { english: string; japanese: string };

const PHRASES_KEY = 'tl_phrases';
const BACKUP_PREFIX = 'tl_';

/** 1行 = 1枚。「英語 | 日本語」(区切りはタブ・| ・｜)。日本語は無くてもよい */
export function parseLines(text: string): ParsedLine[] {
    const out: ParsedLine[] = [];
    const seen = new Set<string>();
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim();
        if (!line) continue;
        const m = line.match(/^(.*?)\s*(?:\t|\||｜)\s*(.*)$/);
        const english = (m ? m[1] : line).trim();
        const japanese = (m ? m[2] : '').trim();
        if (!english) continue;
        const key = english.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ english, japanese });
    }
    return out;
}

export function readPhrases(): StoredPhrase[] {
    try {
        const raw = localStorage.getItem(PHRASES_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.filter(p => p && typeof p.english === 'string') : [];
    } catch {
        return [];
    }
}

function newId(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let s = '';
    for (let i = 0; i < 10; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
}

/** 足した枚数と、もうあったので足さなかった枚数を返す。保存できなかったら ok: false */
export function addPhrases(lines: ParsedLine[], date: string): { ok: boolean; added: number; skipped: number } {
    const phrases = readPhrases();
    const have = new Set(phrases.filter(p => p.date === date).map(p => p.english.toLowerCase()));
    let added = 0;
    let skipped = 0;
    const stamp = new Date().toISOString();
    for (const l of lines) {
        const key = l.english.toLowerCase();
        if (have.has(key)) { skipped++; continue; }
        have.add(key);
        phrases.push({ id: newId(), english: l.english, japanese: l.japanese, category: '', date, created_at: stamp });
        added++;
    }
    if (added === 0) return { ok: true, added, skipped };
    try {
        localStorage.setItem(PHRASES_KEY, JSON.stringify(phrases));
    } catch {
        return { ok: false, added: 0, skipped };
    }
    return { ok: true, added, skipped };
}

type Backup = { app: 'tonio-cards'; version: 1; savedAt: string; keys: Record<string, string> };

/** 端末の保存を1つの文字列にまとめる(録音とクリップの音は入らない) */
export function buildBackup(): string {
    const keys: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i);
        if (!name || !name.startsWith(BACKUP_PREFIX)) continue;
        const v = localStorage.getItem(name);
        if (v !== null) keys[name] = v;
    }
    const b: Backup = { app: 'tonio-cards', version: 1, savedAt: new Date().toISOString(), keys };
    return JSON.stringify(b);
}

/** ファイルの中身を確かめて、カードの枚数を返す。違うファイルなら null */
export function inspectBackup(text: string): { cards: number; savedAt: string; keys: Record<string, string> } | null {
    try {
        const b = JSON.parse(text) as Partial<Backup>;
        if (b.app !== 'tonio-cards' || b.version !== 1 || !b.keys || typeof b.keys !== 'object') return null;
        const keys: Record<string, string> = {};
        for (const [name, v] of Object.entries(b.keys)) {
            if (name.startsWith(BACKUP_PREFIX) && typeof v === 'string') keys[name] = v;
        }
        let cards = 0;
        try {
            const arr = JSON.parse(keys[PHRASES_KEY] ?? '[]');
            if (Array.isArray(arr)) cards = arr.length;
        } catch { /* 枚数は 0 のまま */ }
        return { cards, savedAt: typeof b.savedAt === 'string' ? b.savedAt : '', keys };
    } catch {
        return null;
    }
}

/** 今の保存(tl_)を消して、ファイルの中身に入れ替える */
export function restoreBackup(keys: Record<string, string>): boolean {
    const old: Record<string, string> = {};
    const names: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i);
        if (name && name.startsWith(BACKUP_PREFIX)) names.push(name);
    }
    for (const name of names) {
        const v = localStorage.getItem(name);
        if (v !== null) old[name] = v;
    }
    try {
        for (const name of names) localStorage.removeItem(name);
        for (const [name, v] of Object.entries(keys)) localStorage.setItem(name, v);
        return true;
    } catch {
        // 入りきらなかったら、元に戻す
        try {
            for (const name of Object.keys(keys)) localStorage.removeItem(name);
            for (const [name, v] of Object.entries(old)) localStorage.setItem(name, v);
        } catch { /* noop */ }
        return false;
    }
}

/** 最初の1回を試すための見本。作者が書いた文で、誰の持ち物でもない */
export const SAMPLE_LINES: ParsedLine[] = [
    { english: "I'm not sure what you mean.", japanese: '言ってる意味が、よくわからない。' },
    { english: 'Could you say that one more time?', japanese: 'もう一回、言ってもらえる？' },
    { english: 'It took me longer than I expected.', japanese: '思ったより時間がかかった。' },
    { english: 'I should have left earlier.', japanese: 'もっと早く出ればよかった。' },
    { english: 'Let me think about it for a second.', japanese: 'ちょっと考えさせて。' },
];

export function todayStr(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
