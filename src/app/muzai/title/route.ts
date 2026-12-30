/** 動画の題を、YouTube の公式の窓口(oEmbed)で聞く。字幕は取りに行かない(機械で取りに行くと止められる。12/30 に確認) */
export const runtime = 'nodejs';
export async function GET(req: Request) {
    const v = new URL(req.url).searchParams.get('v') || '';
    if (!/^[\w-]{11}$/.test(v)) return Response.json({ ok: false }, { status: 400 });
    try {
        const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v}`)}`, { signal: AbortSignal.timeout(6000), next: { revalidate: 86400 } });
        if (!r.ok) return Response.json({ ok: false });
        const j = await r.json();
        return Response.json({ ok: true, title: String(j.title || '').slice(0, 120), who: String(j.author_name || '').slice(0, 60) }, { headers: { 'cache-control': 'public, s-maxage=86400' } });
    } catch { return Response.json({ ok: false }); }
}
