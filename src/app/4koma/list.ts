import { cache } from 'react';

/** 公開している4コマ。一覧は iwasaki の /english/sen で本人が OK を押した時に書かれる(R2 の sen/public.json)。ここは読むだけ */
export interface Koma { id: string; said: string; yaku: string; correct: string; oshie: string; hook: string; manga: string; video: string; poster: string; at: string }
const LIST = 'https://pub-628af24ae7da43ac93bbfb202b34b73e.r2.dev/sen/public.json';

export const getList = cache(async (): Promise<Koma[]> => {
    const r = await fetch(LIST, { cache: 'no-store' });
    if (r.status === 404) return [];              // まだ1本も公開していない
    if (!r.ok) throw new Error(`4koma ${r.status}`);
    return (await r.json()).items;
});
