'use client';
/**
 * 第一夜。Koe.tsx を そのまま出し、最初の語りだけ 前口上(script.ts の preOf)に替える。
 * 前口上は Koe.tsx の NIGHT から 3行を借りるので、NIGHT を読む所を この小さい部品に分けた(入口の画面に Koe.tsx まで読ませないため。この部品は 押したあとで読む)。
 */
import { useMemo, type ComponentProps } from 'react';
import Koe, { NIGHT, type L } from '../../word-duel/quest/Koe';
import type { Solo } from '../../word-duel/quest/solo';
import { addEn } from '../../word-duel/quest/koeEn';
import { preOf } from './script';
import { EN } from './script-en';

/** 前口上の行の英語を、語りの部品が引く表に足す(右上の English で 前口上も英語になる) */
addEn(EN);

/** 前口上。並びは 開いている間 変えない(Koe は 開いた時の並びを 最後まで使う) */
const PRE = preOf(NIGHT);

type Props = Omit<ComponentProps<typeof Koe>, 'solo'> & { /** ほかの夜と同じ形で受けて、ここで night を足す */ solo: Solo };

export default function KoeFirst({ solo, ...rest }: Props) {
    const withPre = useMemo<Solo<L>>(() => ({ ...solo, night: PRE }), [solo]);
    return <Koe {...rest} solo={withPre} />;
}
