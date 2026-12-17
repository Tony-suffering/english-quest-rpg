'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_18 from '@/data/english/toeic-test-18';
import TOEIC_EXPLAIN_18 from '@/data/english/toeic-explain-18';

export default function ScorepassTest18Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_18} explain={TOEIC_EXPLAIN_18} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
