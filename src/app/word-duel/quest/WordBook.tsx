'use client';
/**
 * 単語帳の周回(2026-12-09 本人「みんな単語帳は好き。これだって990個の単語帳。単語帳の要素を入れたほうがいいのかな？」→「作り始めて」)
 *
 * 単語帳を本体に、ゲームをごほうびにする。
 *   - 990語を 500〜900 の5章に分け、赤シート式に速くめくる(1回20語)
 *   - 知ってる / 知らない を仕分ける。知らない語は戦いで「もう一度」として出る(Quest 側が progress の last=0 を見る)
 *   - 1枚ごとに相棒の経験 +4、章を1周すると +150。周回の数が章ごとに残る
 * 本の状態は BOOK_KEY に置く。ことばLv(覚えた語)は戦いで当てた語だけを数えるので、ここの 知ってる では増えない
 */
import { useEffect, useMemo, useRef, useState } from 'react';

export type BookWord = { i: string; w: string; j: string; b: number; p?: string; l?: string; lj?: string };
export type BookState = { m: Record<string, 0 | 1>; lap: Record<string, number>; done: Record<string, string[]> };
export const BOOK_KEY = 'duel:book:v1';
export const BOOK_XP = 4, LAP_XP = 150, RUN = 20;
export const readBook = (): BookState => {
    try { const o = JSON.parse(localStorage.getItem(BOOK_KEY) || 'null'); if (o && o.m) return { m: o.m || {}, lap: o.lap || {}, done: o.done || {} }; } catch { /* 読めなければ空 */ }
    return { m: {}, lap: {}, done: {} };
};
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const sh = <T,>(a: T[]) => a.map(x => ({ x, r: Math.random() })).sort((u, v) => u.r - v.r).map(u => u.x);

export type BookResult = { xp: number; known: string[]; unknown: string[]; lap: number | null; band: number };

