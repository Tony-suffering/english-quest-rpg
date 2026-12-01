import PACK from '@/data/english/duel-words-toeic.json';
import Catch, { type CatchWord } from './Catch';

/**
 * WORD DUEL つかまえる(試作)。
 * 本人(2026-12-01)「みんながやっているゲームとなぜか？ポケモンGOもいい感じ。ポケモンGO要素も入るのかな」→「やって」
 * 順番をひっくり返す案の入口: つかまえる(30秒・毎日・誰でも)→ 集める(図鑑990)→ 戦う(カード対戦は奥)。
 * 街に言葉が出ている。押すと出会う。意味が分かればつかまって、図鑑に入る。外すと逃げる(次の入れ替わりで、また出る)。
 * 出る言葉は1時間ごとに入れ替わる(日付と時刻で決まる)。点数帯の高い言葉ほど、めったに出ない。
 * 記録はゲーム本体と同じ場所(duel:progress:v1:<箱>)に書くので、つかまえた言葉はそのまま本体の図鑑と対戦に出る。
 * iwasaki とトニオラボで同じファイルを置く。
 */
type W = { id: string; word: string; pos: string; ja: string; line: string; lineJa: string; band: number; extra?: boolean };
const WORDS: CatchWord[] = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra).map(c => ({ id: c.id, w: c.word, ja: c.ja, b: c.band, p: c.pos, l: c.line, lj: c.lineJa }));

export default function CatchPage() {
    return <Catch pack={(PACK as unknown as { id: string }).id} words={WORDS} />;
}
