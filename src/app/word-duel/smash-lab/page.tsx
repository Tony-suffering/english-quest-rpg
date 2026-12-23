'use client';

/** 壊す壁を1つずつ試すページ(2026-12-23)。/word-duel/smash-lab?kind=ice。旅の中身には つながっていない */
import { useEffect, useState } from 'react';
import Smash, { type SmashKind, type SmashResult } from '../quest/Smash';

const ROWS: { kind?: SmashKind; tone?: string; name: string; word: string; color: string; foe: string }[] = [
    { kind: 'rock', name: '岩盤', word: 'renovate', color: '#FF8A3D', foe: 'm010' },
    { kind: 'rock', tone: 'cave', name: '洞窟の岩', word: 'invoice', color: '#7CC8FF', foe: 'm011' },
    { kind: 'ice', name: '氷', word: 'postpone', color: '#FF7A4D', foe: 'm011' },
    { kind: 'paper', name: '白紙団の封', word: 'approve', color: '#FFB03A', foe: 'm016' },
    { kind: 'glass', name: '星空のガラス', word: 'inspect', color: '#8FA8FF', foe: 'm004' },
    { name: 'おまかせ(前と違う壁)', word: 'deadline', color: '#7BE0A2', foe: 'm010' },
];

export default function SmashLab() {
    const [on, setOn] = useState<number | null>(null), [auto, setAuto] = useState(false), [last, setLast] = useState<SmashResult | null>(null), [run, setRun] = useState(0);
    const start = (i: number) => { setLast(null); setRun(r => r + 1); setOn(i); };
    useEffect(() => { const i = ROWS.findIndex(r => r.kind === new URLSearchParams(location.search).get('kind')); if (i >= 0) start(i); }, []);
    const r = on === null ? null : ROWS[on];
    return (
        <main style={{ position: 'fixed', inset: 0, background: '#14100C', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', display: 'grid', placeContent: 'center', gap: 10, padding: 20 }}>
            {ROWS.map((x, i) => <button key={x.name} data-lab={`${x.kind || 'any'}${x.tone ? '-' + x.tone : ''}`} onClick={() => start(i)} style={{ minWidth: 260, minHeight: 52, borderRadius: 14, border: `2px solid ${x.color}`, background: '#241A12', color: '#fff', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>{x.name}</button>)}
            <label style={{ fontSize: 14 }}><input data-lab-auto type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> 自動で壊す</label>
            {last && <div data-lab-done={JSON.stringify(last)} style={{ fontSize: 14 }}>強さ {last.k.toFixed(2)}{last.just ? ' ジャスト' : ''} / 石 {last.dug}</div>}
            {r && <div style={{ position: 'fixed', inset: 0, zIndex: 10 }}><Smash key={run} word={r.word} color={r.color} foe={`/monster/${r.foe}.webp`} kind={r.kind} tone={r.tone} auto={auto ? 1 : undefined} sfx={() => { /* 試すだけなので 旅の音は鳴らさない */ }} onDone={x => { setLast(x); setOn(null); }} /></div>}
        </main>
    );
}
