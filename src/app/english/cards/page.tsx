import type { Metadata } from 'next';
import CardsClient from './CardsClient';

/**
 * 自分のカード: /english/cards
 *
 * 生徒ページ(/english/students/<slug>)と同じフル機能のカード画面を、合言葉なしで誰でも使える形にしたもの。
 * 中身は使う人が自分で入れる。保存先はその人の端末だけ(local-api)。作者の D1 にはつながない。
 * 試しに置いている住所なので、検索には出さない。
 */
export const metadata: Metadata = {
    title: '自分のカード | とにおラボ',
    description: '自分の英語を入れて、カレンダーとカードで回す。保存はこの端末の中だけ。',
    robots: { index: false, follow: false },
};

export default function CardsPage() {
    return <CardsClient />;
}
