'use client';

import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import PACK from '@/data/english/duel-words-kids.json';
import { countStep } from '@/app/english/duel/DuelExtras';

/**
 * 記録を先生に見せるページ(子ども向けの箱)。
 *   ・リンクに何も付いていないとき: この端末の記録を読んで、まとめを出す。「先生に送る」で、まとめを入れたリンクを作る
 *   ・リンクの # のうしろにまとめが入っているとき: 先生(や親)が見る画面
 * サーバーには何も預けない。記録は端末の中にあり、送るリンクの中にだけ入る(# のうしろはサーバーに送られない)。
 * 名前は、送るときに本人が入れた呼び名だけ(入れなくてもよい)。
 */
type W = { id: string; word: string; ja: string; band: number };
type Stat = { seen?: number; ok?: string[]; miss?: number };
type Sum = { n: string; d: string; got: string[]; miss: string[]; seen: number; days: number; grad: number; win: number; lose: number };
const CARDS = (PACK as unknown as { cards: W[]; id: string; bandNames?: Record<string, string> });
const PACK_ID = CARDS.id;
const BANDS = [500, 600, 700, 800, 900];
const NAME = (b: number) => CARDS.bandNames?.[b] || String(b);
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const short = (id: string) => id.replace(/^kw0*/, '');           // リンクを短くする(kw012 → 12)
const full = (x: string) => 'kw' + x.padStart(3, '0');
const enc = (s: Sum) => { const j = JSON.stringify({ ...s, got: s.got.map(short).join('.'), miss: s.miss.map(short).join('.') }); return btoa(unescape(encodeURIComponent(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const dec = (h: string): Sum | null => {
    try {
        const j = JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, '+').replace(/_/g, '/')))));
        const list = (v: unknown) => String(v || '').split('.').filter(x => /^\d{1,3}$/.test(x)).map(full);
        return { n: String(j.n || '').slice(0, 20), d: String(j.d || '').slice(0, 10), got: list(j.got), miss: list(j.miss), seen: Number(j.seen) || 0, days: Number(j.days) || 0, grad: Number(j.grad) || 0, win: Number(j.win) || 0, lose: Number(j.lose) || 0 };
    } catch { return null; }
};
const today = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };

