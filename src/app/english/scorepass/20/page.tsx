'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_20 from '@/data/english/toeic-test-20';
import TOEIC_EXPLAIN_20 from '@/data/english/toeic-explain-20';

export default function ScorepassTest20Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_20} explain={TOEIC_EXPLAIN_20} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
