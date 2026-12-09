import './fonts.css';

/**
 * /mine の3ページ(入口・見本・手順)で使う書体。
 * 2026-12-09 に next/font/google がビルドで落ちるようになった(Google の返す書体の URL に拡張子が無く、Next の読み取りが null で止まる)。
 * 書体は同じまま、CSS の読み込みに替えた。使う側は前と同じく .variable を付けるだけ。
 */
export const mincho = { variable: 'mine-font-ja' };
export const serif = { variable: 'mine-font-en' };
