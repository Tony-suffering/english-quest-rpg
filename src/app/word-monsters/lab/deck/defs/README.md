# 言葉の足し方(deck/defs)

1. `defs/` にファイルを1つ作り、`Record<string, Def>` を export する。型と道具は `../kit` からだけ import する。
2. `defs/index.ts` の `DEFS` に `...自分の定数,` を1行足す。これで ごほうび・相手の言葉・ことば帳に出る。
3. キーは `/quest/words.json` の `w` と同じつづり(点数帯・意味・例文は そこから引かれる)。

```ts
import { cutNext, hit, type Def } from '../kit';
export const MINE: Record<string, Def> = {
    deduct: { cat: 'deny', cost: 1, n: 8, d: '相手の次の攻撃から 差し引く',
        play: p => { cutNext(p.run, p.n); return `相手の次の攻撃から ${p.n} を差し引く`; },
        ai: a => a.inc >= 6 ? 82 : a.inc > 0 ? 50 : 0 },
};
```

- **play**: 道具で状態を変え、起きた事を日本語1文で返す(効かなかった時は 理由を返す)。数字は `p.n` を使う(みがくと1.5倍になる)。
  傷は `hit`(力・誓いこみ) / 守りは `addBlk` / 体力は `heal` / 引くは `drawN` / 借りは `debt`・`myDebt`。
  相手の次の手は `voidNext` 消す・`delayNext` 延ばす・`skipNext` 抜かす・`swapNext` 入れかえ・`stealNext`+`foeAct` 奪って使う・`cutNext` 引く・`halveNext`・`divertNext`・`banNext`。
- **ai**: いま出す値打ち。0 = 出さない / 50 = ふつうの攻撃 / 70〜90 = いま効く場面 / 95より上 = 何より先(引く・ずっと続く強化)。`a.inc` は このままだと受ける傷、`a.q0` は相手の次の手。
- **強さの目安**(気力1で): 500点級 = 傷6・守り6・素直な1つの効果。600 = 条件つきで8前後。700 = ひねり1つ(先送り・賭け)で10前後。800 = 相手の物を奪う・向きを変える。900 = さかのぼる・旅の間ずっと残る。試合を決める札は `x: true`(1戦に1回)か 気力2。
- **意味からずれた効果を作らない。** 「その言葉の日本語の意味を知っていれば 何が起きるか言える」事が条件。こじつけになる言葉は入れない。同じ意味の言葉は 同じ効き方でよい。
- 足したら `node scripts/lab-deck-play.mjs --sim 2000` で 勝率が大きく動いていないか見る。
