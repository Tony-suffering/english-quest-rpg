import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PACK from '@/data/english/duel-words-toeic.json';

/**
 * WORD DUEL の札1枚のページ。X などに貼ると、その札の絵が出る。開いた人は、そのまま遊びに行ける。
 * 意味は最初は伏せてある(押すと出る)。隠し札(extra)のページは作らない。
 */
type W = { id: string; word: string; ja: string; line: string; lineJa: string; style?: string; band?: number; level?: number; after?: string; extra?: boolean };
const CARDS = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra);
const find = (id: string) => CARDS.find(c => c.id === id);
const SITE = 'https://www.toniolab.com';

export function generateStaticParams() { return CARDS.map(c => ({ id: c.id })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const c = find((await params).id);
    if (!c) return {};
    const title = `${c.word} | WORD DUEL`;
    const img = `${SITE}/duel/art/card-${c.id}.webp`;
    return { title, description: c.line, openGraph: { title, description: c.line, images: [{ url: img }] }, twitter: { card: 'summary_large_image', title, description: c.line, images: [img] } };
}

export default async function WordDuelCardPage({ params }: { params: Promise<{ id: string }> }) {
    const c = find((await params).id);
    if (!c) notFound();
    const i = CARDS.indexOf(c);
    const prev = CARDS[(i + CARDS.length - 1) % CARDS.length], next = CARDS[(i + 1) % CARDS.length];
    const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
    const cta: React.CSSProperties = { display: 'inline-block', border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 19, letterSpacing: 2, borderRadius: 14, padding: '15px 36px', textDecoration: 'none', boxShadow: '0 10px 30px rgba(246,200,95,.45)' };
    return (
        <main style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 20%, #3A2E12, #0B0907 70%)', color: '#FFF8E2', padding: '28px 18px 60px', textAlign: 'center', fontFamily: '"Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif' }}>
            <a href="/word-duel" style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 4, color: '#F6C85F', textDecoration: 'none' }}>WORD DUEL</a>
            <div style={{ fontSize: 12, letterSpacing: 4, color: '#BBA86A', marginTop: 2 }}>990の糸で紡ぐ物語</div>
            <div style={{ margin: '22px auto 0', width: 'min(72vw, 330px)', aspectRatio: '150 / 208', borderRadius: 18, border: '3px solid #D4AF37', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.7), 0 0 40px rgba(246,200,95,.35)', background: `#1B1408 center 30% / cover no-repeat url(/duel/art/card-${c.id}.webp)` }} />
            <h1 style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(34px, 9vw, 54px)', margin: '18px 0 0', color: '#FFF6C8' }}>{c.word}</h1>
            <div style={{ fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,.55)' }}>No.{i + 1} / {CARDS.length}　{c.style}</div>
            <p style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 'clamp(17px, 4.4vw, 22px)', lineHeight: 1.6, maxWidth: 560, margin: '16px auto 0' }}>{c.line}</p>
            <details style={{ maxWidth: 560, margin: '16px auto 0' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 900, fontSize: 16, color: '#F6C85F', listStyle: 'none' }}>この言葉、知ってる？ 押すと意味が出る</summary>
                <div style={{ marginTop: 10, fontSize: 20, fontWeight: 900, color: '#FFF6C8' }}>{c.ja}</div>
                <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.8, color: '#E8D9A8' }}>{c.lineJa}</div>
            </details>
            <div style={{ marginTop: 28 }}><a href="/english/duel" style={cta}>この札で戦う(無料)</a></div>
            <div style={{ marginTop: 12, fontSize: 13, color: '#D8CBA0' }}>990枚、全部絵柄がちがう。登録なし・インストールなし。</div>
            <div style={{ marginTop: 34, display: 'flex', gap: 22, justifyContent: 'center', fontSize: 14 }}>
                <a href={`/word-duel/card/${prev.id}`} style={{ color: '#BBA86A' }}>‹ 前の札</a>
                <a href="/word-duel" style={{ color: '#BBA86A' }}>WORD DUEL とは</a>
                <a href={`/word-duel/card/${next.id}`} style={{ color: '#BBA86A' }}>次の札 ›</a>
            </div>
        </main>
    );
}