export default function WordBook({ words, band, say, sfx, onDone, onClose, buddy }: {
    words: BookWord[]; band: number; buddy?: { img: string; name: string };
    say: (id: string) => void; sfx: (n: string) => void;
    onDone: (r: BookResult) => void; onClose: () => void;
}) {
    const start = useMemo(() => readBook(), []);
    // この回にめくる20語: この周でまだの語。前に 知らない にした語 → まだ見ていない語 の順
    const deck = useMemo(() => {
        const ch = words.filter(x => x.b === band);
        const done = new Set(start.done[band] || []);
        const rest = ch.filter(x => !done.has(x.i));
        const unk = sh(rest.filter(x => start.m[x.i] === 0)), unseen = sh(rest.filter(x => start.m[x.i] === undefined)), kn = sh(rest.filter(x => start.m[x.i] === 1));
        return [...unk, ...unseen, ...kn].slice(0, RUN);
    }, [words, band, start]);
    const chapter = words.filter(x => x.b === band).length;
    const [i, setI] = useState(0);
    const [face, setFace] = useState<'front' | 'known' | 'unknown'>('front');
    const known = useRef<string[]>([]), unknown = useRef<string[]>([]);
    const auto = useRef<number | null>(null);   // 知ってる のあと、少し見せて次へ
    const [end, setEnd] = useState<BookResult | null>(null);
    const x = deck[i];
    useEffect(() => { if (x && face === 'front') say(x.i); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps

    const save = (id: string, v: 0 | 1) => {
        const b = readBook();
        b.m[id] = v;
        const d = new Set(b.done[band] || []); d.add(id); b.done[band] = [...d];
        try { localStorage.setItem(BOOK_KEY, JSON.stringify(b)); } catch { /* 保存できなくても続く */ }
    };
    const finish = () => {
        const b = readBook();
        let lap: number | null = null;
        if ((b.done[band] || []).length >= chapter) { b.lap[band] = (b.lap[band] || 0) + 1; b.done[band] = []; lap = b.lap[band]; try { localStorage.setItem(BOOK_KEY, JSON.stringify(b)); } catch { /* 同上 */ } }
        const r: BookResult = { xp: (known.current.length + unknown.current.length) * BOOK_XP + (lap ? LAP_XP : 0), known: known.current, unknown: unknown.current, lap, band };
        sfx('win'); setEnd(r);
    };
    const next = () => { setFace('front'); if (i + 1 >= deck.length) finish(); else setI(i + 1); };
    const pick = (v: 0 | 1) => {
        if (!x) return;
        save(x.i, v);
        if (v) { known.current.push(x.i); setFace('known'); sfx('strike'); auto.current = window.setTimeout(() => { auto.current = null; next(); }, 750); }
        else { unknown.current.push(x.i); setFace('unknown'); say(x.i); }
    };
    // 知ってる と押したが、意味を見てちがった
    const wrongAfterAll = () => {
        if (!x) return;
        if (auto.current) { window.clearTimeout(auto.current); auto.current = null; }
        known.current = known.current.filter(id => id !== x.i); unknown.current.push(x.i); save(x.i, 0); setFace('unknown');
    };

    const b0 = readBook();
    const doneN = end ? (end.lap ? chapter : (b0.done[band] || []).length) : (start.done[band] || []).length + i;
    const lapNow = (b0.lap[band] || 0) + 1;
    const no = x ? words.filter(w => w.b === band).findIndex(w => w.i === x.i) + 1 : 0;
    const nx = deck[i + 1];
    const art = (id: string) => `/duel/art-s/card-${id}.webp`;
    // 例文の中の見出し語(活用形も)に印
    const mark = (line: string, w: string) => { const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return line.split(new RegExp('(' + esc + '\\w*)', 'i')).map((p, k) => k % 2 ? <b key={k} style={{ color: '#9A1B1B', textDecoration: 'underline', textUnderlineOffset: 3 }}>{p}</b> : <span key={k}>{p}</span>); };
    const wrap: React.CSSProperties = { position: 'fixed', inset: 0, zIndex: 900, background: 'radial-gradient(120% 80% at 50% 30%, #2A2013 0%, #120E08 60%, #070503 100%)', color: '#FFF8E2', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 14px 14px', boxSizing: 'border-box', overflowY: 'auto' };
    const stamp = (c: string, bg: string): React.CSSProperties => ({ flex: 1, minHeight: 56, borderRadius: 14, border: `2px solid ${c}`, background: bg, color: '#FFF8E2', fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 3, cursor: 'pointer', boxShadow: '0 6px 16px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.15)' });

    return (
        <div data-book style={wrap}>
            {/* 頭: 章・周・ページ */}
            <div style={{ width: '100%', maxWidth: 440, display: 'flex', alignItems: 'center', gap: 8 }}>
                <button data-book-close onClick={onClose} style={{ border: '1px solid rgba(255,246,200,.35)', background: 'rgba(11,9,7,.6)', color: '#FFF8E2', borderRadius: 99, padding: '5px 13px', fontFamily: 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>とじる</button>
                <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: 9.5, letterSpacing: 4, color: '#C9BB94' }}>WORD BOOK ・ TOEIC {band}</div>
                    <div style={{ fontFamily: serif, fontSize: 15, fontWeight: 900, letterSpacing: 3, color: GOLD }}>{band}章 ・ 第{lapNow}周</div>
                </div>
                <div style={{ minWidth: 58, textAlign: 'right', fontFamily: serif, fontSize: 12, color: '#E8D9A8' }}>{Math.min(doneN, chapter)}<span style={{ color: '#9C9072' }}>/{chapter}</span></div>
            </div>
            <div style={{ width: '100%', maxWidth: 440, height: 4, borderRadius: 99, background: 'rgba(255,255,255,.08)', margin: '7px 0 0', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, (doneN / chapter) * 100)}%`, height: '100%', background: `linear-gradient(90deg, #B8941E, ${GOLD})`, boxShadow: `0 0 8px ${GOLD}`, transition: 'width .3s' }} />
            </div>
            {/* この回の20粒 */}
            {!end && <div style={{ display: 'flex', gap: 3, margin: '7px 0 8px' }}>{deck.map((d, k) => <span key={d.i} style={{ width: 9, height: 4, borderRadius: 2, background: k < i ? (unknown.current.includes(d.i) ? '#F87171' : '#4ADE80') : k === i ? GOLD : 'rgba(255,255,255,.14)' }} />)}</div>}

            {!end && x && (
                <div style={{ width: '100%', maxWidth: 440, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, perspective: 1200 }}>
                    {/* 札: 上に絵、下に紙。めくると紙の面に意味と例文 */}
                    <div key={x.i + face} data-book-card={face} style={{ position: 'relative', borderRadius: 18, padding: 6, background: `linear-gradient(145deg, #F8E3A1, #B8941E 45%, #7A5C12 70%, #E9C873)`, boxShadow: `0 18px 40px rgba(0,0,0,.65), 0 0 0 1px rgba(0,0,0,.6)${face === 'known' ? ', 0 0 26px rgba(74,222,128,.55)' : face === 'unknown' ? ', 0 0 26px rgba(248,113,113,.5)' : ''}`, animation: face === 'front' ? 'bk-in .28s cubic-bezier(.2,1.3,.4,1) both' : 'bk-flip .38s cubic-bezier(.3,1.2,.5,1) both', transformStyle: 'preserve-3d' }}>
                        <div style={{ borderRadius: 13, overflow: 'hidden', background: '#F6EBCF' }}>
                            <div style={{ position: 'relative', height: face === 'unknown' ? 'min(26vh, 200px)' : 'min(40vh, 330px)', transition: 'height .3s', overflow: 'hidden', background: '#2A2013' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={art(x.i)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block' }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(10,7,3,.92) 100%)' }} />
                                <div style={{ position: 'absolute', top: 8, left: 10, fontFamily: serif, fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', textShadow: '0 1px 3px #000' }}>No.{String(no).padStart(3, '0')}</div>
                                {start.m[x.i] === 0 && <div style={{ position: 'absolute', top: 7, right: 9, padding: '2px 9px', borderRadius: 99, background: 'rgba(154,27,27,.9)', fontSize: 10.5, fontWeight: 900, letterSpacing: 1 }}>前回 知らない</div>}
                                <button onClick={() => say(x.i)} style={{ position: 'absolute', left: 0, right: 0, bottom: 8, border: 'none', background: 'none', cursor: 'pointer', textAlign: 'center' }}>
                                    <span style={{ display: 'block', fontFamily: serif, fontWeight: 900, fontSize: x.w.length > 14 ? 30 : x.w.length > 9 ? 36 : 42, lineHeight: 1.05, color: '#FFFDF2', textShadow: '0 2px 12px rgba(0,0,0,.95), 0 0 2px #000' }}>{x.w}</span>
                                    {x.p && <span style={{ display: 'inline-block', marginTop: 4, padding: '1px 8px', borderRadius: 99, border: '1px solid rgba(255,246,200,.5)', fontSize: 10.5, color: '#FFF6C8' }}>{x.p}</span>}
                                </button>
                            </div>
                            {/* 紙の面 */}
                            <div style={{ padding: face === 'front' ? '12px 14px' : '12px 14px 14px', color: '#2A1F08', background: 'linear-gradient(180deg, #F8EFD6, #EEDFB6)', minHeight: 64 }}>
                                {face === 'front' && <div style={{ textAlign: 'center', fontSize: 12.5, color: '#7A6A45', lineHeight: 1.6 }}>意味を思い浮かべてから押す<br /><span style={{ fontSize: 11 }}>単語を押すと 声</span></div>}
                                {face !== 'front' && <>
                                    <div style={{ textAlign: 'center', fontFamily: serif, fontSize: 21, fontWeight: 900, color: face === 'known' ? '#15803D' : '#9A1B1B', lineHeight: 1.3 }}>{x.j}</div>
                                    {face === 'unknown' && x.l && <div style={{ marginTop: 10, paddingTop: 9, borderTop: '1px dashed rgba(122,92,18,.45)' }}>
                                        <div style={{ fontFamily: serif, fontSize: 14.5, lineHeight: 1.5 }}>{mark(x.l, x.w)}</div>
                                        {x.lj && <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.55, color: '#6B5B38' }}>{x.lj}</div>}
                                    </div>}
                                </>}
                            </div>
                        </div>
                        {face === 'known' && <div style={{ position: 'absolute', right: 14, top: 14, transform: 'rotate(12deg)', padding: '4px 12px', border: '3px solid #16A34A', borderRadius: 8, color: '#16A34A', background: 'rgba(240,253,244,.9)', fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 3, animation: 'bk-stamp .3s both' }}>知ってる</div>}
                        {face === 'unknown' && <div style={{ position: 'absolute', right: 14, top: 14, transform: 'rotate(12deg)', padding: '4px 12px', border: '3px solid #B91C1C', borderRadius: 8, color: '#B91C1C', background: 'rgba(254,242,242,.92)', fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: 2, animation: 'bk-stamp .3s both' }}>覚える</div>}
                    </div>
                    {/* 相棒がそばで育つ */}
                    {buddy && <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: -4 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={buddy.img} alt="" width={34} height={34} style={{ width: 34, height: 34, objectFit: 'contain', animation: i > 0 && face === 'front' ? 'bk-hop .4s both' : undefined }} key={'b' + i} />
                        <span style={{ fontSize: 11.5, color: '#C9BB94' }}>{buddy.name} ・ この回 経験 +{(known.current.length + unknown.current.length) * BOOK_XP}</span>
                    </div>}
                    {face === 'front' && <div style={{ display: 'flex', gap: 10 }}>
                        <button data-book-no onClick={() => pick(0)} style={stamp('#DC2626', 'linear-gradient(180deg, #7F1D1D, #450A0A)')}>知らない</button>
                        <button data-book-yes onClick={() => pick(1)} style={stamp('#22C55E', 'linear-gradient(180deg, #166534, #052E16)')}>知ってる</button>
                    </div>}
                    {face === 'known' && <button data-book-oops onClick={wrongAfterAll} style={{ ...stamp('rgba(255,246,200,.35)', 'rgba(11,9,7,.6)'), flex: 'none', fontSize: 13.5, letterSpacing: 1, color: '#E8D9A8', fontFamily: 'inherit' }}>意味がちがった</button>}
                    {face === 'unknown' && <button data-book-next onClick={next} style={{ ...stamp(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)'), flex: 'none', color: '#2A1F08' }}>覚えた、次へ</button>}
                    {/* 次の絵を先に読む */}
                    {nx && <link rel="preload" as="image" href={art(nx.i)} />}
                </div>
            )}

            {!end && !x && (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontSize: 14, color: '#E8D9A8' }}>この章の語を読み込めなかった</div>
            )}

            {end && (
                <div data-book-end style={{ width: '100%', maxWidth: 440, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, textAlign: 'center', animation: 'bk-in .3s both' }}>
                    {end.lap && <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, color: GOLD, textShadow: `0 0 18px ${GOLD}` }}>{band}章 第{end.lap}周 完了</div>}
                    <div style={{ fontSize: 12, letterSpacing: 4, fontWeight: 900, color: GOLD }}>この回の{deck.length}枚</div>
                    {/* めくった札が並ぶ */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
                        {deck.map(d => { const ng = end.unknown.includes(d.i); return (
                            <div key={d.i} title={`${d.w} ${d.j}`} style={{ position: 'relative', borderRadius: 7, overflow: 'hidden', aspectRatio: '2 / 3', border: `2px solid ${ng ? '#F87171' : '#4ADE80'}`, opacity: ng ? 1 : .85 }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={art(d.i)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '8px 2px 2px', background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.9))', fontFamily: serif, fontSize: 9, fontWeight: 900, color: '#FFF8E2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.w}</span>
                            </div>
                        ); })}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 26 }}>
                        <div><div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 30, color: '#4ADE80' }}>{end.known.length}</div><div style={{ fontSize: 12, color: '#C9BB94' }}>知ってる</div></div>
                        <div><div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 30, color: '#F87171' }}>{end.unknown.length}</div><div style={{ fontSize: 12, color: '#C9BB94' }}>覚える</div></div>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 900 }}>{buddy ? `${buddy.name}の` : '相棒の'}経験 +{end.xp}{end.lap ? ` (1周のごほうび +${LAP_XP} を含む)` : ''}</div>
                    {end.unknown.length > 0 && <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8' }}>覚える {end.unknown.length}語は、野原の戦いで「もう一度」として出てくる。当てたら 覚えた語 になる</div>}
                    <button data-book-done onClick={() => onDone(end)} style={{ ...stamp(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)'), flex: 'none', marginTop: 4, color: '#2A1F08' }}>経験を受け取る</button>
                </div>
            )}
            <style>{`
@keyframes bk-in { 0% { opacity: 0; transform: translateX(40px) rotate(4deg) scale(.96); } 100% { opacity: 1; transform: none; } }
@keyframes bk-flip { 0% { transform: rotateY(90deg); } 100% { transform: rotateY(0); } }
@keyframes bk-stamp { 0% { opacity: 0; transform: rotate(12deg) scale(2.2); } 100% { opacity: 1; transform: rotate(12deg) scale(1); } }
@keyframes bk-hop { 0% { transform: translateY(0); } 40% { transform: translateY(-8px); } 100% { transform: translateY(0); } }
`}</style>
        </div>
    );
}
