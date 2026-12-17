'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_22 from '@/data/english/toeic-test-22';
import TOEIC_EXPLAIN_22 from '@/data/english/toeic-explain-22';

export default function ScorepassTest22Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_22} explain={TOEIC_EXPLAIN_22} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
