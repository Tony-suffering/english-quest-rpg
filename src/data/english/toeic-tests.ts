/**
 * 模試レジストリ (とにおラボ版)。切替UI(ToeicBooklet)が参照する一覧。
 * 正本は iwasaki-naisou-website の同名ファイル。ここには公開する回だけを載せる。
 */
export interface ToeicTestEntry {
    id: string;      // test.id と一致 (例 "toeic-test-10")
    n: string;       // 表示番号
    href: string;    // ルート
    reading: boolean; // Reading専用なら true
}

export const TOEIC_TESTS: ToeicTestEntry[] = [
    { id: 'toeic-test-10', n: '10', href: '/english/scorepass/10', reading: false },
    { id: 'toeic-test-11', n: '11', href: '/english/scorepass/11', reading: true },
];
