'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_19 from '@/data/english/toeic-test-19';
import TOEIC_EXPLAIN_19 from '@/data/english/toeic-explain-19';

export default function ScorepassTest19Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_19} explain={TOEIC_EXPLAIN_19} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
