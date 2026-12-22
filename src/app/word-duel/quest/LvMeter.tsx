'use client';
/**
 * 野原の上の「ことばLv」の帯。取り戻した言葉が10たまるごとに Lv が1つ上がる。
 * 本人 2026-12-18「このレベルが上がっていくのが快感なのに小さいし、なにをすればいいのかわからない」
 *   → 数字を大きく、あと何語かを文字で、野原に戻るたびに 前に見た所から伸びる。
 */
import { useEffect, useState } from 'react';

const GOLD = '#F6C85F';
const SEEN = 'duel:quest:lvseen:v1';
export const LVM_CSS = `
@keyframes lvm-bump { 0% { transform: scale(1); } 30% { transform: scale(1.7); color: #FFFFFF; } 100% { transform: scale(1); } }
@keyframes lvm-plus { 0% { opacity: 0; transform: translateY(8px) scale(.6); } 20% { opacity: 1; transform: translateY(0) scale(1.25); } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(-22px) scale(1); } }
@keyframes lvm-shine { from { transform: translateX(-120%); } to { transform: translateX(320%); } }
@keyframes lvm-flash { 0% { box-shadow: 0 0 0 0 rgba(246,200,95,.9); } 100% { box-shadow: 0 0 0 16px rgba(246,200,95,0); } }
`;

