import { NextResponse } from 'next/server';
import { raidHit, raidState, tradeAnswer, tradeOpen, tradeSee } from '@/lib/mon-raid';

// 週に1体の伝説(みんなで削る)と、育てたカードの交換。名前は受け取らない。me は端末が作った数字のかたまり
export const dynamic = 'force-dynamic';
const ME = /^[a-z0-9]{8,24}$/, CODE = /^[A-Z2-9]{6}$/;
/** カード1枚 = 英語|意味|当てた回数。リンクや記号は通さない */
const cardOf = (v: unknown): string | null => {
    if (typeof v !== 'string') return null;
    const s = v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 90), p = s.split('|');
    if (p.length !== 3 || !/[a-z]/i.test(p[0]) || !p[1] || !/^\d{1,3}$/.test(p[2]) || /https?:|www\.|\.(com|jp|net|org|io)\b|@/i.test(s)) return null;
    return s;
};

export async function GET(request: Request) {
    try {
        const q = new URL(request.url).searchParams, trade = q.get('trade') || '';
        if (trade) {
            if (!CODE.test(trade)) return NextResponse.json({ success: false }, { status: 400 });
            const t = await tradeSee(trade);
            return t ? NextResponse.json({ success: true, a: t.a, b: t.b }) : NextResponse.json({ success: false, error: 'none' }, { status: 404 });
        }
        const me = q.get('me') || '';
        return NextResponse.json({ success: true, ...(await raidState(ME.test(me) ? me : undefined)) });
    } catch (error) {
        console.error('Error reading raid:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const b = await request.json().catch(() => ({}));
        if (b.op === 'hit') {
            if (!ME.test(b.me || '')) return NextResponse.json({ success: false }, { status: 400 });
            return NextResponse.json({ success: true, ...(await raidHit(b.me, Number(b.dmg) || 0)) });
        }
        if (b.op === 'give') {
            const c = cardOf(b.card); if (!c) return NextResponse.json({ success: false }, { status: 400 });
            return NextResponse.json({ success: true, code: await tradeOpen(c) });
        }
        if (b.op === 'back') {
            const c = cardOf(b.card), code = typeof b.code === 'string' && CODE.test(b.code) ? b.code : '';
            if (!c || !code) return NextResponse.json({ success: false }, { status: 400 });
            const t = await tradeAnswer(code, c);
            return t ? NextResponse.json({ success: t.b === c, a: t.a, b: t.b }) : NextResponse.json({ success: false, error: 'none' }, { status: 404 });
        }
        return NextResponse.json({ success: false }, { status: 400 });
    } catch (error) {
        console.error('Error in raid:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
