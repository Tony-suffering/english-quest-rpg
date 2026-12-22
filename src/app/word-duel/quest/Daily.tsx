'use client';
/**
 * 今日の依頼と宝箱(2026-12-09 本人「ゲームをおもしろくしてよりアディクティブに」)
 *
 * 毎日3つの依頼(日付で決まる。全員同じ日は同じ依頼)。1つ果たすごとに 木の宝箱、3つ全部で 金の宝箱 がもう1つ。
 * 宝箱の中身は開けるまで分からない(当たりの幅がある方が、また開けたくなる):
 *   経験(小・中・大) / 色違いの香り(次の野生が必ず色違い) / 出会いの羽(次の野生が まだ図鑑にいない子)
 * 香りと羽は Quest の野生の出方が読む(takeCharm)。
 */
import { useEffect, useState } from 'react';

export type DailyKind = 'win' | 'right' | 'fresh' | 'book' | 'catch';
type Mission = { id: string; kind: DailyKind; n: number; t: string };
const POOL: Mission[] = [
    { id: 'win3', kind: 'win', n: 3, t: '野生か相手に 3回勝つ' },
    { id: 'win5', kind: 'win', n: 5, t: '戦いに 5回勝つ' },
    { id: 'right12', kind: 'right', n: 12, t: '戦いで 言葉を12回当てる' },
    { id: 'right20', kind: 'right', n: 20, t: '戦いで 言葉を20回当てる' },
    { id: 'fresh3', kind: 'fresh', n: 3, t: '新しい言葉を 3つ手に入れる' },
    { id: 'fresh5', kind: 'fresh', n: 5, t: '新しい言葉を 5つ手に入れる' },
    { id: 'book20', kind: 'book', n: 20, t: '単語帳を 20枚めくる' },
    { id: 'book40', kind: 'book', n: 40, t: '単語帳を 40枚めくる' },
    { id: 'catch1', kind: 'catch', n: 1, t: '仲間を 1体ふやす' },
];
export type Reward = { k: 'xp'; xp: number; t: string; tier: 1 | 2 | 3 } | { k: 'shiny' | 'rare'; t: string; tier: 3 };
type Store = { day: number; ids: string[]; prog: Record<string, number>; open: string[]; gold: boolean; charm: { shiny: number; rare: number }; last?: Reward[] };
const KEY = 'duel:daily:v1';
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
// 日付から決まる乱数(同じ日は同じ依頼)
const seeded = (seed: number) => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pickMissions = (day: number): string[] => {
    const r = seeded(day * 7919 + 13), kinds = new Set<DailyKind>(), out: string[] = [];
    const order = POOL.map(m => ({ m, v: r() })).sort((a, b) => a.v - b.v).map(o => o.m);
    for (const m of order) { if (kinds.has(m.kind)) continue; kinds.add(m.kind); out.push(m.id); if (out.length >= 3) break; }
    return out;
};
const read = (): Store => {
    const d = today();
    let s: Store | null = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* 読めなければ作り直す */ }
    const charm = s?.charm || { shiny: 0, rare: 0 };   // 香りと羽は日をまたいで残る
    if (!s || s.day !== d) s = { day: d, ids: pickMissions(d), prog: {}, open: [], gold: false, charm };
    return s;
};
const write = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できなくても遊べる */ } };
export const missionOf = (id: string) => POOL.find(m => m.id === id)!;

/** 依頼を進める。今回で果たした依頼の文を返す(野原に出す) */
export const dailyAdd = (kind: DailyKind, n = 1): string[] => {
    if (n <= 0) return [];
    const s = read(), done: string[] = [];
    for (const id of s.ids) {
        const m = missionOf(id); if (m.kind !== kind) continue;
        const was = s.prog[id] || 0; if (was >= m.n) continue;
        s.prog[id] = Math.min(m.n, was + n);
        if (s.prog[id] >= m.n) done.push(m.t);
    }
    write(s);
    if (done.length && typeof window !== 'undefined') window.dispatchEvent(new Event('duel-daily'));
    return done;
};
/** 開けていない宝箱の数 */
export const chestsWaiting = () => {
    const s = read();
    const ready = s.ids.filter(id => (s.prog[id] || 0) >= missionOf(id).n && !s.open.includes(id)).length;
    const all = s.ids.every(id => (s.prog[id] || 0) >= missionOf(id).n);
    return ready + (all && !s.gold ? 1 : 0);
};
/** 野生が出るとき: 香り・羽を1つ使う */
export const takeCharm = (k: 'shiny' | 'rare'): boolean => {
    const s = read(); if ((s.charm[k] || 0) <= 0) return false;
    s.charm[k]--; write(s); return true;
};
export const charms = () => read().charm;

