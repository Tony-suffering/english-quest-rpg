'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_10 from '@/data/english/toeic-test-10';
import TOEIC_EXPLAIN_10 from '@/data/english/toeic-explain-10';

export default function ScorepassTest10Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_10} explain={TOEIC_EXPLAIN_10} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
