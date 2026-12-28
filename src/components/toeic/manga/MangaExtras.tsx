'use client';

/**
 * 漫画「三時の町」の、見せ場の部品。
 * - Gag   : まちがえた返事が、その場で本当に起きる(Part 1/2 の選択肢の絵)
 * - Cut   : まちがえた時、横につく子が 画面を横切る
 * - Tick  : 当てた時、針が カチッ と進む
 * - Town  : 町の二百の窓。答えると一つずつ開く。目次を兼ねる
 * - Talk  : 解いた後の声。流れている語が光り、押した語から流れ、まねする間も空く
 * - Word  : 紙の言葉に触ると意味が出る(語注は解説編のもの)
 * - Resume: 間を空けて戻った時の、つづきの一枚
 */
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Gloss } from '@/data/english/toeic-types';
import { se, seOn, setSe, stopSound, voice } from './mangaSound';
import type { Chapter } from './script';
import css from './extras.module.css';

/** 紙の外、いちばん上の層に出す(紙は動くので、中に置くと一緒に切れる) */
function Over({ children }: { children: ReactNode }) {
    const r = document.querySelector('[data-mosi]');
    return r ? createPortal(<div onTouchStart={e => e.stopPropagation()}>{children}</div>, r) : null;
}

/** 解説の中の 【n】 を、押せる番号にする。押すと、その英文が出る */
export function Cited({ t, at }: { t: string; at?: Record<string, string> }) {
    const [o, setO] = useState<string | null>(null);
    return (
        <>
            {t.split(/【(\d+)】/).map((x, i) => (i % 2 ? (at?.[x] ? <button type="button" key={i} className={css.ref} aria-expanded={o === x} aria-label={`根拠の文 ${x}`} onClick={() => setO(v => (v === x ? null : x))}>{x}</button> : null) : x))}
            {o && at?.[o] && <q className={css.cite} lang="en">{at[o].replace(/§\d+§/g, '___')}</q>}
        </>
    );
}

/** 太い手描き風の擬音 */
export const Kana = ({ t, cls }: { t: string; cls?: string }) => <b className={`${css.kana} ${cls || ''}`} aria-hidden>{[...t].map((c, i) => <i key={i} style={{ '--i': i } as CSSProperties}>{c}</i>)}</b>;

/** まちがえた返事の絵と、同じ問いへのリンクを送る。送れない端末では、文とリンクを写す */
async function send(src: string, no: number, en: string): Promise<string> {
    const url = `https://www.toniolab.com/sanji?q=${no}&from=friend`, text = `「${en}」と返事したら、こうなった。あなたなら、何と返事する?`;
    try {
        if (navigator.share) {
            let files: File[] | undefined;
            try {
                const i = new Image(); i.src = src; await i.decode();
                const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d')!.drawImage(i, 0, 0);
                const b = await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/jpeg', 0.9)), f = b && [new File([b], `sanji-${no}.jpg`, { type: 'image/jpeg' })];
                if (f && navigator.canShare?.({ files: f })) files = f;
            } catch { /* 絵が作れなければ、文だけ */ }
            await navigator.share(files ? { files, text: `${text}\n${url}` } : { text, url }); return '';
        }
        await navigator.clipboard.writeText(`${text}\n${url}`); return 'リンクを 写した';
    } catch (e) { return (e as Error).name === 'AbortError' ? '' : '送れなかった'; }
}

const FALL = ['ズコッ', 'ガーン', 'シーン', 'ドテッ', 'ポカーン', 'ヒュー'];
export function Gag({ no, seed, pic, label, en, jp, why, src, onShare, onClose }: { src: string; onShare: () => void; no: number; seed: number; pic: ReactNode; label: string; en: string; jp?: string; why?: string; onClose: () => void }) {
    const go = useRef<HTMLButtonElement>(null), [said, setSaid] = useState('');
    useEffect(() => { go.current?.focus({ preventScroll: true }); }, []);
    return (
        <Over><div className={css.gag} role="dialog" aria-label="そう答えると、こうなる" onClick={onClose}>
            <div className={css.gagIn}>
                <p className={css.gagQ}><i>{label}</i><span lang="en">{en}</span></p>
                <div className={css.gagP}>{pic}<Kana t={FALL[(no + seed) % FALL.length]} cls={css.gagK} /></div>
                <div className={css.gagT}>{jp && <b>{jp}</b>}{why && <p>{why}</p>}<button ref={go} type="button" onClick={onClose}>もう一度、返事をする</button><button type="button" data-sub onClick={e => { e.stopPropagation(); onShare(); void send(src, no, en).then(setSaid); }}>{said || 'この返事を、友だちに 見せる'}</button></div>
            </div>
        </div></Over>
    );
}

