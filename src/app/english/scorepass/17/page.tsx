'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_17 from '@/data/english/toeic-test-17';
import TOEIC_EXPLAIN_17 from '@/data/english/toeic-explain-17';

export default function ScorepassTest17Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_17} explain={TOEIC_EXPLAIN_17} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
