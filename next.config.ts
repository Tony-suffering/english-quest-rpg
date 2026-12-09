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
    return [{ source: '/', destination: '/english/home', permanent: false }];
  },
  // カード対戦の絵・声・曲。サイトは Cloudflare の後ろに Vercel があり、指定が無いと Cloudflare は1枚ごとに Vercel まで確認に行く(1枚 0.4〜0.6 秒)。
  // 端末には1日、Cloudflare には30日、保存させる。ファイルを差し替えたら、古い版が少しのあいだ出てもいい(stale-while-revalidate)。manifest.json は対象外(いつも最新を取る)
  async headers() {
    return [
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
