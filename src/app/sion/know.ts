/**
 * その人のことを、紫音が先に知っている仕組み。旅(WORD MONSTERS)と漫画は同じ住所にあるので、端末に残った記録をその場で読む。
 * どこにも送らない。読めない時は、何も知らない人として迎える。
 */
export type Know = { back: number; missed: string[]; lead: { art: string; name: string } | null; manga: { ch: number; p: number } | null };
const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) || 'null') as T) ?? d; } catch { return d; } };

export function look(): Know {
    const resp = read<Record<string, [number, number]>>('duel:quest:resp:v1', {});
    const quest = read<{ ok?: string[]; miss?: string[] } | null>('duel:quest:v1', null);
    const stars = read<Record<string, number[]>>('duel:quest:stars:v1', {});
    // 外した回数のほうが多い言葉を先に。1問めの力だめしで外しただけの言葉は、そのあと
    const often = Object.entries(resp).filter(([, v]) => Array.isArray(v) && v[1] > 0 && v[1] >= v[0]).sort((a, b) => b[1][1] - a[1][1]).map(([k]) => k);
    const missed = [...new Set([...often, ...(quest?.miss ?? [])])].filter((x) => /^tw\d+$/.test(x)).slice(0, 12);
    const lead = read<{ art?: string; name?: string } | null>('duel:quest:lead:v1', null);
    let manga: Know['manga'] = null;
    for (let ch = 5; ch >= 1 && !manga; ch--) { const m = read<{ p?: number } | null>(`manga${ch}`, null); if (m?.p) manga = { ch, p: m.p + 1 }; }
    return {
        back: Math.max(Object.keys(stars).length, quest?.ok?.length ?? 0), missed,
        lead: lead?.art && lead.name && /^\/[\w\-/.]+$/.test(lead.art) ? { art: lead.art, name: lead.name } : null, manga,
    };
}