export const Cut = ({ img, line }: { img: string; line: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <div className={css.cut} aria-hidden><div><img src={img} alt="" /><b>{line}</b></div></div>
);
export const Tick = () => <Kana t="カチッ" cls={css.tick} />;

// ---- 町の二百の窓 ----
const PARTS: Record<string, [number, number]> = { 1: [1, 6], 2: [7, 31], 3: [32, 70], 4: [71, 100], 5: [101, 130], 6: [131, 146], 7: [147, 200] };
export const partOf = (no: number) => Object.values(PARTS).find(([a, b]) => no >= a && no <= b)!;
export function Town({ chapters, sheet, tower, done, miss, now, curId, lastOpen, onOpen, onChapter, onClose }: {
    chapters: Chapter[]; sheet: string; tower: ReactNode; done: (n: number) => boolean; miss: (n: number) => boolean; now: number[]; curId?: string; lastOpen: boolean;
    onOpen: (n: number) => void; onChapter: (c: Chapter) => void; onClose: () => void;
}) {
    const [snd, setSnd] = useState(seOn), here = useRef<HTMLElement>(null), all = Array.from({ length: 200 }, (_, i) => i + 1).filter(done).length;
    useEffect(() => { here.current?.scrollIntoView({ block: 'center' }); }, []);
    return (
        <nav className={css.town} aria-label="目次">
            <div className={css.sky}>{tower}<div><b>{all === 200 ? '町は、動いている。' : all ? `${all}の窓が、開いた。` : '町は、まだ 止まっている。'}</b><small>{all === 200 ? '二百の窓が、ぜんぶ 開いた' : '返事をすると、その人の窓が 開く'}</small></div>
                <button type="button" onClick={onClose}>とじる</button></div>
            {chapters.map(c => {
                const r = PARTS[c.id], shut = c.id === '8' && !lastOpen;
                return (
                    <section key={c.id} ref={curId === c.id ? here : undefined} className={css.house} data-on={curId === c.id || undefined}>
                        <button type="button" className={css.plate} disabled={shut} onClick={() => onChapter(c)}><b>{shut ? '二百の返事が 届いてから' : c.title}</b><small>{c.time}{c.sub && `　${c.sub}`}</small></button>
                        {r && <ul>{Array.from({ length: r[1] - r[0] + 1 }, (_, i) => r[0] + i).map(n => (
                            <li key={n}><button type="button" data-open={done(n) || undefined} data-miss={(done(n) && miss(n)) || undefined} data-now={now.includes(n) || undefined} onClick={() => onOpen(n)} aria-label={`${n}番${done(n) ? ' 済み' : ''}`}
                                style={done(n) ? { backgroundImage: `url(${sheet})`, backgroundPosition: `${((n - 1) % 20) / 19 * 100}% ${Math.floor((n - 1) / 20) / 9 * 100}%` } : undefined}><small>{n}</small></button></li>
                        ))}</ul>}
                    </section>
                );
            })}
            <div className={css.ground}><button type="button" aria-pressed={snd} onClick={() => { setSe(!snd); setSnd(!snd); if (!snd) se.ok(); }}>{snd ? '紙と針の音を 消す' : '紙と針の音を 出す'}</button><a href="/english/toeic/10">冊子で解く</a></div>
        </nav>
    );
}

// ---- 声を、もう一度 ----
export type TalkRow = [string, string, string, number[], number];
export function Talk({ url, rows, title }: { url: string; rows: TalkRow[]; title: string }) {
    const [at, setAt] = useState<[number, number]>([-1, -1]), [on, setOn] = useState(false), [echo, setEcho] = useState(false), [jp, setJp] = useState(false), [slow, setSlow] = useState(voice.slow), [wait, setWait] = useState(0);
    const el = useRef<HTMLAudioElement | null>(null), raf = useRef(0), hold = useRef<ReturnType<typeof setTimeout>>(undefined), echoR = useRef(false), root = useRef<HTMLDivElement>(null);
    const stop = () => { cancelAnimationFrame(raf.current); clearTimeout(hold.current); if (el.current && voice.now === el.current) stopSound(); el.current = null; setOn(false); setWait(0); };
    useEffect(() => stop, []);
    const start = (r: number, w: number) => {
        stop(); stopSound();
        const a = new Audio(url); el.current = a; voice.now = a; a.playbackRate = voice.slow ? 0.85 : 1; setOn(true);
        let row = r, from = rows[r][3][w];
        /** その文の終わりの語(まねする時は、ここで止まる) */
        const stopAt = (i: number, t: number) => { const ws = rows[i][1].split(' '); let k = rows[i][3].findIndex((x, j) => x >= t - 0.05 && /[.?!]["”]?$/.test(ws[j]) && !/^(Mr|Ms|Dr)\.$/.test(ws[j])); if (k < 0) k = ws.length - 1; return k + 1 < ws.length ? rows[i][3][k + 1] - 0.04 : rows[i][4]; };
        let end = stopAt(r, from);
        const loop = () => {
            if (el.current !== a) return;
            const t = a.currentTime;
            while (row < rows.length - 1 && t >= rows[row + 1][3][0] - 0.05) row++;
            const k = rows[row][3].filter(x => x <= t + 0.04).length - 1;
            setAt(p => (p[0] === row && p[1] === k ? p : [row, k]));
            if (t >= rows[rows.length - 1][4]) { stop(); setAt([-1, -1]); return; }
            if (echoR.current && t >= end) {
                a.pause(); a.currentTime = end; { let q = 0, w = 0; rows.forEach((x, i) => x[3].forEach((y, j) => { if (y < end - 0.01) { q = i; w = j; } })); row = q; setAt([q, w]); } const gap = Math.max(1.6, (end - from) * 1.25); setWait(gap);
                hold.current = setTimeout(() => {
                    if (el.current !== a) return;
                    setWait(0); from = end; let n = row; if (from >= rows[row][4] - 0.06 && row < rows.length - 1) { n = row + 1; from = Math.max(from, rows[n][3][0]); }
                    end = stopAt(n, from); void a.play().catch(stop); raf.current = requestAnimationFrame(loop);
                }, gap * 1000);
                return;
            }
            if (!echoR.current) { from = t; end = stopAt(row, t); }
            raf.current = requestAnimationFrame(loop);
        };
        a.onloadedmetadata = () => { a.currentTime = Math.max(0, from - 0.06); a.play().then(() => { raf.current = requestAnimationFrame(loop); }).catch(stop); };
        a.onerror = stop; a.load();
    };
    useEffect(() => { if (on && at[0] >= 0) root.current?.querySelector(`[data-row="${at[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [at, on]);
    const who = [...new Set(rows.map(r => r[0]))];
    return (
        <div className={css.talk} ref={root}>
            <h3>{title}</h3>
            <div className={css.talkB}>
                <button type="button" data-main onClick={() => (on ? stop() : start(Math.max(0, at[0]), 0))}>{on ? '止める' : '流す'}</button>
                <button type="button" aria-pressed={echo} onClick={() => { echoR.current = !echo; setEcho(!echo); }}>まねする</button>
                <button type="button" aria-pressed={slow} onClick={() => { voice.slow = !slow; setSlow(!slow); if (el.current) el.current.playbackRate = !slow ? 0.85 : 1; }}>ゆっくり</button>
                <button type="button" aria-pressed={jp} onClick={() => setJp(!jp)}>日本語</button>
            </div>
            {rows.map((r, i) => (
                <div key={i} className={css.row} data-row={i} data-side={r[0] ? who.indexOf(r[0]) % 2 : 0} data-on={at[0] === i || undefined}>
                    <p lang="en">{r[1].split(' ').map((w, k) => <button type="button" key={k} data-w={at[0] === i && at[1] === k ? 1 : at[0] === i && k < at[1] ? 0 : undefined} onClick={() => start(i, k)}>{w}</button>)}</p>
                    {jp && <small>{r[2]}</small>}
                    {wait > 0 && at[0] === i && <span className={css.wait}><i style={{ animationDuration: `${wait}s` }} />きみの番</span>}
                </div>
            ))}
        </div>
    );
}

// ---- 紙の言葉に、触る ----
export interface Seen { w: string; m: string }
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 語注の見出しを、文の中の形(複数・過去など)にも当たる式にする */
function rx(w: string) {
    const t = w.replace(/\(.*?\)|〜|~|\.\.\./g, ' ').replace(/^(be|a|an|the|to)\s+/i, '').trim();
    if (!/^[A-Za-z]/.test(t)) return null;
    return new RegExp(`\\b${t.split(/\s+/).map(x => (x.length > 3 ? `${esc(x.replace(/(e|y)$/, ''))}[a-z]{0,4}` : esc(x))).join('\\s+')}\\b`, 'gi');
}
export function useWords(box: React.RefObject<HTMLElement | null>, gloss: Gloss[] | undefined, key: string, onSeen: (s: Seen) => void) {
    const [pop, setPop] = useState<{ g: Gloss; x: number; y: number; up: boolean } | null>(null);
    const top = useRef(0);
    const hits = useRef<{ node: Text; a: number; b: number; g: Gloss }[]>([]);
    useEffect(() => {
        const root = box.current; hits.current = [];
        const HL = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight, reg = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
        if (!root || !gloss?.length) return;
        const pats = gloss.map(g => [g, rx(g.w)] as const).filter(x => x[1]).sort((a, b) => b[0].w.length - a[0].w.length), used = new Set<Gloss>(), rs: Range[] = [];
        root.querySelectorAll('[data-paper]').forEach(p => {
            const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n: Node | null;
            while ((n = walk.nextNode())) {
                const s = n.nodeValue || ''; if (s.trim().length < 3) continue;
                for (const [g, r] of pats) {
                    if (used.has(g)) continue;
                    r!.lastIndex = 0; const m = r!.exec(s);
                    if (!m || hits.current.some(h => h.node === n && m.index < h.b && m.index + m[0].length > h.a)) continue;
                    used.add(g); hits.current.push({ node: n as Text, a: m.index, b: m.index + m[0].length, g });
                    const q = document.createRange(); q.setStart(n, m.index); q.setEnd(n, m.index + m[0].length); rs.push(q);
                }
            }
        });
        if (HL && reg) reg.set('mosi-word', new HL(...rs));
        return () => { reg?.delete('mosi-word'); };
    }, [box, gloss, key]);
    // 紙の外を触ったら しまう
    useEffect(() => {
        if (!pop) return;
        const f = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setPop(null); };
        document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f);
    }, [pop, box]);
    const tap = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('button,a')) { setPop(null); return; }
        const h = hits.current.find(h => {
            if (!h.node.isConnected) return false;
            const q = document.createRange(); q.setStart(h.node, h.a); q.setEnd(h.node, h.b);
            return [...q.getClientRects()].some(r => e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 5 && e.clientY < r.bottom + 5);
        });
        if (!h) { setPop(null); return; }
        top.current = box.current?.scrollTop || 0;
        const up = e.clientY > window.innerHeight * 0.4;
        setPop({ g: h.g, x: Math.min(window.innerWidth - 24, Math.max(24, e.clientX)), y: up ? e.clientY - 18 : e.clientY + 22, up }); onSeen({ w: h.g.w, m: h.g.m });
    };
    const bubble = pop && (
        <Over><div className={css.word} data-up={pop.up || undefined} style={{ top: pop.y, '--tx': `${pop.x}px` } as CSSProperties} role="status" onClick={() => setPop(null)}>
            <b lang="en">{pop.g.w}</b><span>{pop.g.m}</span>{pop.g.star && <small>{pop.g.star.replace(/^★\s*/, '')}</small>}
        </div></Over>
    );
    return { tap, bubble, close: () => { if (pop && Math.abs((box.current?.scrollTop || 0) - top.current) > 28) setPop(null); } };
}

/** 間を空けて戻った人へ */
export const Resume = ({ pic, tower, time, open, title, onGo, onTown }: { pic?: string; tower: ReactNode; time: string; open: number; title?: string; onGo: () => void; onTown: () => void }) => (
    <div className={css.resume}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {pic && <img src={pic} alt="" />}
        <div>{tower}<h2>町は、{time}で<br />待っていた。</h2><p>{open ? `${open}の窓が、開いている。つぎは「${title}」。` : `つぎは「${title}」。`}</p>
            <button type="button" data-main onClick={onGo}>つづきから</button><button type="button" onClick={onTown}>町を 見る</button></div>
    </div>
);
