/** 問題の束を読む。つながりが切れても 自分で3回やり直し、最後は前に読んだ控えで続ける。読めた物は1回だけ持つ */
const kept = new Map<string, Promise<unknown>>();
export function readPack<T>(url: string): Promise<T> {
    const had = kept.get(url); if (had) return had as Promise<T>;
    const once = async (cache: RequestCache) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(url, { cache, signal: c.signal }); if (!r.ok) throw new Error(`${r.status} ${url}`); return await r.json() as T; } finally { clearTimeout(t); } };
    const p = (async () => {
        let err: unknown;
        for (const [ms, c] of [[0, 'default'], [500, 'default'], [1500, 'reload'], [300, 'force-cache']] as [number, RequestCache][]) { if (ms) await new Promise(r => setTimeout(r, ms)); try { return await once(c); } catch (e) { err = e; } }
        throw err;
    })();
    kept.set(url, p); p.catch(() => kept.delete(url));
    return p;
}
