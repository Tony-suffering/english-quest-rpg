import { NextResponse } from 'next/server';
import { appendDuelAction, beatDuelRoom, getDuelRoom, joinDuelRoom } from '@/lib/duel-net';

// 友だち対戦の部屋(とにおラボ)。招待リンクで入る相手は、登録していない。
// 読めるのは、合言葉(6文字)を知っている部屋の、両者のデッキと行動の列だけ。カードの一覧やほかのデータには届かない。
export const dynamic = 'force-dynamic';
const CODE = /^[A-Z2-9]{6}$/;

export async function GET(request: Request) {
    try {
        const q = new URL(request.url).searchParams;
        const code = q.get('code') || '';
        if (!CODE.test(code)) return NextResponse.json({ success: false }, { status: 400 });
        const room = await getDuelRoom(code);
        if (!room) return NextResponse.json({ success: false, error: 'no room' }, { status: 404 });
        if (room.open && !room.guest_joined) await beatDuelRoom(code);   // だれでも入れる席: 待っている側がまだいる印
        const from = Math.max(0, Number(q.get('from')) || 0);
        const actions = JSON.parse(room.actions) as unknown[];
        return NextResponse.json({ success: true, joined: !!room.guest_joined, total: actions.length, actions: actions.slice(from) });
    } catch (error) {
        console.error('Error reading duel room:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const code = String(body.code || '');
        if (!CODE.test(code)) return NextResponse.json({ success: false }, { status: 400 });

        if (body.op === 'join') {
            const room = await getDuelRoom(code);
            if (!room) return NextResponse.json({ success: false, error: 'no room' }, { status: 404 });
            await joinDuelRoom(code);
            return NextResponse.json({ success: true, seed: room.seed, hostDeck: JSON.parse(room.host_deck), guestDeck: JSON.parse(room.guest_deck), actions: JSON.parse(room.actions) });
        }

        if (body.op === 'act') {
            const a = body.action;
            const ok = a && (a.type === 'end' || (a.type === 'play' && Number.isInteger(a.idx)) || (a.type === 'attack' && Number.isInteger(a.a) && (a.t === null || Number.isInteger(a.t))));
            if (!ok || !Number.isInteger(body.n)) return NextResponse.json({ success: false }, { status: 400 });
            const clean = a.type === 'end' ? { type: 'end' } : a.type === 'play' ? { type: 'play', idx: a.idx } : { type: 'attack', a: a.a, t: a.t };
            const done = await appendDuelAction(code, body.n, clean);
            return NextResponse.json({ success: done }, { status: done ? 200 : 409 });
        }
        return NextResponse.json({ success: false }, { status: 400 });
    } catch (error) {
        console.error('Error in duel room:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
