import type { Metadata } from 'next';
import D from '@/data/monster-dex.json';

/**
 * 開発者用: 151体ぜんぶを並べて見る(封じていなくても見える)。
 *   /word-duel/quest/dex?k=<LIFE_ADMIN_TOKEN>   手元(開発サーバー)では k なしで開く
 */
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'WORD DUEL 図鑑(開発者用)', robots: { index: false, follow: false } };

type M = { no: number; id: string; type: string; land: number; line: number; stage: number; stages: number; name: string; rarity: string; art?: string; read?: string };
const DEX = D as unknown as { types: Record<string, { ja: string; color: string }>; lands: Record<string, string>; mons: M[] };
const RARITY: Record<string, string> = { partner: '相棒', common: '', uncommon: '', rare: 'レア', legend: '伝説', myth: '幻' };

export default async function DevDex({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
    const { k } = await searchParams;
    const ok = process.env.NODE_ENV !== 'production' || (!!process.env.LIFE_ADMIN_TOKEN && k === process.env.LIFE_ADMIN_TOKEN);
    if (!ok) return <main style={{ padding: 24, fontFamily: 'sans-serif' }}>見られません。アドレスの終わりに ?k= と合言葉を付けて開いてください。</main>;
    const lands = Object.keys(DEX.lands).map(Number);
    const extra = DEX.mons.filter(m => !lands.includes(m.land));
    const groups: [string, M[]][] = [...lands.map(l => [`${l} ・ ${DEX.lands[String(l)]}`, DEX.mons.filter(m => m.land === l)] as [string, M[]]), ...(extra.length ? [['ほか', extra] as [string, M[]]] : [])];
    return (
        <main style={{ background: '#0B0907', color: '#FFF8E2', minHeight: '100vh', padding: '20px 14px 40px', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif' }}>
            <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 3, color: '#F6C85F' }}>DEVELOPER ・ ALL {DEX.mons.length}</div>
                <h1 style={{ fontSize: 26, margin: '4px 0 6px' }}>図鑑 ぜんぶ</h1>
                <p style={{ fontSize: 12.5, color: '#C9BB94', margin: '0 0 18px' }}>封じていない子も見える開発者用。番号 ・ 名前 ・ 属性 ・ 進化の段 ・ 出る土地。絵を押すと大きく開く。</p>
                {groups.map(([t, ms]) => (
                    <section key={t} style={{ marginBottom: 26 }}>
                        <h2 style={{ fontSize: 16, borderBottom: '1px solid rgba(255,246,200,.25)', paddingBottom: 6, margin: '0 0 10px' }}>{t} <span style={{ fontSize: 12, color: '#C9BB94' }}>{ms.length}体</span></h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                            {ms.map(m => {
                                const ty = DEX.types[m.type];
                                const img = m.art || `/monster/${m.id}.webp`;
                                return (
                                    <div key={m.id} data-mon={m.id} style={{ borderRadius: 12, border: `1px solid ${ty?.color || '#555'}`, background: 'rgba(255,255,255,.04)', padding: 8 }}>
                                        <a href={img} target="_blank" rel="noopener"><img src={img} alt={m.name} loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'contain' }} /></a>
                                        <div style={{ fontSize: 10.5, color: '#C9BB94' }}>No.{String(m.no).padStart(3, '0')} ・ {m.id}</div>
                                        <div style={{ fontWeight: 900, fontSize: 15 }}>{m.name} {RARITY[m.rarity] && <span style={{ fontSize: 10, color: '#F6C85F' }}>{RARITY[m.rarity]}</span>}</div>
                                        <div style={{ fontSize: 11.5, color: ty?.color }}>{ty?.ja} ・ {m.stage}/{m.stages}段</div>
                                        {m.read && <div style={{ fontSize: 11, color: '#E8D9A8', marginTop: 2, lineHeight: 1.5 }}>{m.read}</div>}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </div>
        </main>
    );
}
