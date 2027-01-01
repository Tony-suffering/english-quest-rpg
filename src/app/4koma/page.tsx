import type { Metadata } from 'next';
import Link from 'next/link';
import { getList } from './list';

const title = '実話の英語4コマ | とにお英語ラボ', description = '英会話で本当に言ってしまった英語を、そのとおりに描いた4コマ漫画。笑ったら、正しい英語を1つだけ持って帰れます。';
export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
    const top = (await getList().catch(() => []))[0];
    const images = top ? [{ url: top.poster, width: 540, height: 960, alt: top.hook }] : undefined;
    return { title, description, alternates: { canonical: '/4koma' }, openGraph: { title, description, url: '/4koma', type: 'website', locale: 'ja_JP', images } };
}

export default async function Page() {
    const list = await getList();
    return (
        <main className="min-h-screen bg-stone-50 px-4 pb-20 pt-10 text-stone-900">
            <div className="mx-auto max-w-[560px]">
                <p className="text-[12px] tracking-[0.16em] text-stone-500">とにお英語ラボ</p>
                <h1 className="mt-1 text-[24px] font-bold leading-snug">実話の英語4コマ</h1>
                <p className="mt-2 text-[14px] leading-relaxed text-stone-600">英会話で本当に言ってしまった英語を、そのとおりに描いた。</p>
                {!list.length && <p className="mt-16 text-center text-[14px] text-stone-500">もうすぐ1本目が出ます。</p>}
                {list.map((k, i) => (
                    <article key={k.id} className="mt-10">
                        <h2 className="text-[17px] font-bold leading-snug"><Link href={`/4koma/${k.id}`}>{k.hook}</Link></h2>
                        <Link href={`/4koma/${k.id}`} className="mt-3 block">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={k.manga} alt={`4コマ漫画: ${k.hook}。言った英語は ${k.said} 正しくは ${k.correct}`} width={1024} height={1656} loading={i < 2 ? 'eager' : 'lazy'} className="h-auto w-full rounded-xl border border-stone-200 bg-white" />
                        </Link>
                        <Link href={`/4koma/${k.id}#video`} className="mt-2 inline-flex min-h-[44px] items-center text-[14px] font-bold text-emerald-700 underline underline-offset-4">本人の声で聞く(動画)</Link>
                    </article>
                ))}
            </div>
        </main>
    );
}
