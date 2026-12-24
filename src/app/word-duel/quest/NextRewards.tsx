'use client';
/**
 * 野原の帯「もうすぐ」: いちばん近い ごほうびを横に並べる(2026-12-18 本人「すべてに繋がりを持たせて、やめる隙がないくらい」)。
 * 言葉 → 石 → 祭壇 → 仲間 → 土地の子の表 → 石、の輪の「次の一手」を いつも1つ以上 出しておく。
 */
const GOLD = '#F6C85F';
export type Near = { k: string; t: string; sub: string; pct: number; hot?: boolean; on: () => void };

export function NextRewards({ items, wrap }: { items: Near[]; /** 引き出しの中では 折り返して全部見せる */ wrap?: boolean }) {
    if (!items.length) return null;
    return (
        <div data-near style={{ ...(wrap ? { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 } : { display: 'flex', gap: 6, overflowX: 'auto' }), pointerEvents: 'auto', scrollbarWidth: 'none', paddingBottom: 2 }}>
            <span style={wrap ? { gridColumn: '1 / -1', marginTop: 4, fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#C9BB94' } : { flex: 'none', alignSelf: 'center', padding: '4px 8px', borderRadius: 99, background: 'rgba(11,9,7,.86)', border: '1px solid rgba(255,246,200,.3)', color: '#E8D9A8', fontSize: 10.5, fontWeight: 900 }}>もうすぐ</span>
            {items.map(it => (
                <button key={it.k} data-near-item={it.k} onClick={it.on} style={{ flex: 'none', gridColumn: wrap && (it.hot || (items.length - items.filter(x => x.hot).length) % 2 === 1 && it === items[items.length - 1]) ? '1 / -1' : undefined, minWidth: 0, position: 'relative', overflow: 'hidden', minHeight: wrap ? 54 : 44, padding: wrap ? '8px 14px 10px' : '4px 12px 7px', borderRadius: 12, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1.25, border: `1.5px solid ${it.hot ? GOLD : 'rgba(255,246,200,.28)'}`, background: it.hot ? 'linear-gradient(180deg, #FFE9A0, #F6C85F)' : 'rgba(11,9,7,.86)', color: it.hot ? '#2A1F08' : '#FFF8E2', boxShadow: it.hot ? '0 0 14px rgba(246,200,95,.6)' : '0 2px 8px rgba(0,0,0,.4)', animation: it.hot ? 'q-hint 1.2s ease-in-out infinite' : undefined }}>
                    <div style={{ fontSize: 12.5, fontWeight: 900, whiteSpace: wrap ? 'normal' : 'nowrap' }}>{it.t}</div>
                    <div style={{ fontSize: 10.5, fontWeight: 800, whiteSpace: wrap ? 'normal' : 'nowrap', color: it.hot ? '#5A430C' : '#C9BB94' }}>{it.sub}</div>
                    {!it.hot && <span style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: `${Math.max(4, Math.min(100, it.pct * 100))}%`, background: GOLD, transition: 'width .6s' }} />}
                </button>
            ))}
        </div>
    );
}
