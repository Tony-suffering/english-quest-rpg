'use client';
/**
 * WORD DUEL 開発室の外枠。左に部門の一覧(スマホでは上に横並び)、右に中身。
 * 本人が書きかえたもの(状態・優先度・指示・メモ・足した課題)は /duel-studio(D1)に置き、ここで1回読んで全ページに配る。
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEPTS, taskId, type Dept, type Pri, type Seat, type Status, type Task } from './studio';

export const INK = '#1c1917', SUB = '#78716c', LINE = '#e7e5e4', GOLD = '#B8941E', GOLD_L = '#D4AF37';
type Store = { data: Record<string, string>; ready: boolean; err: string; put: (k: string, v: string) => void };
const Ctx = createContext<Store>({ data: {}, ready: false, err: '', put: () => { /* 外枠の外では何もしない */ } });
export const useStore = () => useContext(Ctx);

export type Row = { id: string; t: string; p: Pri; s: Status; added: boolean; i: number };
/** 1席ぶんの課題(最初からある課題 + 本人が足した課題)に、本人が書きかえた状態と優先度を重ねる */
export function rowsOf(seat: Seat, data: Record<string, string>): Row[] {
    const base: Row[] = seat.tasks.map((x, i) => { const id = taskId(seat, i); return { id, t: x.t, p: (data[`p:${id}`] as Pri) || x.p, s: (data[`s:${id}`] as Status) || x.s || 'todo', added: false, i }; });
    let more: Task[] = [];
    try { more = JSON.parse(data[`a:${seat.id}`] || '[]') as Task[]; } catch { /* 壊れていたら無いものとして扱う */ }
    return [...base, ...more.map((x, i) => ({ id: `${seat.id}.x${i + 1}`, t: x.t, p: x.p || 'B', s: x.s || 'todo', added: true, i }))];
}
export const countOf = (dept: Dept, data: Record<string, string>) => {
    const rows = dept.seats.flatMap(s => rowsOf(s, data));
    const n = (f: (r: Row) => boolean) => rows.filter(f).length;
    return { all: rows.length, done: n(r => r.s === 'done'), check: n(r => r.s === 'check'), doing: n(r => r.s === 'doing'), hold: n(r => r.s === 'hold'), a: n(r => r.p === 'A' && r.s !== 'done') };
};

export default function Shell({ children }: { children: React.ReactNode }) {
    const path = usePathname() || '';
    const [data, setData] = useState<Record<string, string>>({}), [ready, setReady] = useState(false), [err, setErr] = useState('');
    useEffect(() => {
        fetch('/duel-studio', { cache: 'no-store' }).then(r => r.json()).then((d: { ok: boolean; rows?: { k: string; v: string }[] }) => {
            if (d.ok && d.rows) setData(Object.fromEntries(d.rows.map(r => [r.k, r.v]))); else setErr('保存した内容を読み込めませんでした。書きかえても残らないかもしれません。');
            setReady(true);
        }).catch(() => { setErr('保存した内容を読み込めませんでした。書きかえても残らないかもしれません。'); setReady(true); });
    }, []);
    const put = useCallback((k: string, v: string) => {
        setData(d => { const n = { ...d }; if (v) n[k] = v; else delete n[k]; return n; });
        fetch('/duel-studio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k, v }) })
            .then(r => r.json()).then((d: { ok: boolean }) => { if (!d.ok) setErr('保存できませんでした。少し待って、もう一度書きかえてください。'); else setErr(''); })
            .catch(() => setErr('保存できませんでした。通信を確かめてください。'));
    }, []);
    const store = useMemo(() => ({ data, ready, err, put }), [data, ready, err, put]);

    const item = (href: string, label: string, sub?: string, color?: string) => {
        const on = href === '/word-duel/admin' ? path === href : path.startsWith(href);
        return (
            <Link key={href} href={href} className="st-item" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, textDecoration: 'none', color: on ? INK : '#44403c', background: on ? '#FEF9E7' : 'transparent', border: `1px solid ${on ? GOLD_L : 'transparent'}`, fontSize: 13.5, fontWeight: on ? 800 : 600, whiteSpace: 'nowrap' }}>
                {color && <span style={{ width: 8, height: 8, borderRadius: 99, background: color, flex: 'none' }} />}
                <span style={{ flex: 1 }}>{label}</span>
                {sub && <span style={{ fontSize: 11, color: SUB, fontWeight: 600 }}>{sub}</span>}
            </Link>
        );
    };
    return (
        <Ctx.Provider value={store}>
            <style>{`
.st-wrap { display: grid; grid-template-columns: 248px minmax(0, 1fr); min-height: 100vh; background: #FAFAF9; color: ${INK}; font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif; }
.st-side { position: sticky; top: 0; align-self: start; height: 100vh; overflow-y: auto; padding: 18px 12px; border-right: 1px solid ${LINE}; background: #fff; box-sizing: border-box; }
.st-nav { display: grid; gap: 2px; }
.st-main { padding: 22px 26px 80px; min-width: 0; }
.st-h { font-size: 11px; letter-spacing: 2px; color: ${SUB}; font-weight: 800; margin: 16px 10px 6px; }
@media (max-width: 860px) {
  .st-wrap { display: block; }
  .st-side { position: sticky; top: 0; z-index: 20; height: auto; padding: 8px 8px; border-right: 0; border-bottom: 1px solid ${LINE}; overflow-x: auto; }
  .st-nav { display: flex; gap: 4px; }
  .st-h, .st-brand { display: none; }
  .st-main { padding: 14px 12px 80px; }
}
`}</style>
            <div className="st-wrap">
                <aside className="st-side">
                    <div className="st-brand" style={{ padding: '0 10px 10px' }}>
                        <div style={{ fontSize: 11, letterSpacing: 3, color: GOLD, fontWeight: 800 }}>WORD DUEL</div>
                        <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1 }}>開発室</div>
                        <div style={{ fontSize: 11.5, color: SUB, marginTop: 2 }}>総合ディレクター: 本人 ・ 10部門 100席</div>
                    </div>
                    <nav className="st-nav">
                        {item('/word-duel/admin', '現在地')}
                        {item('/word-duel/admin/board', '全体の表')}
                        {item('/word-duel/admin/policy', '方針と決まり')}
                        <div className="st-h">開く</div>
                        {item('/word-duel/quest', '旅')}
                        {item('/word-duel/run', '言葉の塔')}
                        {item('/english/duel', '本編')}
                        <div className="st-h">部門の台帳</div>
                        {DEPTS.map(x => { const c = countOf(x, data); return item(`/word-duel/admin/d/${x.id}`, x.name, c.check ? `確認 ${c.check}` : `${c.done}/${c.all}`, x.color); })}
                        <div className="st-h">検査の道具</div>
                        {item('/word-duel/admin/visitors', '遊んだ人の足あと')}
                        {item('/word-duel/admin/slot', 'スロットの試し打ち')}
                        {item('/word-duel/admin/sound', '音の試聴')}
                        {item('/word-duel/admin/art', '旅の絵')}
                        {item('/word-duel/admin/words', '用語の表')}
                        {item('/word-duel/admin/wordcheck', '単語の検査')}
                        {item('/word-duel/quest/fx', '演出を見る')}
                        {item('/word-duel/admin/gacha', 'ガチャ(試し引き)')}
                    </nav>
                </aside>
                <main className="st-main">
                    {err && <div style={{ margin: '0 0 12px', padding: '8px 12px', borderRadius: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: 13, fontWeight: 700 }}>{err}</div>}
                    {children}
                </main>
            </div>
        </Ctx.Provider>
    );
}
