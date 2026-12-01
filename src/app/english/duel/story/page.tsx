'use client';

/**
 * WORD DUEL の物語だけを、最初から最後まで見るページ。対戦しなくても全部見られる。
 * 本人(2026-12-01)「story だけ最初から最後までここでみれるようにして」
 *   - 順番: 幕開け → はじまり(第0話) → 第1話〜第14話(対戦の前・勝ったあと。糸の節目は、その本数になる所にはさむ) → その後(12場面)
 *   - 「最初から見る」は、ゲームと同じ会話の画面(StoryScene)で1場面ずつ流す。場面の題を押すと、その場面の文章がその場で開く(読むだけもできる)
 *   - どこまで見たかは端末に覚える(duel:storyview:v1)。ゲームの進み具合(見た場面の記録)には触らない
 * 台詞は src/data/english/duel-story.json(元は scripts/duel-story-v3.cjs)。iwasaki とトニオラボで同じファイルを置く。
 */

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import STORY from '@/data/english/duel-story.json';
import StoryScene, { type StoryCast, type StoryData } from '../StoryScene';

type Beat = { img: string; lines: [string, string][] };
type Raw = StoryData & { ep?: number };
const CAST = STORY.cast as unknown as StoryCast;
const SCENES = STORY.scenes as unknown as Raw[];
const BEATS = ((STORY as unknown as { opening?: { beats?: Beat[] } }).opening?.beats || []);
/** 話が始まる糸の本数(990本の物差し)。節目の場面を、その本数になる所にはさむのに使う */
const EP_AT = [0, 0, 20, 50, 90, 140, 200, 270, 350, 440, 530, 630, 730, 830, 989];
const msN = (id: string) => Number(id.replace('ms', ''));

type Item = { key: string; group: string; title: string; tag: string; scene?: Raw; beats?: Beat[]; n: number };
function build(): Item[] {
    const out: Item[] = [];
    if (BEATS.length) out.push({ key: 'opening', group: '幕開け', title: '幕開け', tag: '', beats: BEATS, n: 0 });
    const ms = SCENES.filter(s => s.when === 'milestone').sort((a, b) => msN(a.id) - msN(b.id));
    const main = SCENES.filter(s => s.when === 'sort' || s.when === 'before' || s.when === 'after');
    let mi = 0;
    for (const s of main) {
        const ep = s.ep ?? 0;
        // この話が始まる本数より手前の節目を、先にはさむ
        if (s.when === 'before') while (mi < ms.length && msN(ms[mi].id) <= EP_AT[ep]) { const m = ms[mi++]; out.push({ key: m.id, group: '本編', title: m.title[0], tag: '糸の節目', scene: m, n: msN(m.id) }); }
        out.push({ key: s.id, group: '本編', title: s.title[0], tag: s.when === 'sort' ? '' : s.when === 'before' ? '対戦の前' : '勝ったあと', scene: s, n: EP_AT[ep] || 0 });
    }
    while (mi < ms.length) { const m = ms[mi++]; out.push({ key: m.id, group: '本編', title: m.title[0], tag: '糸の節目', scene: m, n: msN(m.id) }); }
    for (const s of SCENES.filter(x => x.when === 'ext')) out.push({ key: s.id, group: 'その後', title: s.title[0], tag: '', scene: s, n: 990 });
    return out;
}

const KEY = 'duel:storyview:v1';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.92), rgba(20,14,4,0.96))', border: '1.5px solid #D4AF37', borderRadius: 14 };
const name = (w: string) => CAST[w]?.ja || '';

