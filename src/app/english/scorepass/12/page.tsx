'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_12 from '@/data/english/toeic-test-12';
import TOEIC_EXPLAIN_12 from '@/data/english/toeic-explain-12';

export default function ScorepassTest12Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_12} explain={TOEIC_EXPLAIN_12} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
