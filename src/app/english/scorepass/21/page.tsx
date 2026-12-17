'use client';

import ToeicBooklet from '@/components/toeic/ToeicBooklet';
import TOEIC_TEST_21 from '@/data/english/toeic-test-21';
import TOEIC_EXPLAIN_21 from '@/data/english/toeic-explain-21';

export default function ScorepassTest21Page() {
    // とにおラボのスマホは上に 56px の固定の帯がある (src/app/english/layout.tsx)
    return <ToeicBooklet test={TOEIC_TEST_21} explain={TOEIC_EXPLAIN_21} fixedTop={{ mobile: 56, desktop: 0 }} />;
}