export default function Report() {
    const [sent, setSent] = useState<Sum | null>(null);       // リンクに入っていたまとめ(先生が見る)
    const [mine, setMine] = useState<Sum | null>(null);       // この端末の記録
    const [name, setName] = useState('');
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        const h = window.location.hash.slice(1);
        if (h) { const s = dec(h); if (s) { setSent(s); countStep('report_view'); return; } }
        const p = load<{ words?: Record<string, Stat> } | null>(`duel:progress:v1:${PACK_ID}`, null);
        const w = p?.words || {};
        const fr = load<Record<string, { done?: boolean }>>(`duel:fray:v1:${PACK_ID}`, {});
        const rec = load<{ win: number; lose: number }>('duel:record:v3', { win: 0, lose: 0 });
        setMine({
            n: '', d: today(),
            got: CARDS.cards.filter(c => (w[c.id]?.ok?.length || 0) >= 1).map(c => c.id),
            miss: CARDS.cards.filter(c => (w[c.id]?.miss || 0) > 0 && !(w[c.id]?.ok?.length)).map(c => c.id).slice(0, 40),
            seen: CARDS.cards.filter(c => w[c.id]).length,
            days: load<string[]>(`duel:days:v1:${PACK_ID}`, []).length,
            grad: Object.values(fr).filter(x => x.done).length, win: rec.win, lose: rec.lose,
        });
        countStep('report_open');
    }, []);
    const s = sent || mine;
    const url = useMemo(() => (mine && typeof window !== 'undefined' ? `${window.location.origin}/word-duel/report#${enc({ ...mine, n: name.trim() })}` : ''), [mine, name]);
    const text = `WORD DUEL のきろく${name.trim() ? `(${name.trim()})` : ''}\nおぼえた言葉 ${mine?.got.length || 0} / ${CARDS.cards.length}`;
    const byId = (id: string) => CARDS.cards.find(c => c.id === id);
    const card: React.CSSProperties = { border: '1px solid rgba(255,255,255,.18)', borderRadius: 16, padding: '14px 16px', background: 'rgba(255,255,255,.05)', marginTop: 14 };
    const btn: React.CSSProperties = { border: `1.5px solid ${GOLD}`, background: 'rgba(0,0,0,.4)', color: '#FFF6C8', fontWeight: 800, fontSize: 14, borderRadius: 999, padding: '10px 16px', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' };

    return (
        <div data-report={sent ? 'teacher' : 'mine'} style={{ minHeight: '100dvh', background: 'radial-gradient(circle at 50% 0%, #1E2A52 0%, #0B0F24 50%, #05040A 100%)', color: '#fff', fontFamily: '"Hiragino Sans", "Yu Gothic", system-ui, sans-serif' }}>
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '20px 16px 44px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <a href="/english/duel/kids" style={{ color: 'rgba(255,255,255,.7)', fontSize: 13, textDecoration: 'none' }}>‹ ゲームへ</a>
                    <div style={{ fontFamily: serif, fontWeight: 900, letterSpacing: 4, color: GOLD, fontSize: 14 }}>WORD DUEL KIDS</div>
                </div>
                <h1 style={{ fontFamily: serif, fontSize: 26, margin: '22px 0 4px', color: '#FFF6C8' }}>{sent ? `${sent.n || '生徒'}さんの記録` : 'きろく'}</h1>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,.7)' }}>{s ? `${s.d} の時点` : ''}{sent ? '。本人の端末から送られたまとめ。' : ''}</div>

                {s && (
                    <>
                        <div style={card}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: GOLD }}>{sent ? '覚えた言葉' : 'おぼえた言葉'}</div>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 40, color: '#FFF6C8', lineHeight: 1.1, marginTop: 4 }}><span data-report-got>{s.got.length}</span> <span style={{ fontSize: 18, color: 'rgba(255,255,255,.6)' }}>/ {CARDS.cards.length}</span></div>
                            {BANDS.map(b => {
                                const all = CARDS.cards.filter(c => c.band === b), n = all.filter(c => s.got.includes(c.id)).length;
                                return (
                                    <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                                        <span style={{ width: 34, fontSize: 13, fontWeight: 800, color: GOLD }}>{NAME(b)}</span>
                                        <span style={{ flex: 1, height: 10, borderRadius: 5, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${(n / all.length) * 100}%`, background: 'linear-gradient(90deg, #10B981, #6EE7B7)' }} /></span>
                                        <span style={{ width: 54, textAlign: 'right', fontSize: 13 }}>{n} / {all.length}</span>
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ ...card, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center' }}>
                            {[[sent ? '開いた日' : 'ひらいた日', `${s.days}日`], [sent ? '対戦' : 'たいせん', `${s.win}勝 ${s.lose}敗`], [sent ? '出会った言葉' : 'であった言葉', `${s.seen}語`], [sent ? '卒業した言葉' : 'そつぎょう', `${s.grad}語`]].map(([k, v]) => (
                                <div key={k}><div style={{ fontSize: 11, color: 'rgba(255,255,255,.65)' }}>{k}</div><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, color: '#FFF6C8', marginTop: 2 }}>{v}</div></div>
                            ))}
                        </div>
                        <div style={card}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: '#FDA4AF' }}>{sent ? 'まちがえて、まだ覚えていない言葉' : 'まちがえた言葉'}　{s.miss.length}</div>
                            {s.miss.length === 0 && <div style={{ fontSize: 14, color: 'rgba(255,255,255,.7)', marginTop: 8 }}>{sent ? 'いまは、ありません。' : 'いまは、ないよ。'}</div>}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                                {s.miss.map(id => { const c = byId(id); return c ? <span key={id} data-report-miss={c.word} style={{ border: '1px solid rgba(253,164,175,.5)', borderRadius: 999, padding: '4px 10px', fontSize: 13.5 }}><b style={{ fontFamily: serif }}>{c.word}</b>　<span style={{ color: 'rgba(255,255,255,.75)' }}>{c.ja}</span></span> : null; })}
                            </div>
                        </div>
                    </>
                )}

                {!sent && mine && (
                    <div style={card}>
                        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: GOLD }}>先生に送る</div>
                        <p style={{ fontSize: 13.5, lineHeight: 1.8, color: 'rgba(255,255,255,.8)', margin: '8px 0 10px' }}>上のまとめを、リンクにして送れる。なまえは、入れなくてもいい。きろくは、この端末と、送ったリンクの中にしかない。</p>
                        <input data-report-name value={name} onChange={e => setName(e.target.value.slice(0, 20))} placeholder="よび名(なくてもいい)" style={{ width: '100%', boxSizing: 'border-box', borderRadius: 10, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(0,0,0,.35)', color: '#fff', fontSize: 15, padding: '10px 12px' }} />
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                            <a data-act="report-line" href={`https://line.me/R/share?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noreferrer" onClick={() => countStep('report_line')} style={{ ...btn, border: 'none', background: '#06C755', color: '#fff' }}>LINEで送る</a>
                            <button data-act="report-sheet" onClick={() => { countStep('report_sheet'); navigator.share?.({ title: 'WORD DUEL KIDS', text, url }).catch(() => { /* やめた */ }); }} style={btn}>ほかで送る</button>
                            <button data-act="report-copy" onClick={() => { countStep('report_copy'); navigator.clipboard?.writeText(url).then(() => setCopied(true)).catch(() => { /* できない端末 */ }); }} style={btn}>{copied ? 'コピーした' : 'リンクをコピー'}</button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
                            <div style={{ background: '#fff', padding: 8, borderRadius: 10 }}><QRCodeSVG data-report-qr value={url || ' '} size={104} /></div>
                            <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.7)', lineHeight: 1.7 }}>となりにいるなら、先生のスマホで読んでもらう。</div>
                        </div>
                    </div>
                )}
                {sent && (
                    <div style={{ ...card, fontSize: 12.5, lineHeight: 1.8, color: 'rgba(255,255,255,.7)' }}>
                        このページは、生徒の端末が作ったリンクの中身を表示しています。サーバーには記録を預かっていません。新しい記録を見るには、もう一度送ってもらってください。
                    </div>
                )}
            </div>
        </div>
    );
}
