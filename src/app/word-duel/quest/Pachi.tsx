'use client';
/**
 * 戦いの台(2026-12-09 本人「対戦とか野生のやつですでにあるスロットを作りこめば？」
 *   「いまのは子供のおもちゃだよね？パチンコもスロットもそれがあるからみるんでしょ？3秒に1回」)
 *
 * 単語スロット(/word-duel/spin)の仕組みを、野生の勝負と対戦に持ちこむ:
 *   - 問題が出るたびに「保留」が1つ点く。色は 白 → 青 → 緑 → 赤 → 金 → 虹。上の色ほど、当てたとき大当たりしやすい(虹は確定)
 *   - 保留変化: 問題を考えている間に、色が1段ずつ上がることがある(0.9秒・1.8秒)。目を離せない時間をつくる
 *   - 当てると台がまわる。外すとまわらない(言葉を当てることが、回す権利)
 *   - 連続正解(コンボ)ほど、いい色が出やすい
 *   - 大当たり → 確変(次の3問は赤保留以上)
 *   - 天井: 大当たり無しで25回まわすと、次は虹(確定)。戦いをまたいで数える
 * 記録は端末の中(PACHI_KEY)。
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { tx } from './MonKit';

export const HEAT = [
    { ja: '白', c: '#F5F1E6', glow: 'rgba(255,255,255,.55)', pj: .03, pr: .1 },
    { ja: '青', c: '#5CC8F5', glow: 'rgba(92,200,245,.85)', pj: .08, pr: .22 },
    { ja: '緑', c: '#4ADE80', glow: 'rgba(74,222,128,.85)', pj: .2, pr: .45 },
    { ja: '赤', c: '#EF4444', glow: 'rgba(239,68,68,.95)', pj: .5, pr: .85 },
    { ja: '金', c: '#F6C85F', glow: 'rgba(246,200,95,1)', pj: .85, pr: 1 },
    { ja: '虹', c: 'conic-gradient(#EF4444, #F59E0B, #FACC15, #4ADE80, #5CC8F5, #A78BFA, #EF4444)', glow: 'rgba(255,255,255,1)', pj: 1, pr: 1 },
];
/** HEAT の色の英語(並びは HEAT と同じ) */
const HEAT_EN = ['White', 'Blue', 'Green', 'Red', 'Gold', 'Rainbow'];
export const CEIL = 25, FEVER = 3;
const PACHI_KEY = 'duel:pachi:v1';
type P = { pity: number; fever: number; jack: number; spins: number };
export const readPachi = (): P => { try { const o = JSON.parse(localStorage.getItem(PACHI_KEY) || 'null'); if (o) return { pity: o.pity || 0, fever: o.fever || 0, jack: o.jack || 0, spins: o.spins || 0 }; } catch { /* 空から */ } return { pity: 0, fever: 0, jack: 0, spins: 0 }; };
const writePachi = (p: P) => { try { localStorage.setItem(PACHI_KEY, JSON.stringify(p)); } catch { /* 保存できなくても回る */ } };

/** 保留の色を決める。combo = いまの連続正解 */
export function rollHeat(combo: number): number {
    const p = readPachi();
    if (p.pity >= CEIL) return 5;
    const W = [45, 30, 15, 7, 2.5, .5];
    let t = Math.random() * W.reduce((a, b) => a + b, 0), lv = 0;
    for (let k = 0; k < W.length; k++) { t -= W[k]; if (t <= 0) { lv = k; break; } }
    // コンボで色が上がりやすい: 2連続ごとに 1段上がる機会(半々)
    for (let k = 0; k < Math.min(2, Math.floor(combo / 2)); k++) if (Math.random() < .5) lv++;
    if (p.fever > 0) lv = Math.max(lv, 3);
    return Math.min(5, lv);
}
/** 台をまわしたあと: 天井と確変を進める。jack=大当たり */
export function afterSpin(jack: boolean) {
    const p = readPachi();
    p.spins++;
    if (jack) { p.jack++; p.pity = 0; p.fever = FEVER; }
    else { p.pity++; if (p.fever > 0) p.fever--; }
    writePachi(p);
}
/** 外したとき(台はまわらない)。確変は1つ減る */
export function afterMiss() { const p = readPachi(); if (p.fever > 0) { p.fever--; writePachi(p); } }

