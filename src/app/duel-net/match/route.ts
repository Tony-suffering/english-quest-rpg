import { NextResponse } from 'next/server';
import { claimOpenRoom, closeDuelRoom, countOpenRooms } from '@/lib/duel-net';

// だれでも入れる席の引き合わせ(/battle)。名前も端末の印も受け取らない。返すのは、待っている席の数か、座れる席の合言葉だけ。
export const dynamic = 'force-dynamic';
const CODE = /^[A-Z2-9]{6}$/;

export async function GET() {
    try {
        return NextResponse.json({ success: true, waiting: await countOpenRooms() });
    } catch (error) {
        console.error('Error counting open seats:', error);
        return NextResponse.json({ success: false, waiting: 0 }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => ({}));
        const mine = typeof body.before === 'string' && CODE.test(body.before) ? body.before : typeof body.code === 'string' && CODE.test(body.code) ? body.code : '';
        if (body.op === 'close') { if (mine) await closeDuelRoom(mine); return NextResponse.json({ success: true }); }
        return NextResponse.json({ success: true, code: await claimOpenRoom(body.before ? mine || undefined : undefined) });
    } catch (error) {
        console.error('Error matching open seat:', error);
        return NextResponse.json({ success: false, code: null }, { status: 500 });
    }
}
