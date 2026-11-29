import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

/**
 * WORD DUEL で、どこまで進んだ人が何人いるかを数える。
 * 受け取るのは段の名前だけ(begin / sort_done / win など)。名前もメールも端末の印も受け取らない。1つの端末が1つの段を送るのは1回だけ(端末側で止めている)。
 * /api の下に置かない: /english の下では、ブラウザの中の仕組みが /api/ への通信を横取りする。
 * 見るとき: GET /duel-count?k=<LIFE_ADMIN_TOKEN>
 */
export const dynamic = 'force-dynamic';
const STEP = /^[a-z0-9_-]{1,40}$/;
const day = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);   // 日本時間

export async function POST(req: Request) {
    try {
        const { step } = await req.json() as { step?: string };
        if (!step || !STEP.test(step)) return NextResponse.json({ ok: false }, { status: 400 });
        if (!redis) return NextResponse.json({ ok: false, stored: false });
        await Promise.all([redis.hincrby('duel:count:all', step, 1), redis.hincrby(`duel:count:${day()}`, step, 1)]);
        return NextResponse.json({ ok: true, stored: true });
    } catch {
        return NextResponse.json({ ok: false }, { status: 400 });
    }
}

export async function GET(req: Request) {
    const k = new URL(req.url).searchParams.get('k');
    if (!process.env.LIFE_ADMIN_TOKEN || k !== process.env.LIFE_ADMIN_TOKEN) return NextResponse.json({ ok: false }, { status: 401 });
    if (!redis) return NextResponse.json({ ok: false, stored: false });
    const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() + 9 * 3600 * 1000 - i * 86400000).toISOString().slice(0, 10));
    const [all, ...per] = await Promise.all([redis.hgetall('duel:count:all'), ...days.map(d => redis!.hgetall(`duel:count:${d}`))]);
    return NextResponse.json({ ok: true, all: all || {}, days: Object.fromEntries(days.map((d, i) => [d, per[i] || {}])) });
}
