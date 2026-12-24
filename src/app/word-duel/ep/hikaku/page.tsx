import type { Metadata } from 'next';

/** 漫画の絵柄の見くらべ(2026-12-24 本人「4つ同時に並べればいいじゃん PCならできるでしょ」)。第1話の7ページを 薄い・中間・濃い・カラーで横に並べる。どこからも つないでいない */
export const metadata: Metadata = { title: '絵柄の見くらべ 第1話', robots: { index: false } };

const PAGES = ['m1', 'm2', 'm3b', 'm4', 'm4b', 'm5', 'm6'];
const STYLES: [string, string, string][] = [['-u', '薄い', '細い黒い線・網点・白が広い'], ['-n', '中間', '線は濃く、顔と空は白く残す'], ['', '濃い', '黒のベタと かけ網'], ['-c', 'カラー', '抑えた色。金色は光だけ']];

export default function Page() {
    return (
        <main style={{ minHeight: '100dvh', background: '#F6F4EE', color: '#1A1712', padding: '0 12px 60px' }}>
            <header style={{ position: 'sticky', top: 0, zIndex: 2, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, maxWidth: 2200, margin: '0 auto', padding: '10px 0 8px', background: '#F6F4EE', borderBottom: '1px solid #1A1712' }}>
                {STYLES.map(([k, n, d]) => <div key={k}><b style={{ fontSize: 15, letterSpacing: 2 }}>{n}</b><span style={{ marginLeft: 10, fontSize: 11, color: '#6B655A' }}>{d}</span></div>)}
            </header>
            {PAGES.map((p, i) => (
                <section key={p} data-hikaku={p} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, maxWidth: 2200, margin: '14px auto 0' }}>
                    {STYLES.map(([k]) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <a key={k} href={`/duel/ep/1/${p}${k}.webp`} target="_blank" rel="noreferrer"><img src={`/duel/ep/1/${p}${k}.webp`} alt="" loading={i ? 'lazy' : undefined} width={1024} height={1536} style={{ display: 'block', width: '100%', height: 'auto', background: '#fff', border: '1px solid #D8D2C4' }} /></a>
                    ))}
                </section>
            ))}
        </main>
    );
}
