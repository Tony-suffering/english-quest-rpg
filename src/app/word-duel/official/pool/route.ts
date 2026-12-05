import PACK from '@/data/english/duel-words-toeic.json';

/**
 * 公式サイトの札引きが使う、990枚の軽い一覧。
 * ページに埋めると最初の表示が重くなるので、札引きの段が近づいたときにだけ取りに来る。
 * 並び: [id, 言葉, 意味, 点数帯, 品詞, 台詞, 台詞の訳, 画風]
 */
type W = { id: string; word: string; ja: string; band?: number; pos?: string; line: string; lineJa: string; style?: string; extra?: boolean };

export const dynamic = 'force-static';

export function GET() {
    const cards = (PACK as unknown as { cards: W[] }).cards
        .filter(c => !c.extra)
        .map(c => [c.id, c.word, c.ja, c.band ?? 500, c.pos ?? '', c.line, c.lineJa, c.style ?? '']);
    return Response.json({ cards }, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } });
}
