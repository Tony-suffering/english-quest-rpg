import { LINES_X500 } from './defs/x500';
import { LINES_X600 } from './defs/x600';
import { LINES_X700 } from './defs/x700';
import { LINES_X800 } from './defs/x800';
import { LINES_X900 } from './defs/x900';
/* 例文の差しかえ。元の例文が 魔王・勇者の口調の言葉だけ、職場の真顔の調子に置きかえる。 */
export const LINES: Record<string, { l: string; lj: string }> = {
    postpone: { l: 'We will postpone the meeting about being late. Nobody came on time.', lj: '遅刻についての会議は延期します。誰も時間どおりに来なかったので。' },
    warranty: { l: 'The warranty covers everything except the part that broke.', lj: '保証はすべてが対象です。壊れた部分を除いて。' },
    recruit: { l: 'We need to recruit someone who reads the emails. One person would be enough.', lj: 'メールを読む人を採用しないといけない。1人でいい。' },
    ...LINES_X500, ...LINES_X600, ...LINES_X700, ...LINES_X800, ...LINES_X900,
};
