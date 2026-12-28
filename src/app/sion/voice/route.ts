import { sign } from './key';

export const runtime = 'nodejs';
export const maxDuration = 30;
const HOW = '26歳の日本人女性。書庫の番人。静かで、やさしく、少し照れ屋。近い距離で、落ち着いた標準語で、ゆっくり話す。英語の文は、はっきり、学ぶ人が聞き取れる速さで。';

export async function POST(req: Request) {
    let t = '', k = '';
    try { const b = await req.json(); t = String(b.t || ''); k = String(b.k || ''); } catch { /* 下で断る */ }
    if (!t || t.length > 300 || k !== sign(t)) return new Response(null, { status: 403 });
    try {
        const r = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST', signal: AbortSignal.timeout(20_000),
            headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
            body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: 'marin', input: t, instructions: HOW, response_format: 'mp3' }),
        });
        if (!r.ok || !r.body) return new Response(null, { status: 502 });
        return new Response(r.body, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
    } catch { return new Response(null, { status: 502 }); }
}
