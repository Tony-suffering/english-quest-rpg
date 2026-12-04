import { redirect } from 'next/navigation';

/**
 * 子ども向けは、対戦の使い回しをやめて、一から作った「えいごかるた」(/karuta)へ移した。
 * 本人(2026-12-04)「まったく新しく全部子供向けにしないといけない。既存のやつを使ったらだめ」。
 * 60語の箱(duel-words-kids.json)と、箱ごとの切り替え(simple / bandNames)は残してある。
 */
export default function WordDuelKidsPage() {
    redirect('/karuta');
}
