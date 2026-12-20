import { NextResponse } from 'next/server';
import { aliveSince, claimSeat, closeSeat, countWaiting, joinSeat, makeSeat, putAnswer, putChat, seeRoom } from '@/lib/mon-net';

// 相棒バトル(/battle)の席。名前も端末の印も受け取らない。読めるのは、合言葉を知っている部屋の、相棒の属性と答えの列だけ。
export const dynamic = 'force-dynamic';
const CODE = /^[A-Z2-9]{6}$/, EL = /^(fire|water|grass)$/;

export async function GET(request: Request) {
    try {
        const q = new URL(request.url).searchParams, code = q.get('code') || '';
        if (!code) return NextResponse.json({ success: true, waiting: await countWaiting() });
        if (!CODE.test(code)) return NextResponse.json({ success: false }, { status: 400 });
        const who = q.get('who') === '1' ? 1 : 0;
        const d = await seeRoom(code, who, Math.max(0, Number(q.get('chat')) || 0));
        if (!d) return NextResponse.json({ success: false, error: 'no room' }, { status: 404 });
        const other = who === 1 ? d.room.host_seen : d.room.guest_seen;
        return NextResponse.json({ success: true, joined: !!d.room.guest_joined, seed: d.room.seed, hostEl: d.room.host_el, guestEl: d.room.guest_el, answers: d.answers, chat: d.chat, away: !!d.room.guest_joined && (!other || other < aliveSince()) });
    } catch (error) {
        console.error('Error reading mon room:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const b = await request.json().catch(() => ({}));
        const code = typeof b.code === 'string' && CODE.test(b.code) ? b.code : '';
        if (b.op === 'close') { if (code) await closeSeat(code); return NextResponse.json({ success: true }); }
        if (b.op === 'say') {
            // 文字のチャット: 60字まで。改行と制御文字は消す。リンクは通さない(知らない人どうしなので、外へ連れ出す道を作らない)
            const text = String(b.text || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
            if (!code || !text || /https?:|www\.|\.(com|jp|net|org|io|me|ly|gg)\b|[\w.+-]+@[\w-]+\./i.test(text)) return NextResponse.json({ success: false, error: 'text' }, { status: 400 });
            return NextResponse.json({ success: await putChat(code, b.who === 1 ? 1 : 0, text) });
        }
        if (b.op === 'answer') {
            const round = Number(b.round), who = b.who === 1 ? 1 : 0, ms = Math.max(0, Math.min(60000, Math.round(Number(b.ms) || 0)));
            if (!code || !Number.isInteger(round) || round < 0 || round > 80) return NextResponse.json({ success: false }, { status: 400 });
            const word = typeof b.word === 'string' && /^[a-z0-9]{2,12}$/i.test(b.word) ? b.word : null;   // 撃った技の言葉の番号
            // 自分の山の言葉: 英語|意味 を 80字まで。リンクや記号だらけの文は捨てる
            const raw = typeof b.txt === 'string' ? b.txt.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 80) : '';
            const txt = raw && raw.includes('|') && !/https?:|www\.|\.com|\.jp/i.test(raw) ? raw : null;
            await putAnswer(code, round, who, b.ok === true, ms, word, txt);
            return NextResponse.json({ success: true });
        }
        if (!EL.test(b.el || '')) return NextResponse.json({ success: false }, { status: 400 });
        // 座る: 合言葉つきならその席へ。無ければ、いちばん長く待っている席へ。誰もいなければ自分の席を作る(move = 待っている途中。先の席が見つかったときだけ移る)
        if (b.op === 'join') {
            const r = code ? await joinSeat(code, b.el) : null;
            return NextResponse.json(r ? { success: true, code: r.code, who: 1, seed: r.seed, hostEl: r.host_el, guestEl: r.guest_el } : { success: false, error: 'full' });
        }
        const r = await claimSeat(b.el, b.op === 'move' ? code || undefined : undefined);
        if (r) return NextResponse.json({ success: true, code: r.code, who: 1, seed: r.seed, hostEl: r.host_el, guestEl: r.guest_el });
        if (b.op === 'move') return NextResponse.json({ success: true, code: null });
        const m = await makeSeat(b.el);
        return NextResponse.json({ success: true, code: m.code, who: 0, seed: m.seed, hostEl: m.host_el, guestEl: null });
    } catch (error) {
        console.error('Error in mon room:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
