import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Capacitor用に静的エクスポート（オプション: Web版とモバイル版で分ける場合は環境変数で制御）
  // output: 'export',
  // images: { unoptimized: true }, // 静的エクスポート時は必要

  eslint: {
    // より迅速にビルドするため、ESLint エラーでビルドを失敗させない
    ignoreDuringBuilds: true,
  },
  typescript: {
    // 型エラーで本番ビルドを止めない（実行時に問題ない範囲で）
    ignoreBuildErrors: true,
  },
  turbopack: {
    // ワークスペースルートの誤検出を防ぐ
    root: process.cwd(),
  },
  // トップは最新のホーム(/english/home、Cloudflare の tonio-build が返す)へ(2026-12-09 本人「これもう古いからいらない。home のところのやつが最新のHP」)。
  // 古いトップ(src/app/page.tsx)は消さずに残す。戻すときはこの redirects を消す
  async redirects() {
    return [
      { source: '/', destination: '/english/home', permanent: false },
      // TikTok やインスタは 投稿文の URL を押せない。手で打てる短い入口(2026-12-24 第0話「さめた茶碗」)
      { source: '/chawan', destination: '/word-monsters/chawan?ref=sns', permanent: false },
      { source: '/english/toeic/manga', destination: '/sanji', permanent: false },   // 漫画「三時の町」(会社サイト側と同じ住所で来た人)
      { source: '/koe', destination: '/word-monsters/koe?ref=sns', permanent: false },   // 声の国の別の入口(同じく 手で打てる短い道)
    ];
  },
  // カード対戦の絵・声・曲。サイトは Cloudflare の後ろに Vercel があり、指定が無いと Cloudflare は1枚ごとに Vercel まで確認に行く(1枚 0.4〜0.6 秒)。
  // 端末には1日、Cloudflare には30日、保存させる。ファイルを差し替えたら、古い版が少しのあいだ出てもいい(stale-while-revalidate)。manifest.json は対象外(いつも最新を取る)
  async headers() {
    return [
      // ほかの置き場の絵・音・動画(gacha / slot / duel の official・quest・anthem など)。2026-12-10 に本番で測ったら、Cloudflare が1枚ごとに Vercel へ確かめに行っていて(REVALIDATED)1枚 0.8〜1.7 秒かかっていた。 個別の指定より前に置く(同じ見出しは後ろの指定が勝つので、/duel などの30日はそのまま残る)
      // 同じ名前で描き直すことがあるので、Cloudflare は1日。急いで差し替えたいときはファイル名を変えるか、URL に ?v= を付ける。manifest(.json / .webmanifest)は拡張子が違うので入らない
      { source: '/:all*(webp|png|jpg|jpeg|gif|svg|avif|mp3|mp4|webm|wav|ogg|m4a|glb|gltf|woff2)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' }, { key: 'CDN-Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      // SCOREPASS 模試の音声と写真 (public/toeic)。差し替えるときはファイル名を変えるか、Cloudflare の古い版が消えるのを待つ
      { source: '/toeic/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800' }, { key: 'CDN-Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }] },
      { source: '/karuta/:dir(art|voice)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800' }, { key: 'CDN-Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }] },
      { source: '/duel/:dir(art|art-s|voice|bgm|sfx|opening|story|lp|3d)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800' }, { key: 'CDN-Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }] },
      // 旅の子・背景・人物の絵(2026-12-09 開発室 craft-04.3)。指定が無いと4時間で Cloudflare が Vercel へ確かめに行っていた。描き直しは同じ名前で出すことがあるので、Cloudflare は1日にとどめる
      { source: '/:dir(monster|study-monster|quest)/:path(.*\.webp)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' }, { key: 'CDN-Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
  images: {
    // 外部画像ドメインの許可設定
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'imagedelivery.net',
        pathname: '/**',
      },
      // Supabase画像ストレージ（環境変数から取得 - 安全に処理）
      ...(process.env.NEXT_PUBLIC_SUPABASE_URL
        ? [{
          protocol: 'https' as const,
          hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname,
          pathname: '/**',
        }]
        : []),
      ...(process.env.NEXT_PUBLIC_FINANCE_SUPABASE_URL
        ? [{
          protocol: 'https' as const,
          hostname: new URL(process.env.NEXT_PUBLIC_FINANCE_SUPABASE_URL).hostname,
          pathname: '/**',
        }]
        : []),
    ],
  },
};

export default nextConfig;
