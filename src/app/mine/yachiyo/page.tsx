import type { Metadata } from 'next';
import YachiyoApp, { type YachiyoData } from './YachiyoApp';
import DATA from '@/data/english/mine/yachiyo.json';

/**
 * その人専用のアプリ 2人目: /mine/yachiyo
 *
 * note のメンバーシップの掲示板に書いてくれた2つの希望から作った。数学を英語で解く4部屋と、広島の地図の上の道案内。
 * 中身は src/data/english/mine/yachiyo.json、絵は public/mine/yachiyo/art、声は public/mine/yachiyo/voice(scripts/mine-voice-kokoro.py)。
 * 呼び名だけを出す。検索には出さない。
 */

export const metadata: Metadata = {
    title: 'Yachiyoさんの英語',
    description: 'Yachiyoさん1人のために作った英語アプリ。',
    robots: { index: false, follow: false },
};

export default function YachiyoPage() {
    return <YachiyoApp data={DATA as unknown as YachiyoData} />;
}
