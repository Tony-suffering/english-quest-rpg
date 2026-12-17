'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_16 from '@/data/english/toeic-test-16';
import TOEIC_EXPLAIN_16 from '@/data/english/toeic-explain-16';

export default function ScorepassTest16Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_16} explain={TOEIC_EXPLAIN_16} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
