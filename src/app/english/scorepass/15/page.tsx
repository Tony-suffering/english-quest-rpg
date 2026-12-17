'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_15 from '@/data/english/toeic-test-15';
import TOEIC_EXPLAIN_15 from '@/data/english/toeic-explain-15';

export default function ScorepassTest15Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_15} explain={TOEIC_EXPLAIN_15} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
