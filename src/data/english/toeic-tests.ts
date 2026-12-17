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
    { id: 'toeic-test-12', n: '12', href: '/english/scorepass/12', reading: true },
    { id: 'toeic-test-13', n: '13', href: '/english/scorepass/13', reading: true },
    { id: 'toeic-test-14', n: '14', href: '/english/scorepass/14', reading: true },
    { id: 'toeic-test-15', n: '15', href: '/english/scorepass/15', reading: true },
    { id: 'toeic-test-16', n: '16', href: '/english/scorepass/16', reading: true },
    { id: 'toeic-test-17', n: '17', href: '/english/scorepass/17', reading: true },
    { id: 'toeic-test-18', n: '18', href: '/english/scorepass/18', reading: true },
    { id: 'toeic-test-19', n: '19', href: '/english/scorepass/19', reading: true },
    { id: 'toeic-test-20', n: '20', href: '/english/scorepass/20', reading: true },
    { id: 'toeic-test-21', n: '21', href: '/english/scorepass/21', reading: true },
    { id: 'toeic-test-22', n: '22', href: '/english/scorepass/22', reading: true },
    { id: 'toeic-test-23', n: '23', href: '/english/scorepass/23', reading: true },
];