/** 幕開け(絵と語り)。画面を押すと次の行へ */
function OpeningPlay({ beats, onDone }: { beats: Beat[]; onDone: () => void }) {
    const [b, setB] = useState(0);
    const [i, setI] = useState(0);
    const next = () => { if (i + 1 < beats[b].lines.length) setI(i + 1); else if (b + 1 < beats.length) { setB(b + 1); setI(0); } else onDone(); };
    useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });
    return createPortal(
        <div data-story-opening onClick={next} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#000', cursor: 'pointer', overflow: 'hidden' }}>
            <div key={b} style={{ position: 'absolute', inset: 0, background: `#000 center / cover no-repeat url(/duel/opening/${beats[b].img}.webp)`, animation: 'sv-in .9s ease both' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.88) 100%)' }} />
            <div key={`${b}-${i}`} style={{ position: 'absolute', left: '50%', bottom: '9%', transform: 'translateX(-50%)', width: 'min(92vw, 900px)', textAlign: 'center', fontFamily: serif, fontWeight: 700, fontSize: 'clamp(18px, 3.2vw, 30px)', lineHeight: 1.7, color: '#FFFDF2', textShadow: '0 2px 10px #000', animation: 'sv-in .5s ease both' }}>{beats[b].lines[i][0]}</div>
            <button onClick={e => { e.stopPropagation(); onDone(); }} style={{ position: 'absolute', right: 14, top: 10, border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(0,0,0,0.45)', color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 800, borderRadius: 999, padding: '4px 12px', cursor: 'pointer' }}>飛ばす</button>
        </div>,
        document.body,
    );
}

export default function DuelStoryPage() {
    const items = useMemo(build, []);
    const [on, setOn] = useState(false);
    const [at, setAt] = useState<number | null>(null);          // いま流している場面(一覧の番号)。null = 一覧
    const [open, setOpen] = useState<Set<string>>(new Set());   // 文章を開いている場面
    const [seen, setSeen] = useState(0);                         // ここまで見た(次に見る番号)
    const [sound, setSound] = useState(false);
    useEffect(() => { setOn(true); try { setSeen(Math.min(items.length, Number(localStorage.getItem(KEY) || 0))); } catch { /* 保存できない端末 */ } }, [items.length]);
    const mark = (n: number) => { setSeen(s => { const v = Math.max(s, n); try { localStorage.setItem(KEY, String(v)); } catch { /* 同上 */ } return v; }); };
    const done = () => { if (at === null) return; mark(at + 1); if (at + 1 < items.length) setAt(at + 1); else setAt(null); };
    const toggle = (k: string) => setOpen(o => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
    const allOpen = open.size >= items.length;
    if (!on) return null;
    const cur = at !== null ? items[at] : null;
    const total = items.reduce((n, it) => n + (it.scene ? it.scene.lines.length : (it.beats || []).reduce((m, b) => m + b.lines.length, 0)), 0);
    const btn: React.CSSProperties = { ...plate, color: '#FFF2A8', fontWeight: 900, fontSize: 14, padding: '9px 16px', cursor: 'pointer' };

    return createPortal(
        <div id="duel-story-view" style={{ position: 'fixed', inset: 0, zIndex: 99999, overflowY: 'auto', color: '#fff', background: 'radial-gradient(ellipse at 50% 0%, #4a3812 0%, #1c1407 50%, #0c0803 100%)' }}>
            <style>{`@keyframes sv-in { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
            <div style={{ maxWidth: 860, margin: '0 auto', padding: '14px 16px 80px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <a href="/english/duel" style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 12, padding: '6px 12px', textDecoration: 'none' }}>‹ WORD DUEL</a>
                    <button onClick={() => setSound(s => !s)} style={{ ...plate, marginLeft: 'auto', color: sound ? '#A7F3D0' : 'rgba(255,242,168,0.7)', fontWeight: 800, fontSize: 12, padding: '6px 12px', cursor: 'pointer' }}>{sound ? '曲 入' : '曲 切'}</button>
                </div>
                <div style={{ marginTop: 18, textAlign: 'center' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 6, color: '#F6C85F' }}>WORD DUEL</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 7vw, 52px)', lineHeight: 1.15, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 3px 0 rgba(0,0,0,0.5))' }}>990の糸で紡ぐ物語</div>
                    <div style={{ marginTop: 6, fontSize: 13, color: '#D8CBA0' }}>{items.length} 場面・{total} 行。対戦しなくても、最初から最後まで見られる。</div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
                    <button data-story-play onClick={() => setAt(0)} style={{ border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontFamily: serif, fontWeight: 900, fontSize: 20, borderRadius: 14, padding: '12px 26px', cursor: 'pointer', boxShadow: '0 10px 28px rgba(0,0,0,0.55), 0 0 26px rgba(246,200,95,0.5)' }}>最初から見る</button>
                    {seen > 0 && seen < items.length && <button data-story-resume onClick={() => setAt(seen)} style={{ ...btn, fontSize: 16 }}>つづきから（{items[seen].title}）</button>}
                    <button data-story-openall onClick={() => setOpen(allOpen ? new Set() : new Set(items.map(i => i.key)))} style={{ ...btn, fontSize: 16 }}>{allOpen ? '文章を閉じる' : '全部を文章で読む'}</button>
                </div>

                {['幕開け', '本編', 'その後'].map(g => (
                    <div key={g} style={{ marginTop: 22 }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 3, color: '#F6C85F', borderBottom: '1px solid rgba(212,175,55,0.5)', paddingBottom: 4 }}>{g}</div>
                        {items.map((it, k) => it.group !== g ? null : (
                            <div key={it.key} data-story-item={it.key} style={{ ...plate, marginTop: 8, overflow: 'hidden', borderColor: k < seen ? 'rgba(212,175,55,0.45)' : '#D4AF37' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px' }}>
                                    <button onClick={() => toggle(it.key)} style={{ flex: 1, minWidth: 0, textAlign: 'left', border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', padding: 0 }}>
                                        <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, color: '#FFF6C8' }}>{it.title}</span>
                                        {it.tag && <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 900, color: '#2A1F08', background: it.tag === '糸の節目' ? '#A7F3D0' : '#F6C85F', borderRadius: 999, padding: '1px 8px', whiteSpace: 'nowrap' }}>{it.tag}</span>}
                                        <span style={{ marginLeft: 8, fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{it.scene ? it.scene.lines.length : (it.beats || []).reduce((m, b) => m + b.lines.length, 0)} 行{k < seen ? '・見た' : ''}</span>
                                    </button>
                                    <button data-story-watch={it.key} onClick={() => setAt(k)} style={{ border: '1.5px solid #D4AF37', background: 'rgba(246,200,95,0.14)', color: '#FFF2A8', fontWeight: 900, fontSize: 13, borderRadius: 10, padding: '6px 14px', cursor: 'pointer', flexShrink: 0 }}>見る</button>
                                </div>
                                {open.has(it.key) && (
                                    <div data-story-text style={{ padding: '4px 14px 14px', borderTop: '1px solid rgba(212,175,55,0.3)' }}>
                                        {it.beats?.map((b, bi) => <div key={bi} style={{ marginTop: 10 }}>{b.lines.map((l, li) => <p key={li} style={{ margin: '3px 0', fontSize: 15.5, lineHeight: 1.8, color: '#FFFDF2' }}>{l[0]}</p>)}</div>)}
                                        {it.scene?.lines.map((l, li) => (
                                            <p key={li} style={{ margin: '6px 0', fontSize: 15.5, lineHeight: 1.75, color: name(l.w) ? '#FFFDF2' : 'rgba(255,253,242,0.72)', fontStyle: name(l.w) ? 'normal' : 'italic' }}>
                                                {name(l.w) && <b style={{ display: 'inline-block', minWidth: 76, marginRight: 8, fontSize: 13, color: '#F6C85F' }}>{name(l.w)}</b>}{l.ja.replace('{n}', String(it.n))}
                                            </p>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {cur?.beats && <OpeningPlay key="opening" beats={cur.beats} onDone={done} />}
            {cur?.scene && <StoryScene key={cur.key} scene={cur.scene} cast={CAST} lang="ja" onDone={done} sound={sound} n={cur.n} />}
            {cur && at !== null && createPortal(
                <div style={{ position: 'fixed', left: '50%', top: 8, transform: 'translateX(-50%)', zIndex: 100002, display: 'flex', gap: 8, alignItems: 'center', whiteSpace: 'nowrap' }}>
                    <button data-story-list onClick={() => setAt(null)} style={{ border: '1px solid rgba(255,255,255,0.4)', background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 12, fontWeight: 800, borderRadius: 999, padding: '4px 12px', cursor: 'pointer' }}>‹ 一覧</button>
                    <span data-story-pos style={{ fontSize: 12, fontWeight: 800, color: 'rgba(255,255,255,0.75)', textShadow: '0 1px 3px #000' }}>{at + 1} / {items.length}　{cur.title}{cur.tag ? `（${cur.tag}）` : ''}</span>
                </div>,
                document.body,
            )}
        </div>,
        document.body,
    );
}
