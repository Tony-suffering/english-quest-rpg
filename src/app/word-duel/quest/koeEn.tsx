'use client';
/**
 * 第2部(声の国〜狼の耳の女王)の英語版(2026-12-24 本人「英語訳はなんで全部やらないの？」)。
 * 台詞は 各話のファイルに日本語で書いてある。日本語の文を鍵に src/data/koe-story-en.json から英語を引く(作るのは scripts/duel-koe-en.mjs)。
 * 選んだ言葉は 第1部と同じ鍵(duel:lang)。右上の English / 日本語 で切りかえ、英語のときは「訳」で その行の日本語。
 */
import { useEffect, useState } from 'react';
import EN from '@/data/koe-story-en.json';

const T = EN as unknown as { lines: Record<string, string>; names: Record<string, string> };
const KEY = 'duel:lang', EV = 'duel:lang';
const read = () => { try { return localStorage.getItem(KEY) === 'en'; } catch { return false; } };

/** いま英語か。どの画面で切りかえても、開いている場面ぜんぶが そろって変わる */
export function useKoeEn(): boolean {
    const [en, setEn] = useState(false);
    useEffect(() => { const f = () => setEn(read()); f(); window.addEventListener(EV, f); return () => window.removeEventListener(EV, f); }, []);
    return en;
}
const flip = () => { try { localStorage.setItem(KEY, read() ? 'ja' : 'en'); } catch { /* 残せなくても そのまま */ } window.dispatchEvent(new Event(EV)); };

/** 台詞の並びを英語に。途中で切れる行(cut)は 同じ割合の所で切る。元の日本語は ja に残す */
export function enLines<X extends { t: string; cut?: number }>(list: X[], en: boolean): (X & { ja?: string })[] {
    if (!en) return list;
    return list.map(x => { const e = T.lines[x.t.replace(/[\u200B\u2060]/g, '')]; return e && e !== x.t ? { ...x, t: e, ja: x.t, cut: x.cut === undefined ? undefined : Math.max(1, Math.round(e.length * x.cut / Math.max(1, x.t.length))) } : x; });
}
export const enName = (n: string, en: boolean) => (en && T.names[n]) || n;
/** ほかの入口が足した行の英語を 表に足す(声の国の別の入口の 前口上と橋。字は word-monsters/koe/script-en.ts) */
export const addEn = (more: Record<string, string>) => { Object.assign(T.lines, more); };

const chip = { padding: '6px 10px', border: '1px solid rgba(255,248,226,.5)', background: 'rgba(7,5,12,.55)', color: '#FFF8E2', fontSize: 11, fontWeight: 700, letterSpacing: 1, cursor: 'pointer' } as const;
/** 右上の切りかえ。ja = その行の日本語(英語のときだけ「訳」が出る) */
export function LangChip({ ja }: { ja?: string }) {
    const en = useKoeEn(), [peek, setPeek] = useState(false);
    useEffect(() => { setPeek(false); }, [ja]);
    return (
        <span onClick={e => e.stopPropagation()} style={{ position: 'absolute', zIndex: 7, right: 12, top: 'calc(env(safe-area-inset-top) + 52px)', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, maxWidth: 'min(78vw, 520px)' }}>
            <span style={{ display: 'flex', gap: 6 }}>
                {en && ja && <span role="button" tabIndex={0} data-koe-peek onClick={() => setPeek(v => !v)} style={chip}>{peek ? '訳を消す' : '訳'}</span>}
                <span role="button" tabIndex={0} data-koe-lang onClick={flip} style={chip}>{en ? '日本語' : 'English'}</span>
            </span>
            {en && ja && peek && <span data-koe-ja style={{ padding: '8px 12px', background: 'rgba(7,5,12,.82)', color: '#E8DFC8', fontSize: 13, lineHeight: 1.7, textAlign: 'left' }}>{ja}</span>}
        </span>
    );
}
