/**
 * 物語の言葉(日本語 / English)を読む。切りかえるのは 語りの右上のボタン(quest/koeEn.tsx)で、鍵は 第1部・旅と同じ duel:lang。
 * この入口が足した頁(最初の瓶・無線日誌・最後の頁)は、ここで その鍵を読んで、物語の行だけ 英語にする(script-en.ts)。書きはしない。
 * quest/koeEn.tsx を じかに読まないのは、あちらが 第2部の英語の表(500行)を抱えているため。最初の瓶は 押してすぐ出す画面なので、軽いままにする。
 */
import { useEffect, useState } from 'react';
import { EN } from './script-en';

const KEY = 'duel:lang', EV = 'duel:lang';
const read = () => { try { return localStorage.getItem(KEY) === 'en'; } catch { return false; } };

/** いま英語か(語りの画面で切りかえると、開いている頁も そろって変わる) */
export function useEn(): boolean {
    const [en, setEn] = useState(false);
    useEffect(() => { const f = () => setEn(read()); f(); window.addEventListener(EV, f); return () => window.removeEventListener(EV, f); }, []);
    return en;
}
/** 物語の行を1つ 英語に(表に無ければ 元の文) */
export const tr = (t: string, en: boolean) => (en && EN[t]) || t;
