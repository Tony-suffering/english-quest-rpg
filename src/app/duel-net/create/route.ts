import { NextResponse } from 'next/server';
import { createDuelRoom } from '@/lib/duel-net';

// 友だち対戦の部屋を作る(とにおラボ)。/api の下に置かない(/english の下では、ブラウザの中の仕組みが /api/ への通信を横取りする)。相手に渡す山札もここに置く。
export const dynamic = 'force-dynamic';
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 0/O、1/I を避ける

export async function POST(request: Request) {
    try {
        const { seed, hostDeck, guestDeck, open } = await request.json();
        if (!Array.isArray(hostDeck) || !Array.isArray(guestDeck) || hostDeck.length !== 20 || guestDeck.length !== 20 || !Number.isInteger(seed)) {
            return NextResponse.json({ success: false, error: 'bad request' }, { status: 400 });
        }
        const code = Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
        await createDuelRoom(code, seed, JSON.stringify(hostDeck), JSON.stringify(guestDeck), open === true);
        return NextResponse.json({ success: true, code });
    } catch (error) {
        console.error('Error creating duel room:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
