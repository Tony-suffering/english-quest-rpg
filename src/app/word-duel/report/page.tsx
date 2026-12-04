import type { Metadata } from 'next';
import Report from './Report';

/**
 * WORD DUEL KIDS の記録。本人の端末のまとめを見る・先生に送る・送られたまとめを先生が見る。
 * 中身は Report.tsx。サーバーには何も預けない(まとめは、リンクの # のうしろに入る)。
 */
export const metadata: Metadata = { title: 'きろく | WORD DUEL KIDS', description: 'おぼえた言葉のきろく。先生に送れる。', robots: { index: false } };

export default function ReportPage() {
    return <Report />;
}
