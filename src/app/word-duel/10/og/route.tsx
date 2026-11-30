import { ImageResponse } from 'next/og';

/**
 * きょうの10問を LINE や X に貼ったときに出る絵。点と時間が入る。
 *   /word-duel/10/og?d=20261130&v=7-41   挑戦状(7問・41秒)
 *   /word-duel/10/og?d=20261130          点なし(きょうの10問)
 * 日本語の字は、使う文字だけを Google Fonts から取る。取れなかったら、英語と数字だけの絵にする。
 */
const GOLD = '#F6C85F';

async function jpFont(text: string): Promise<ArrayBuffer | null> {
    try {
        const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@900&text=${encodeURIComponent(text)}`)).text();
        const m = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
        if (!m) return null;
        const r = await fetch(m[1]);
        return r.ok ? await r.arrayBuffer() : null;
    } catch { return null; }
}

export async function GET(req: Request) {
    const sp = new URL(req.url).searchParams;
    const d = /^20\d{6}$/.test(sp.get('d') || '') ? (sp.get('d') as string) : '';
    const m = /^(\d{1,2})-(\d{1,4})$/.exec(sp.get('v') || '');
    const vs = m && Number(m[1]) <= 10 ? { s: Number(m[1]), t: Number(m[2]) } : null;
    const day = d ? `${Number(d.slice(4, 6))}月${Number(d.slice(6, 8))}日` : '';
    const JA = { head: `きょうの10問　${day}`, from: '友だちからの挑戦状', sec: '秒', ask: '同じ10問、超えられる？', open: 'きょうは全員、同じ10問。', sub: '1分で終わる。登録なし・無料。' };
    const font = await jpFont(Object.values(JA).join('') + '0123456789/ WORDUEL');
    const T = font ? JA : { head: `TODAY'S 10  ${d ? `${d.slice(4, 6)}/${d.slice(6, 8)}` : ''}`, from: 'A CHALLENGE', sec: 's', ask: 'SAME 10 WORDS. CAN YOU BEAT THIS?', open: 'SAME 10 WORDS FOR EVERYONE.', sub: '1 MINUTE. FREE.' };
    return new ImageResponse(
        (
            <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', background: '#0B0907', color: '#FFF8E2', fontFamily: font ? 'JP' : 'serif' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${new URL(req.url).origin}/duel/lp/og-bg.jpg`} width={1200} height={630} alt="" style={{ position: 'absolute', left: 0, top: 0, opacity: 0.5 }} />
                <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, display: 'flex', background: 'linear-gradient(180deg, rgba(11,9,7,.55), rgba(11,9,7,.2) 45%, rgba(11,9,7,.85))' }} />
                <div style={{ position: 'absolute', left: 24, top: 24, width: 1152, height: 582, display: 'flex', border: `4px solid ${GOLD}`, borderRadius: 28 }} />
                <div style={{ position: 'relative', width: 1200, height: 630, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', fontSize: 44, letterSpacing: 10, color: GOLD }}>WORD DUEL</div>
                    <div style={{ display: 'flex', fontSize: 30, letterSpacing: 4, color: '#E8D9A8', marginTop: 4 }}>{T.head}</div>
                    {vs ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ display: 'flex', fontSize: 30, color: '#2A1F08', background: GOLD, borderRadius: 999, padding: '4px 30px', marginTop: 22 }}>{T.from}</div>
                            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 6 }}>
                                <div style={{ display: 'flex', fontSize: 210, lineHeight: 1, color: '#FFF6C8' }}>{vs.s}</div>
                                <div style={{ display: 'flex', fontSize: 84, color: '#FFF6C8', marginLeft: 14 }}>/ 10</div>
                                <div style={{ display: 'flex', fontSize: 84, color: GOLD, marginLeft: 54 }}>{vs.t}{T.sec}</div>
                            </div>
                            <div style={{ display: 'flex', marginTop: 8 }}>
                                {Array.from({ length: 10 }, (_, k) => <div key={k} style={{ display: 'flex', width: 46, height: 46, borderRadius: 10, margin: '0 6px', background: k < vs.s ? '#34D399' : 'rgba(255,255,255,.16)', border: k < vs.s ? '2px solid #34D399' : '2px solid rgba(255,255,255,.4)' }} />)}
                            </div>
                            <div style={{ display: 'flex', fontSize: 46, marginTop: 24, color: '#FFF6C8' }}>{T.ask}</div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ display: 'flex', fontSize: 92, marginTop: 50, color: '#FFF6C8' }}>{T.open}</div>
                            <div style={{ display: 'flex', fontSize: 40, marginTop: 30, color: '#E8D9A8' }}>{T.sub}</div>
                        </div>
                    )}
                </div>
            </div>
        ),
        { width: 1200, height: 630, fonts: font ? [{ name: 'JP', data: font, weight: 900, style: 'normal' }] : undefined },
    );
}