const roll = (gold: boolean): Reward => {
    const r = Math.random();
    if (gold) {
        if (r < .35) return { k: 'shiny', t: '色違いの香り', tier: 3 };
        if (r < .7) return { k: 'rare', t: '出会いの羽', tier: 3 };
        return { k: 'xp', xp: 300, t: '経験 +300', tier: 3 };
    }
    if (r < .5) return { k: 'xp', xp: 60, t: '経験 +60', tier: 1 };
    if (r < .78) return { k: 'xp', xp: 150, t: '経験 +150', tier: 2 };
    if (r < .9) return { k: 'rare', t: '出会いの羽', tier: 3 };
    return { k: 'shiny', t: '色違いの香り', tier: 3 };
};
const TIER_C = ['', '#C9A46A', '#7DD3FC', '#F6C85F'];
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';

/** 野原の小さな札(依頼の進みと、開けられる宝箱の数) */
export function DailyChip({ onOpen }: { onOpen: () => void }) {
    const [, tick] = useState(0);
    useEffect(() => { const h = () => tick(t => t + 1); window.addEventListener('duel-daily', h); window.addEventListener('focus', h); return () => { window.removeEventListener('duel-daily', h); window.removeEventListener('focus', h); }; }, []);
    const s = read(), done = s.ids.filter(id => (s.prog[id] || 0) >= missionOf(id).n).length, wait = chestsWaiting();
    return (
        <button data-daily-open onClick={onOpen} style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 46, padding: '5px 12px 5px 8px', borderRadius: 14, border: `1.5px solid ${wait ? GOLD : 'rgba(255,246,200,.35)'}`, background: wait ? 'linear-gradient(180deg, #6B4A12, #3A2708)' : 'rgba(11,9,7,.82)', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', boxShadow: wait ? `0 0 14px rgba(246,200,95,.6)` : '0 4px 10px rgba(0,0,0,.4)', animation: wait ? 'dl-pulse 1.4s ease-in-out infinite' : undefined }}>
            <Chest gold={done === 3} size={26} shut />
            <span style={{ textAlign: 'left', lineHeight: 1.15 }}>
                <span style={{ display: 'block', fontSize: 10.5, fontWeight: 900, color: GOLD }}>今日の依頼 {done}/3</span>
                <span style={{ display: 'block', fontSize: 9.5, fontWeight: 800, color: wait ? '#FFF6C8' : '#C9BB94' }}>{wait ? `宝箱 ${wait}個 あけられる` : 'こなすと宝箱'}</span>
            </span>
            <style>{`@keyframes dl-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }`}</style>
        </button>
    );
}

/** 宝箱の絵(CSS だけで描く) */
function Chest({ gold, size, shut, shake }: { gold?: boolean; size: number; shut?: boolean; shake?: boolean }) {
    const body = gold ? 'linear-gradient(180deg, #F8E3A1, #C99A1E 55%, #8A6510)' : 'linear-gradient(180deg, #A66A35, #6E4220 60%, #4A2C14)';
    const band = gold ? '#FFF6C8' : '#D9B26A';
    return (
        <span style={{ position: 'relative', display: 'inline-block', width: size, height: size * .8, flex: 'none', animation: shake ? 'dl-shake .5s ease-in-out infinite' : undefined }}>
            <span style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '42%', borderRadius: `${size * .2}px ${size * .2}px 2px 2px`, background: body, border: `1px solid rgba(0,0,0,.5)`, transformOrigin: '50% 100%', transform: shut ? undefined : 'rotateX(70deg)' }} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: '40%', bottom: 0, borderRadius: 2, background: body, border: '1px solid rgba(0,0,0,.5)' }} />
            <span style={{ position: 'absolute', left: '44%', width: '12%', top: '30%', height: '30%', borderRadius: 2, background: band, boxShadow: '0 0 0 1px rgba(0,0,0,.4)' }} />
            <span style={{ position: 'absolute', left: '12%', width: '8%', top: 0, bottom: 0, background: band, opacity: .55 }} />
            <span style={{ position: 'absolute', right: '12%', width: '8%', top: 0, bottom: 0, background: band, opacity: .55 }} />
        </span>
    );
}