export function LvMeter({ all, lvOf, title, onOpen, score, onScore, day }: { all: number; lvOf: (n: number) => number; title: (lv: number) => string; onOpen: () => void; /** TOEIC の予想。thin = まだ材料が少ない */ score?: { total: number; thin: boolean; delta: number } | null; onScore?: () => void; /** きょうのノルマ: 新しく取り戻した数 / 目標 */ day?: { got: number; norm: number } }) {
    // 前に見た数から始めて、少し待ってから いまの数へ伸ばす
    const [n, setN] = useState(() => { try { const s = Number(sessionStorage.getItem(SEEN)); return Number.isFinite(s) && s > 0 && s <= all ? s : all; } catch { return all; } });
    const [plus, setPlus] = useState(0);
    useEffect(() => {
        if (n === all) { try { sessionStorage.setItem(SEEN, String(all)); } catch { /* 覚えられなくても続く */ } return; }
        if (n > all) { setN(all); return; }
        const t = window.setTimeout(() => { setPlus(all - n); setN(all); }, 650);
        return () => window.clearTimeout(t);
    }, [n, all]);
    const lv = lvOf(n), max = lv >= 100, into = max ? 10 : n % 10, left = 10 - into;
    return (
        <div style={{ display: 'flex', gap: 6, alignItems: 'stretch' }}>
        {score && <button data-score-open data-score={score.thin ? '' : score.total} onClick={onScore} title="いまの実力を見る" style={{ position: 'relative', flex: 'none', minWidth: 104, padding: '5px 12px 6px', borderRadius: 14, border: '1.5px solid #4ADE80', background: 'linear-gradient(180deg, rgba(12,60,34,.96), rgba(8,14,10,.96))', color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center', pointerEvents: 'auto', boxShadow: '0 4px 14px rgba(0,0,0,.4)' }}>
            <span style={{ display: 'block', fontSize: 10, fontWeight: 900, letterSpacing: 1, color: '#86EFAC' }}>TOEIC 予想</span>
            <span key={score.total} style={{ display: 'inline-block', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 28, lineHeight: 1.05, color: '#FFFFFF', textShadow: '0 0 12px rgba(74,222,128,.8), 0 2px 0 #052E16', animation: score.delta > 0 ? 'lvm-bump .7s cubic-bezier(.2,1.5,.4,1)' : undefined }}>{score.total}<span style={{ fontSize: 11, marginLeft: 2, color: '#BBF7D0', textShadow: 'none' }}>点</span></span>
            <span style={{ display: 'block', fontSize: 9.5, fontWeight: 800, color: '#BBF7D0', marginTop: 1 }}>{score.thin ? 'はじめの判定' : 'グラフを見る'}</span>
            {score.delta > 0 && !score.thin && <span key={`d${score.total}`} data-score-up style={{ position: 'absolute', left: '50%', top: -16, marginLeft: -30, width: 60, fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 18, color: '#86EFAC', textShadow: '0 2px 0 #052E16', animation: 'lvm-plus 2.2s ease-out both', pointerEvents: 'none' }}>+{score.delta}点</span>}
        </button>}
        <button data-wordcount data-lv-meter={n} onClick={onOpen} title="ことば帳を開く" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, padding: '6px 12px 6px 8px', borderRadius: 14, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg, rgba(74,54,12,.95), rgba(14,11,7,.95))', color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', pointerEvents: 'auto', boxShadow: '0 4px 14px rgba(0,0,0,.4)', animation: plus ? 'lvm-flash .9s ease-out' : undefined }}>
            <style>{LVM_CSS}</style>
            <span style={{ flex: 'none', display: 'flex', alignItems: 'baseline', gap: 4, minWidth: 54 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: GOLD, letterSpacing: 1 }}>Lv</span>
                <span data-wlv key={lv} style={{ display: 'inline-block', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 30, lineHeight: 1, textShadow: `0 0 12px ${GOLD}, 0 2px 0 #3A2A08`, animation: plus ? 'lvm-bump .7s cubic-bezier(.2,1.5,.4,1)' : undefined }}>{lv}</span>
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                    <span data-day-norm={day ? `${day.got}/${day.norm}` : undefined} style={{ fontSize: 12.5, fontWeight: 900, color: day && day.got >= day.norm ? '#86EFAC' : '#FFF6C8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{day ? (day.got >= day.norm ? `ノルマ達成 ${day.got}語` : <>きょう <b style={{ fontSize: 15, color: '#FFFFFF' }}>{day.got}</b>/{day.norm}</>) : title(lv)}</span>
                    <span data-lv-left style={{ flex: 'none', fontSize: 12.5, fontWeight: 900, color: GOLD }}>{max ? '最高の Lv' : <>Lv {lv + 1} まで <b style={{ fontSize: 16, color: '#FFFFFF' }}>{left}</b>語</>}</span>
                </span>
                <span data-wlv-pips style={{ position: 'relative', display: 'block', height: 12, marginTop: 4, borderRadius: 99, background: 'rgba(255,255,255,.14)', overflow: 'hidden', boxShadow: 'inset 0 1px 2px rgba(0,0,0,.6)' }}>
                    <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${into * 10}%`, borderRadius: 99, background: 'linear-gradient(90deg, #B8941E, #F6C85F 60%, #FFF3C4)', transition: 'width .9s cubic-bezier(.2,.9,.3,1)', overflow: 'hidden' }}>
                        <span style={{ position: 'absolute', top: 0, bottom: 0, width: '30%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)', animation: 'lvm-shine 2.4s linear infinite' }} />
                    </span>
                    {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: `${(i + 1) * 10}%`, width: 1, background: 'rgba(11,9,7,.55)' }} />)}
                </span>
            </span>
            {plus > 0 && <span key={n} data-lv-plus onAnimationEnd={() => setPlus(0)} style={{ position: 'absolute', right: 12, top: -14, fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 20, color: '#FFFFFF', textShadow: `0 0 10px ${GOLD}, 0 2px 0 #3A2A08`, animation: 'lvm-plus 1.8s ease-out both', pointerEvents: 'none' }}>+{plus}語</span>}
        </button>
        </div>
    );
}

/** 言葉が増えて野原に戻った時だけ、数秒 ことばLv の帯を出す(いつもは「きょう」の引き出しの中。2026-12-22) */
export function LvPop(p: Parameters<typeof LvMeter>[0]) {
    const seen = () => { try { const n = Number(sessionStorage.getItem(SEEN)); return n > 0 ? n : p.all; } catch { return p.all; } };
    const [on, setOn] = useState(() => seen() < p.all);
    useEffect(() => {
        let n = 0; try { n = Number(sessionStorage.getItem(SEEN)); if (!(n > 0)) sessionStorage.setItem(SEEN, String(p.all)); } catch { return; }
        if (n > 0 && n < p.all) setOn(true);
    }, [p.all]);
    useEffect(() => { if (!on) return; const t = window.setTimeout(() => setOn(false), 5200); return () => window.clearTimeout(t); }, [on, p.all]);
    return on ? <div data-lv-pop style={{ animation: 'q-in .3s both' }}><LvMeter {...p} /></div> : null;
}
