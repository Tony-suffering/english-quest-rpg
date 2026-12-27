/** 力だめし(quest/Check.tsx)の検証の席。点数ごとの人が、どの帯から始まるかを数える。
 *  使い方: npx tsx scripts/duel-check-sim.mts */
import { thetaForTotal, wordItem, p3 } from '../src/components/toeic/toeicIrt';
import { newCheck, answerCheck, planBand, BANDS } from '../src/app/word-duel/quest/checkRules';
for (const honest of [1, .5]) {
    console.log(honest === 1 ? '分からない時は「知らない」を押す人' : '半分は 当てずっぽうで押す人');
    for (const total of [350, 450, 500, 550, 600, 700, 800, 900, 950]) {
        const th = thetaForTotal(total), n: Record<number, number> = {}; let q = 0, clock = 0; const N = 4000;
        for (let i = 0; i < N; i++) {
            let c = newCheck();
            while (c.result === undefined) { const know = Math.random() < p3(wordItem(c.band), th), ok = know || (Math.random() > honest && Math.random() < 1 / 3); c = answerCheck(c, ok); q++; }
            n[c.result] = (n[c.result] || 0) + 1; clock += p3(wordItem(planBand(c.result, 700)), th);
        }
        console.log(String(total).padStart(4), BANDS.map(b => `${b}:${Math.round((n[b] || 0) / N * 100)}%`.padEnd(9)).join(''), `${(q / N).toFixed(1)}問`, `時計塔の語を知っている割合 ${(clock / N * 100).toFixed(0)}%(前 ${(p3(wordItem(700), th) * 100).toFixed(0)}%)`);
    }
}