/** 依頼の一覧と、宝箱をあける場面 */
export default function Daily({ onClose, onReward, sfx }: { onClose: () => void; onReward: (r: Reward) => void; sfx: (n: string) => void }) {
    const [s, setS] = useState<Store>(() => read());
    const [opening, setOpening] = useState<{ gold: boolean; stage: 'shake' | 'open'; r: Reward } | null>(null);
    const allDone = s.ids.every(id => (s.prog[id] || 0) >= missionOf(id).n);
    const open = (id: string | 'gold') => {
        if (opening) return;
        const gold = id === 'gold', r = roll(gold), n = read();
        if (n.day !== s.day) { setS(n); return; }
        if (gold) { if (n.gold) return; n.gold = true; } else { if (n.open.includes(id)) return; n.open.push(id); }
        if (r.k === 'shiny') n.charm.shiny = (n.charm.shiny || 0) + 1;
        if (r.k === 'rare') n.charm.rare = (n.charm.rare || 0) + 1;
        write(n); setS(n); onReward(r);
        sfx('draw'); setOpening({ gold, stage: 'shake', r });
        window.setTimeout(() => { setOpening(o => o && { ...o, stage: 'open' }); sfx(r.tier === 3 ? 'win' : 'strike'); window.dispatchEvent(new Event('duel-daily')); }, 1100);
    };
    const left = (() => { const now = Date.now() + 9 * 3600e3, end = (Math.floor(now / 864e5) + 1) * 864e5; const m = Math.floor((end - now) / 6e4); return `${Math.floor(m / 60)}時間${m % 60}分`; })();
    return (
        <div data-daily onClick={() => !opening && onClose()} style={{ position: 'fixed', inset: 0, zIndex: 890, background: 'rgba(6,5,4,.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, borderRadius: 18, padding: '14px 14px 16px', background: 'linear-gradient(180deg, #2A2013, #120E08)', border: `2px solid ${GOLD}`, color: '#FFF8E2', boxShadow: '0 20px 50px rgba(0,0,0,.7)', animation: 'dl-in .25s both' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 3, color: GOLD }}>今日の依頼</div>
                    <div style={{ fontSize: 11, color: '#C9BB94' }}>入れかわりまで {left}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                    {s.ids.map(id => {
                        const m = missionOf(id), p = s.prog[id] || 0, ok = p >= m.n, opened = s.open.includes(id);
                        return <div key={id} data-daily-m={id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 12, border: `1px solid ${ok ? 'rgba(74,222,128,.5)' : 'rgba(255,246,200,.18)'}`, background: 'rgba(11,9,7,.7)' }}>
                            <span style={{ flex: 1, minWidth: 0 }}>
                                <span style={{ display: 'block', fontSize: 13.5, fontWeight: 800, color: ok ? '#BBF7D0' : '#FFF8E2' }}>{m.t}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                    <span style={{ flex: 1, height: 5, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}><span style={{ display: 'block', width: `${(p / m.n) * 100}%`, height: '100%', background: ok ? '#4ADE80' : GOLD }} /></span>
                                    <span style={{ fontSize: 11, fontFamily: 'Arial, sans-serif', color: '#E8D9A8' }}>{p}/{m.n}</span>
                                </span>
                            </span>
                            {ok && !opened ? <button data-daily-chest={id} onClick={() => open(id)} style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '5px 8px', borderRadius: 10, border: `2px solid ${GOLD}`, background: 'linear-gradient(180deg, #6B4A12, #3A2708)', color: GOLD, fontFamily: 'inherit', fontWeight: 900, fontSize: 10.5, cursor: 'pointer', animation: 'dl-pulse 1.2s ease-in-out infinite' }}><Chest size={30} shut />あける</button>
                                : <span style={{ flex: 'none', width: 52, textAlign: 'center', opacity: opened ? .35 : .55 }}><Chest size={28} shut={!opened} /><span style={{ display: 'block', fontSize: 9.5, color: '#9C9072' }}>{opened ? 'あけた' : ''}</span></span>}
                        </div>;
                    })}
                </div>
                {/* 3つ全部で金の宝箱 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, padding: '10px 10px', borderRadius: 12, border: `1px dashed ${allDone && !s.gold ? GOLD : 'rgba(255,246,200,.25)'}`, background: allDone && !s.gold ? 'rgba(120,90,20,.35)' : 'transparent' }}>
                    <span style={{ flex: 1, fontSize: 12.5, lineHeight: 1.5, color: '#E8D9A8' }}><b style={{ color: GOLD }}>3つ全部</b>で 金の宝箱。中身は 色違いの香り・出会いの羽・経験 +300 のどれか</span>
                    {allDone && !s.gold ? <button data-daily-chest="gold" onClick={() => open('gold')} style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '6px 9px', borderRadius: 10, border: `2px solid ${GOLD}`, background: 'linear-gradient(180deg, #8A6510, #4A3208)', color: '#FFF6C8', fontFamily: 'inherit', fontWeight: 900, fontSize: 10.5, cursor: 'pointer', animation: 'dl-pulse 1s ease-in-out infinite', boxShadow: `0 0 16px ${GOLD}` }}><Chest gold size={34} shut />あける</button>
                        : <span style={{ flex: 'none', opacity: s.gold ? .35 : .5 }}><Chest gold size={34} shut={!s.gold} /></span>}
                </div>
                {(s.charm.shiny > 0 || s.charm.rare > 0) && <div style={{ marginTop: 10, fontSize: 12, color: '#E8D9A8', textAlign: 'center' }}>持っている: {s.charm.shiny > 0 ? `色違いの香り ${s.charm.shiny} ` : ''}{s.charm.rare > 0 ? `出会いの羽 ${s.charm.rare}` : ''} ・ 次に野生が出たときに効く</div>}
                <button onClick={onClose} disabled={!!opening} style={{ display: 'block', width: '100%', marginTop: 12, minHeight: 46, borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(11,9,7,.6)', color: '#FFF8E2', fontFamily: 'inherit', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>野原へ</button>
            </div>
            {/* 宝箱をあける */}
            {opening && <div data-daily-reveal onClick={() => opening.stage === 'open' && setOpening(null)} style={{ position: 'fixed', inset: 0, zIndex: 891, background: 'rgba(0,0,0,.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, cursor: opening.stage === 'open' ? 'pointer' : 'default' }}>
                {opening.stage === 'open' && <span style={{ position: 'absolute', width: 320, height: 320, borderRadius: '50%', background: `radial-gradient(circle, ${TIER_C[opening.r.tier]}AA 0%, transparent 65%)`, animation: 'dl-burst .6s ease-out both' }} />}
                <Chest gold={opening.gold} size={120} shut={opening.stage === 'shake'} shake={opening.stage === 'shake'} />
                {opening.stage === 'open' && <div style={{ position: 'relative', textAlign: 'center', animation: 'dl-pop .4s cubic-bezier(.2,1.5,.4,1) both' }}>
                    <div style={{ fontSize: 11, letterSpacing: 4, fontWeight: 900, color: TIER_C[opening.r.tier] }}>{opening.r.tier === 3 ? 'RARE' : opening.r.tier === 2 ? 'GOOD' : 'GET'}</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, color: '#FFFDF2', textShadow: `0 0 18px ${TIER_C[opening.r.tier]}` }}>{opening.r.t}</div>
                    <div style={{ fontSize: 12.5, color: '#E8D9A8', marginTop: 6 }}>{opening.r.k === 'shiny' ? '次に出会う野生が 必ず色違いになる' : opening.r.k === 'rare' ? '次に出会う野生が まだ図鑑にいない子になる' : '相棒の経験に入った'}</div>
                    <div style={{ fontSize: 11, color: '#9C9072', marginTop: 12 }}>押して閉じる</div>
                </div>}
            </div>}
            <style>{`
@keyframes dl-in { 0% { opacity: 0; transform: translateY(16px) scale(.97); } 100% { opacity: 1; transform: none; } }
@keyframes dl-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
@keyframes dl-shake { 0%,100% { transform: rotate(0); } 20% { transform: rotate(-8deg) translateY(-3px); } 40% { transform: rotate(7deg); } 60% { transform: rotate(-5deg) translateY(-2px); } 80% { transform: rotate(4deg); } }
@keyframes dl-burst { 0% { transform: scale(.2); opacity: 0; } 60% { opacity: 1; } 100% { transform: scale(1); opacity: .9; } }
@keyframes dl-pop { 0% { transform: scale(.4); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
`}</style>
        </div>
    );
}
