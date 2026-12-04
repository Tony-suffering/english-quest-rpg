import { Shippori_Mincho, Cormorant_Garamond } from 'next/font/google';

/** /mine の3ページ(入口・見本・手順)で使う書体。1か所で読む(ビルドのとき取りに行く回数を減らす)。 */
export const mincho = Shippori_Mincho({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-mine-ja', display: 'swap', preload: false });
export const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], style: ['normal', 'italic'], variable: '--font-mine-en', display: 'swap', preload: false });