/** 保留変化: 最後の色(fin)を先に決め、低い色から見せて、考えている間に上げていく */
export function useHold(key: string | number | null, combo: number, sfx?: (n: string) => void) {
    const [hold, setHold] = useState<{ fin: number; shown: number } | null>(null);
    const timers = useRef<number[]>([]);
    useEffect(() => {
        timers.current.forEach(t => window.clearTimeout(t)); timers.current = [];
        if (key === null) { setHold(null); return; }
        const fin = rollHeat(combo);
        // どこから見せるか: 金・虹は 白か青から化ける方が熱い。低い色はそのまま
        const start = fin >= 4 ? Math.floor(Math.random() * 2) : fin >= 2 && Math.random() < .55 ? fin - 1 - (Math.random() < .3 && fin >= 3 ? 1 : 0) : fin;
        setHold({ fin, shown: start });
        // 上がるのは最大2回(例: 白 → 赤 → 虹)。0.8秒と1.6秒。答えを選ぶ前に見える早さ
        const steps = fin - start <= 2 ? Array.from({ length: fin - start }, (_, k) => start + k + 1) : [Math.min(fin - 1, 3), fin];
        steps.forEach((s, k) => timers.current.push(window.setTimeout(() => { setHold(h => h && { ...h, shown: s }); sfx?.(s >= 4 ? 'win' : s >= 3 ? 'ward' : 'select'); }, 800 + k * 800)));
        return () => { timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);
    return hold;
}

/** 保留の玉と、確変・天井の表示 */
export function HoldLamp({ heat, size = 22, label = true }: { heat: number; size?: number; label?: boolean }) {
    const h = HEAT[heat], rain = heat === 5;
    const p = readPachi();
    return (
        <span data-hold={heat} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span key={heat} style={{ width: size, height: size, borderRadius: '50%', flex: 'none', background: rain ? h.c : `radial-gradient(circle at 35% 30%, #fff, ${h.c} 55%, rgba(0,0,0,.35))`, boxShadow: `0 0 ${heat >= 3 ? 16 : 8}px ${h.glow}`, border: '2px solid rgba(255,255,255,.75)', animation: `ph-pop .35s cubic-bezier(.2,1.7,.4,1) both${heat >= 3 ? ', ph-beat .5s .35s ease-in-out infinite' : ''}${rain ? ', ph-spin 1.2s linear infinite' : ''}` }} />
            {label && <span data-hold-t style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: rain ? '#fff' : h.c, textShadow: heat >= 3 ? `0 0 8px ${h.glow}` : undefined, whiteSpace: 'nowrap' }}>
                {tx(`${h.ja}保留`, `${HEAT_EN[heat]} hold`)}{heat === 5 ? tx(' 確定', ' LOCKED') : heat === 4 ? tx(' 激アツ', ' RED HOT') : heat === 3 ? tx(' アツい', ' HOT') : ''}
            </span>}
            {label && (p.fever > 0 ? <span data-hold-t style={{ fontSize: 10.5, fontWeight: 900, color: '#FFD76A', whiteSpace: 'nowrap' }}>{tx(`確変 あと${p.fever}`, `Fever ${p.fever} left`)}</span>
                : <span data-hold-t style={{ fontSize: 10, color: '#9C9072', whiteSpace: 'nowrap' }}>{tx(`天井まで ${Math.max(0, CEIL - p.pity)}`, `Sure win in ${Math.max(0, CEIL - p.pity)}`)}</span>)}
            <style>{`
@keyframes ph-pop { 0% { transform: scale(.3); } 100% { transform: scale(1); } }
@keyframes ph-beat { 0%,100% { transform: scale(1); } 50% { transform: scale(1.18); } }
@keyframes ph-spin { from { filter: hue-rotate(0deg); } to { filter: hue-rotate(360deg); } }
`}</style>
        </span>
    );
}

/** 大当たりの瞬間: 画面いっぱいの金の光と文字(1.6秒)。n が変わるたびに出る */
export function JackFlash({ n, sub }: { n: number; sub?: string }) {
    const [on, setOn] = useState(false);
    useEffect(() => { if (!n) return; setOn(true); const t = window.setTimeout(() => setOn(false), 1600); return () => window.clearTimeout(t); }, [n]);
    if (!on || typeof document === 'undefined') return null;
    // body の直下に出す(戦いの画面の重なり順に閉じこめられると、レベルアップの札の下に隠れる)
    return createPortal(
        <div data-jack aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 960, pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, rgba(255,246,200,.95), rgba(246,200,95,.55) 35%, rgba(120,60,0,.25) 70%, transparent)', animation: 'ph-flash 1.6s ease-out both' }} />
            <div style={{ position: 'relative', fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', fontWeight: 900, fontSize: 'min(64px, 15vw)', letterSpacing: 8, color: '#FFF', textShadow: '0 0 24px #F6C85F, 0 0 48px #EF4444, 0 4px 0 #7A3A00', animation: 'ph-big .5s cubic-bezier(.2,1.8,.4,1) both, ph-beat .4s .5s ease-in-out 2' }}>{tx('大当たり', 'JACKPOT')}</div>
            {sub && <div style={{ position: 'relative', marginTop: 8, padding: '4px 16px', borderRadius: 99, background: 'linear-gradient(90deg, #B91C1C, #F59E0B, #B91C1C)', border: '2px solid #FFF6C8', color: '#fff', fontWeight: 900, fontSize: 16, letterSpacing: 3, animation: 'ph-big .4s .3s cubic-bezier(.2,1.8,.4,1) both' }}>{sub}</div>}
            <style>{`
@keyframes ph-flash { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } }
@keyframes ph-big { 0% { transform: scale(3); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
@keyframes ph-beat { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
`}</style>
        </div>,
        document.body,
    );
}

/** 確変中: 画面のふちが金に脈打ち、上に 確変中 あとN */
export function FeverFrame() {
    const f = readPachi().fever;
    if (f <= 0 || typeof document === 'undefined') return null;
    return createPortal(
        <div data-fever aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 955, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 3px #F6C85F, inset 0 0 40px 10px rgba(246,200,95,.55)', animation: 'ph-fv 1s ease-in-out infinite' }} />
            <div style={{ position: 'absolute', left: '50%', top: 4, transform: 'translateX(-50%)', padding: '1px 12px', borderRadius: 99, background: 'linear-gradient(90deg, #B91C1C, #F59E0B, #B91C1C)', border: '1px solid #FFF6C8', color: '#fff', fontWeight: 900, fontSize: 11, letterSpacing: 3, whiteSpace: 'nowrap' }}>{tx(`確変中 あと${f}`, `FEVER · ${f} left`)}</div>
            <style>{`@keyframes ph-fv { 0%,100% { opacity: .55; } 50% { opacity: 1; } }`}</style>
        </div>,
        document.body,
    );
}
