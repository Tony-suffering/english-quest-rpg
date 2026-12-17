'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_14 from '@/data/english/toeic-test-14';
import TOEIC_EXPLAIN_14 from '@/data/english/toeic-explain-14';

export default function ScorepassTest14Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_14} explain={TOEIC_EXPLAIN_14} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
