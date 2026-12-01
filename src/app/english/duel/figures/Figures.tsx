'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FIGURES } from '../DuelFigure';

/**
 * フィギュアの棚。像は3体(主人公・グレイ・インク)。糸の数で並ぶ(0 / 10 / 30)。
 * 3D の画面は、選んだ1体ぶんだけ作る(スマホで重くしないため)。棚の小さい絵は、ただの絵。
 */
const Figure = dynamic(() => import('../DuelFigure'), { ssr: false });
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const NEED: Record<string, number> = { you: 0, gray: 10, ink: 30 };
const POSES: [string, string][] = [['Combat_Stance', '構え'], ['Punch_Combo', '攻撃'], ['Victory_Cheer', '勝ち'], ['Run_02', '走る']];
const PACK_ID = 'toeic-500';

export default function Figures() {
    const [threads, setThreads] = useState(0);
    const [sel, setSel] = useState('you');
    const [pose, setPose] = useState('Combat_Stance');
    useEffect(() => {
        // 糸の数(正解の印が1つ以上ある言葉の数)。端末の中の記録から数える
        try {
            const p = JSON.parse(localStorage.getItem(`duel:progress:v1:${PACK_ID}`) || 'null') as { words?: Record<string, { ok?: string[] }> } | null;
            setThreads(Object.values(p?.words || {}).filter(w => (w.ok?.length || 0) >= 1).length);
        } catch { /* 記録が無い */ }
    }, []);
    const open = (k: string) => threads >= NEED[k];
    const chip = (on: boolean): React.CSSProperties => ({ border: `1.5px solid ${on ? GOLD : 'rgba(255,255,255,.3)'}`, background: on ? 'rgba(246,200,95,.2)' : 'transparent', color: on ? '#FFF6C8' : 'rgba(255,255,255,.8)', fontWeight: 800, fontSize: 14, borderRadius: 999, padding: '8px 16px', cursor: 'pointer' });
    return (
        <div data-figures style={{ position: 'fixed', inset: 0, zIndex: 100000, overflowY: 'auto', background: 'radial-gradient(circle at 50% 30%, #2B3A6B 0%, #101632 55%, #05040A 100%)', color: '#fff', fontFamily: '"Hiragino Sans", "Yu Gothic", system-ui, sans-serif' }}>
            <div style={{ maxWidth: 620, margin: '0 auto', padding: '18px 16px 40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <a href="/english/duel" style={{ color: 'rgba(255,255,255,.7)', fontSize: 13, textDecoration: 'none' }}>‹ ゲームへ</a>
                    <div style={{ fontFamily: serif, fontWeight: 900, letterSpacing: 4, color: GOLD, fontSize: 14 }}>WORD DUEL</div>
                </div>
                <h1 style={{ fontFamily: serif, fontSize: 26, margin: '16px 0 2px', color: '#FFF6C8', textAlign: 'center' }}>フィギュアの棚</h1>
                <div style={{ textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,.7)' }}>糸 <span data-threads>{threads}</span> 本。指で回せる。</div>

                {/* 選んだ1体 */}
                <div style={{ position: 'relative', height: 'min(56vh, 460px)', marginTop: 8 }}>
                    <div style={{ position: 'absolute', left: '50%', bottom: '4%', width: '70%', height: '22%', transform: 'translateX(-50%)', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(246,200,95,.35), rgba(246,200,95,0) 70%)', pointerEvents: 'none' }} />
                    <Figure key={sel} file={FIGURES[sel].file} pose={pose} style={{ position: 'absolute', inset: 0 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={FIGURES[sel].thumb} alt="" style={{ position: 'absolute', left: '50%', top: '6%', height: '88%', transform: 'translateX(-50%)', opacity: 0.35 }} />
                    </Figure>
                </div>
                <div style={{ textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 22, color: '#FFF6C8' }}>{FIGURES[sel].name[0]}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    {POSES.map(([k, t]) => <button key={k} data-pose={k} onClick={() => setPose(k)} style={chip(pose === k)}>{t}</button>)}
                </div>

                {/* 棚 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 24 }}>
                    {Object.keys(FIGURES).map(k => {
                        const ok = open(k);
                        return (
                            <button key={k} data-figure-key={k} data-open={ok ? '1' : '0'} disabled={!ok} onClick={() => { setSel(k); setPose('Combat_Stance'); }}
                                style={{ border: `2px solid ${sel === k ? GOLD : 'rgba(255,255,255,.22)'}`, borderRadius: 16, padding: '10px 6px 8px', background: sel === k ? 'rgba(246,200,95,.12)' : 'rgba(255,255,255,.04)', cursor: ok ? 'pointer' : 'default', color: '#fff' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                {ok ? <img src={FIGURES[k].thumb} alt="" style={{ height: 120, maxWidth: '100%', objectFit: 'contain', borderRadius: 8 }} /> : <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontSize: 54, color: 'rgba(255,255,255,.22)' }}>？</div>}
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 15, marginTop: 4, color: ok ? '#FFF6C8' : 'rgba(255,255,255,.55)' }}>{ok ? FIGURES[k].name[0] : '？'}</div>
                                {!ok && <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.6)', marginTop: 2 }}>糸 {NEED[k]} 本で並ぶ</div>}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
