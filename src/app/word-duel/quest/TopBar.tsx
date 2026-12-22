'use client';
/**
 * 野原の上の帯(2026-12-22 本人「ここごちゃごちゃしすぎ　トーイックの点数があがっていくのはいい」)。
 * 前は札が14個並んでいた。いま出すのは TOEIC の点と 次の目標まで、の1枚だけ。ほかは全部「きょう」の引き出しへ移した(消していない)。
 */
import { LVM_CSS } from './LvMeter';

const GOLD = '#F6C85F', GREEN = '#4ADE80', num = 'Arial Black, Arial, sans-serif';
export const GOALS = [470, 600, 730, 860, 990];

export function TopBar({ total, thin, delta, left, place, lamps, wait, onScore, onGo, onToday }: { total: number; thin: boolean; delta: number; /** 判定までの残り */ left: number; place: string; /** 森めぐりで灯った数(検査が読む) */ lamps: number; /** 受け取れる物があるか */ wait: boolean; onScore: () => void; onGo?: () => void; onToday: () => void }) {
    const goal = GOALS.find(g => g > total) || 990, from = [10, ...GOALS].filter(g => g < goal).pop() || 10;
    const pct = Math.max(3, Math.min(100, ((total - from) / (goal - from)) * 100));
    const side: React.CSSProperties = { position: 'relative', flex: 'none', width: 56, borderRadius: 14, border: '1px solid rgba(255,246,200,.3)', background: 'rgba(11,9,7,.82)', color: '#FFF8E2', fontFamily: 'inherit', fontSize: 12, fontWeight: 900, cursor: 'pointer', pointerEvents: 'auto' };
    return (
        <div data-hud style={{ display: 'flex', alignItems: 'stretch', gap: 6 }}>
            <style>{LVM_CSS}</style>
            <button data-score-open data-score={thin ? '' : total} onClick={onScore} title="いまの実力を見る" style={{ position: 'relative', flex: 1, minWidth: 0, minHeight: 56, display: 'flex', alignItems: 'center', gap: 12, padding: '6px 14px 7px 12px', borderRadius: 14, border: '1px solid rgba(74,222,128,.55)', background: 'linear-gradient(180deg, rgba(10,44,26,.94), rgba(8,14,10,.94))', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer', pointerEvents: 'auto', boxShadow: '0 4px 14px rgba(0,0,0,.35)' }}>
                <span style={{ flex: 'none' }}>
                    <span style={{ display: 'block', fontSize: 9.5, fontWeight: 900, letterSpacing: 1, color: '#86EFAC' }}>TOEIC 予想</span>
                    <span key={total} style={{ display: 'inline-block', fontFamily: num, fontSize: 32, lineHeight: 1, color: '#FFFFFF', textShadow: '0 0 12px rgba(74,222,128,.7)', animation: delta > 0 ? 'lvm-bump .7s cubic-bezier(.2,1.5,.4,1)' : undefined }}>{total}</span>
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 11.5, fontWeight: 800, whiteSpace: 'nowrap' }}>
                        {!thin && <span style={{ color: '#C9BB94' }}>次は {goal}点</span>}
                        <span>{thin ? `判定まで ${left}語` : <>あと <b style={{ fontSize: 14, color: '#FFFFFF' }}>{goal - total}</b></>}</span>
                    </span>
                    <span style={{ display: 'block', height: 8, marginTop: 6, borderRadius: 99, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}><span style={{ display: 'block', width: `${pct}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, #15803D, ${GREEN})`, transition: 'width .9s cubic-bezier(.2,.9,.3,1)' }} /></span>
                </span>
                {delta > 0 && !thin && <span key={`d${total}`} data-score-up style={{ position: 'absolute', left: 78, top: 0, fontFamily: num, fontSize: 20, color: '#86EFAC', textShadow: '0 2px 0 #052E16', animation: 'lvm-plus 2.4s ease-out both', pointerEvents: 'none' }}>+{delta}</span>}
            </button>
            {/* 場所の名前は 移った時の大きな札と 行き先の表に出る。ここでは読み上げ用にだけ置く */}
            <span data-place data-round={lamps} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>{place}</span>
            {onGo && <button data-go-open onClick={onGo} style={side}>行き先</button>}
            <button data-today-open data-wait={wait ? 1 : 0} onClick={onToday} style={side}>きょう{wait && <span aria-label="受け取れる物がある" style={{ position: 'absolute', right: 6, top: 6, width: 9, height: 9, borderRadius: '50%', background: GOLD, boxShadow: `0 0 8px ${GOLD}` }} />}</button>
        </div>
    );
}
