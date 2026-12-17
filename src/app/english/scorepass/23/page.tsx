'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_23 from '@/data/english/toeic-test-23';
import TOEIC_EXPLAIN_23 from '@/data/english/toeic-explain-23';

export default function ScorepassTest23Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_23} explain={TOEIC_EXPLAIN_23} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
