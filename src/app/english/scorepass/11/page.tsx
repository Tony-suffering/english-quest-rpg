'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_11 from '@/data/english/toeic-test-11';
import TOEIC_EXPLAIN_11 from '@/data/english/toeic-explain-11';

export default function ScorepassTest11Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_11} explain={TOEIC_EXPLAIN_11} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
