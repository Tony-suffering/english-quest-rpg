'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_13 from '@/data/english/toeic-test-13';
import TOEIC_EXPLAIN_13 from '@/data/english/toeic-explain-13';

export default function ScorepassTest13Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_13} explain={TOEIC_EXPLAIN_13} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
