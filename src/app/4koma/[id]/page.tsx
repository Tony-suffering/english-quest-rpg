import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getList } from '../list';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const k = (await getList()).find((x) => x.id === id);
    if (!k) return {};
    const title = `${k.hook} | 実話の英語4コマ`, description = `言った英語は ${k.said} 正しくは ${k.correct} ${k.oshie}`;
    return {
        title, description, alternates: { canonical: `/4koma/${k.id}` },
        openGraph: { title, description, url: `/4koma/${k.id}`, type: 'article', locale: 'ja_JP', images: [{ url: k.manga, width: 1024, height: 1656, alt: k.hook }] },
        twitter: { card: 'summary_large_image', title, description, images: [k.manga] },
    };
}

export default async function Page({ params }: Props) {
    const { id } = await params;
    const list = await getList();
    const n = list.findIndex((x) => x.id === id);
    if (n < 0) notFound();
    const k = list[n], next = list[n + 1] || (n > 0 ? list[0] : null);
    return (
        <main className="min-h-screen bg-stone-50 px-4 pb-20 pt-8 text-stone-900">
            <div className="mx-auto max-w-[560px]">
                <Link href="/4koma" className="inline-flex min-h-[44px] items-center text-[13px] text-stone-500 underline underline-offset-4">実話の英語4コマ</Link>
                <h1 className="mt-1 text-[21px] font-bold leading-snug">{k.hook}</h1>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={k.manga} alt={`4コマ漫画: ${k.hook}`} width={1024} height={1656} className="mt-4 h-auto w-full rounded-xl border border-stone-200 bg-white" />
                <dl className="mt-5 rounded-xl border border-stone-200 bg-white p-4 text-[15px] leading-relaxed">
                    <dt className="text-[12px] text-stone-500">言った英語</dt><dd>{k.said}<span className="block text-[13px] text-stone-500">{k.yaku}</span></dd>
                    <dt className="mt-3 text-[12px] text-stone-500">正しくは</dt><dd className="font-bold text-emerald-700">{k.correct}<span className="block text-[13px] font-normal text-stone-600">{k.oshie}</span></dd>
                </dl>
                <h2 id="video" className="mt-8 scroll-mt-6 text-[15px] font-bold">本人の声で聞く</h2>
                <video src={k.video} poster={k.poster} controls playsInline preload="none" className="mx-auto mt-3 aspect-[9/16] w-full max-w-[360px] rounded-xl bg-stone-900" />
                {next && <Link href={`/4koma/${next.id}`} className="mt-8 flex min-h-[56px] items-center justify-center rounded-xl bg-emerald-700 px-4 text-center text-[15px] font-bold text-white">次の4コマ: {next.hook}</Link>}
            </div>
        </main>
    );
}
