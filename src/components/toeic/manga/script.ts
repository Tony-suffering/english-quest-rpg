/** 漫画「三時の町」のページの並び。1ステップ = 1めくり */
import SIZES from './sizes.json';
import type { ToeicTest } from '@/data/english/toeic-types';

export type Step =
    | { t: 'cover' }
    /** fx: burst = 白黒から色が広がる / drain = 色が抜ける */
    | { t: 'art'; img: string; alt: string; fx?: 'burst' | 'drain' }
    /** 聞く問題を1つずつ(Part 1/2) */
    | { t: 'one'; no: number; img: string }
    /** 看板の穴うめ(Part 5)。絵の中の白い板に文がのる */
    | { t: 'sign'; no: number; img: string }
    /** 時計が戻される。1回めでまちがえた人だけ、もう一度 白黒になる(全部1回めで当たっていれば出ない) */
    | { t: 'back'; from: number; to: number }
    /** 1セット = 前半のコマ → 問い → 後半のコマ */
    | { t: 'set'; part: 3 | 4 | 6 | 7; at: number; img: string }
    | { t: 'last' }
    | { t: 'end' };

export interface Chapter { id: string; time: string; title: string; sub: string; at: number }

const FX: Record<string, 'burst' | 'drain'> = { a3: 'burst', b3: 'burst', h01: 'burst', h03: 'drain', h12: 'burst', hall: 'burst' };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export function buildSteps(t: ToeicTest): { steps: Step[]; chapters: Chapter[] } {
    const steps: Step[] = [], chapters: Chapter[] = [];
    const ch = (id: string, time: string, title: string, sub: string) => chapters.push({ id, time, title, sub, at: steps.length });
    const art = (...xs: [string, string][]) => xs.forEach(([img, alt]) => steps.push({ t: 'art', img, alt, fx: FX[img] }));
    const signs = (a: number, b: number) => { range(a, b).forEach(no => steps.push({ t: 'sign', no, img: `s${no}` })); };
    const back = (from: number, to: number) => steps.push({ t: 'back', from, to });

    steps.push({ t: 'cover' });
    ch('p', '前の夜', 'もうひとつの放送', '大将軍が、寝られない');
    art(['p01', '夜の氷の海。大将軍コオリノスケは、放送を聞かないと寝られない。ラジオから、もうひとつの英語の放送が流れだす'], ['p02', '朝の四時。大将軍がトワキの小屋に来る。毎晩、同じ所で止まる放送がある。あれは、返事を待っている声だ'], ['p03', '海を凍らせて腹ですべる大将軍と、背中の一行'], ['p04', '霧の中に、紙のように白い町。時計塔は一時'], ['p05', '道に散らばった、ぬりつぶした丸。ぜんぶ町の外へ向いている'], ['p06', '町の人は、みんな止まっている。答えれば、その者の時間が進む'], ['p07', '時計の針に、黒い指のあとがある']);
    ch('1', '一時', '六つの、止まった場面', 'Part 1');
    range(1, 6).forEach(n => steps.push({ t: 'one', no: n, img: n <= 3 ? `a1-${n}` : `a2-${n - 3}` }));
    art(['a3', '料理人がにんじんを切り終え、電車が来る。一時なのに店じまいのいす。三時が、来たことがあるのだ']);
    back(1, 6);
    ch('2', '一時五分', '二十五の戸口', 'Part 2');
    art(['b1', '戸口で聞き合う人々。ヨツカゲが同じ音でまぜかえす。同じ音は、返事ではない']);
    range(7, 18).forEach(n => steps.push({ t: 'one', no: n, img: `q${n}` }));
    art(['b2', '昼めしはどこだ。さっき食ったろ。まっすぐ答えぬ返事が、いちばん多い']);
    range(19, 31).forEach(n => steps.push({ t: 'one', no: n, img: `q${n}` }));
    art(['b3', 'ヨツカゲが聞く側にまわる。返事が、届きだした']);
    back(7, 31);
    ch('3', '一時十分', '十三の立ち話', 'Part 3');
    t.part3.forEach((s, i) => steps.push({ t: 'set', part: 3, at: i, img: `c${s.questions[0].no}` }));
    back(32, 70);
    ch('4', '一時二十八分', '十の放送', 'Part 4');
    t.part4.forEach((s, i) => steps.push({ t: 'set', part: 4, at: i, img: `d${s.questions[0].no}` }));
    back(71, 100);
    art(['dz', '放送が終わった。ここからは、読むのか。大将軍がめがねをかける']);
    ch('5', '一時四十五分', '食われた看板', 'Part 5');
    art(['e1', '看板に穴があいている。フダノヅチが、紙を食べていた'], ['e2', 'だれもいない印刷所。茶は、まだ熱い。穴の前とうしろを見ろ']);
    signs(101, 115);
    art(['e3', '腹をこわしたフダノヅチをさする。刷りそこないを、もらっていたのだ']);
    signs(116, 130);
    art(['e4', '三十の看板がもどる。最後に出てきた白い紙に、201 の数字']);
    back(101, 130);
    ch('6', '一時五十五分', '抜けた一行', 'Part 6');
    t.part6.forEach((s, i) => steps.push({ t: 'set', part: 6, at: i, img: `f${String(s.questions[0].no).slice(1)}` }));
    back(131, 146);
    ch('7', '二時五分', '十五組の紙', 'Part 7');
    [...t.part7single, ...t.part7multiple].forEach((s, i) => steps.push({ t: 'set', part: 7, at: i, img: `g${String(s.questions[0].no).slice(1)}` }));
    back(147, 200);
    ch('8', '三時', '二百一番', '');
    art(['h01', '二百の問いに、二百の返事が届いた'], ['h02', '黒い指が、針をつかむ。はい、そこまで'], ['h03', '針が戻される。伊藤さんのズボンが、糸にほどけていく'], ['h04', '間に合わせているのです。三十一年、一日も遅れずに'], ['h05', '三時になれば、模試は閉じられます。みんな、まるをつけて出ていった'], ['h06', '大将軍は、斧を置いて塔をのぼる'], ['h07', 'わしは、四十年寝なかった'], ['h08', '寝てみた。朝は、来た。問いが、ひとつ残っている'], ['h09', '二百一番。この人は、三時のあと、何をする']);
    steps.push({ t: 'last' });
    art(['h10', 'この町の放送だ。八十八番。終わりまで、聞いていないのだ'], ['h11', '八十人の若い印刷工。印刷機なら、ぼくらが回してます'], ['h12', '針が、十二を越える'], ['h13', '三時、一分'], ...('hall' in SIZES ? [['hall', '全員、いた。戸口の二十五人も、ペンギンの大将軍も、葉っぱの鹿も'] as [string, string]] : []), ['h14', '土曜の朝が来た。結婚式、発表、夜の船'], ['h15', '乾杯。号外は、一分遅れた。ええ、はじめて'], ['h16', '教室。大将軍は、立ったまま寝た'], ['h17', '閉じても、町はある。……どうぞ']);
    steps.push({ t: 'end' });
    return { steps, chapters };
}

/** 何問めまで済んだかで、町の時計を進める(本番の時間配分: L 45分 / P5 10分 / P6 10分 / P7 55分)。一時からの分 */
export function townMinutes(done: number): number {
    const T: [number, number][] = [[0, 0], [6, 5], [31, 10], [70, 28], [100, 45], [130, 55], [146, 65], [200, 119]];
    for (let i = 1; i < T.length; i++) if (done <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + ((done - a) / (b - a)) * (y - x); }
    return 119;
}
