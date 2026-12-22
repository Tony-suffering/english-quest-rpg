'use client';
/**
 * 単語帳の目次のいちばん上に出す「TOEIC 予想」(2026-12-17)。
 * 中身は forecast.ts。旅の言葉と SCOREPASS の模試を 1つの目盛りで見る。
 */
import { useMemo } from 'react';
import { forecast } from './forecast';
import type { BookWord } from './WordBook';

const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const pos = (s: number) => `${Math.max(0, Math.min(100, ((s - 10) / 980) * 100))}%`;

export default function ForecastCard({ words, onStudy }: { words: BookWord[]; onStudy: (list: BookWord[]) => void }) {
    const f = useMemo(() => forecast(words), [words]);
    const thin = f.words + f.exam < 15;
    const next = f.to730.slice(0, 20);
    return (
        <div data-forecast style={{ padding: '11px 13px 12px', borderRadius: 14, border: `1px solid ${GOLD}`, background: 'linear-gradient(160deg, rgba(20,16,8,.92), rgba(40,30,10,.88))', color: '#FFF8E2', display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 9.5, letterSpacing: 3, color: '#C9BB94' }}>TOEIC 予想<span style={{ letterSpacing: 0, marginLeft: 3, fontSize: 9, color: '#9C9072' }}>試作</span></span>
                <span data-forecast-total style={{ fontFamily: serif, fontSize: 30, fontWeight: 900, color: GOLD, lineHeight: 1 }}>{thin ? '—' : f.total}</span>
                <span style={{ fontSize: 11, color: '#C9BB94' }}>{thin ? '見積もり中' : `${f.totalLow}〜${f.totalHigh}`}</span>
                <a href="/score" target="_blank" rel="noreferrer" style={{ marginLeft: 'auto', minHeight: 44, minWidth: 64, display: 'grid', alignContent: 'center', fontSize: 11, color: '#C9BB94', textAlign: 'right', lineHeight: 1.4, textDecoration: 'none' }}>言葉 {f.words}語<br />模試 {f.exam}問 ›</a>
            </div>
            {/* 10〜990 の帯。予想の幅と 730 の線 */}
            <div style={{ position: 'relative', height: 10, borderRadius: 99, background: 'rgba(255,255,255,.08)' }}>
                {!thin && <span style={{ position: 'absolute', left: pos(f.totalLow), width: `calc(${pos(f.totalHigh)} - ${pos(f.totalLow)})`, top: 0, bottom: 0, borderRadius: 99, background: 'rgba(246,200,95,.35)' }} />}
                {!thin && <span style={{ position: 'absolute', left: pos(f.total), top: -3, width: 3, height: 16, marginLeft: -1.5, borderRadius: 2, background: GOLD }} />}
                <span style={{ position: 'absolute', left: pos(730), top: -4, bottom: -4, width: 1, background: '#4ADE80' }} />
                <span style={{ position: 'absolute', left: pos(730), top: 12, fontSize: 9, color: '#4ADE80', transform: 'translateX(-50%)' }}>730</span>
            </div>
            <div style={{ fontSize: 11.5, lineHeight: 1.55, color: '#E8D9A8', marginTop: 6 }}>
                {thin
                    ? '戦いで言葉を当てるほど、予想が締まる。模試を1回解くと一気に正確になる。'
                    : f.total < 730
                        ? <>730 までに要る言葉で、まだ持っていないのが <b style={{ color: GOLD }}>{f.to730.length}語</b>。次の20語を覚えると、予想は <b style={{ color: '#4ADE80' }}>+{f.gain}</b>。</>
                        : <>730 を越えた。いまの予想の幅の下の端 ({f.totalLow}) も 730 を越えたら本物。</>}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
                {next.length > 0 && <button data-forecast-study onClick={() => onStudy(next)} style={{ flex: 1, minHeight: 48, padding: 0, borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 14, fontFamily: 'inherit', cursor: 'pointer' }}>次の20語をめくる</button>}
                <a href="/english/scorepass/12" target="_blank" rel="noreferrer" style={{ flex: 1, minHeight: 48, boxSizing: 'border-box', display: 'grid', placeItems: 'center', borderRadius: 14, border: '1px solid rgba(255,246,200,.3)', color: '#FFF8E2', fontWeight: 800, fontSize: 14, textAlign: 'center', textDecoration: 'none' }}>模試で確かめる</a>
            </div>
        </div>
    );
}
