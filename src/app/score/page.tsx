import type { Metadata, Viewport } from 'next';
import ScoreMeterPage from './ScoreMeterPage';

export const metadata: Metadata = {
    title: 'TOEIC スコアメーター | とにおラボ',
    description: '旅で当てた言葉も、模試の答えも、1つの物差しで。いまの TOEIC の予想スコアと、その伸び。登録なし・無料。',
};
export const viewport: Viewport = { themeColor: '#0B0907' };

export default function Page() {
    return <ScoreMeterPage />;
}
