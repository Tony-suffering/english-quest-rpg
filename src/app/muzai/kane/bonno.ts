import { SHELF } from '../shelf';

/**
 * 除夜の鐘の108打。1打に、煩悩が1つ。
 * 半分は見本の棚の動画で本当に言っていた言葉(言った瞬間が流れる)。残りは、年の瀬にだれもが思い当たる言葉。
 * 英語は、アメリカの大人がその場で口にする短い1文。最後の108打めだけは決めてある。
 */
export interface Bonno { ja: string; en: string; v?: string; t?: number; line?: string }

const OWN: [string, string][] = [
    ['見栄を張る', 'I was just trying to look good.'],
    ['根に持つ', 'He still holds it against me.'],
    ['魔が差す', "I don't know what came over me."],
    ['図に乗る', "Don't push your luck."],
    ['棚に上げる', "Look who's talking."],
    ['三日坊主', 'I never stick with anything.'],
    ['後回しにする', 'I keep putting it off.'],
    ['やきもちを焼く', 'Okay, I got a little jealous.'],
    ['八つ当たり', "Don't take it out on me."],
    ['知ったかぶり', 'I pretended I knew.'],
    ['開き直る', 'So what if I did?'],
    ['懲りない', 'You never learn, do you?'],
    ['ないものねだり', 'The grass is always greener.'],
    ['自分に甘い', "I'm way too easy on myself."],
    ['口だけ', "He's all talk."],
    ['現実逃避', "I'm just avoiding real life."],
    ['つい手が出る', "I couldn't help myself."],
    ['欲張る', 'I got greedy.'],
    ['二度寝', 'I went right back to sleep.'],
    ['言い訳ばかり', "I'm full of excuses."],
    ['大口を叩く', 'I talked a big game.'],
    ['人のせいにする', 'I blamed it on someone else.'],
    ['意地を張る', 'I was too stubborn to back down.'],
    ['負け惜しみ', "That's just sour grapes."],
    ['衝動買い', 'It was an impulse buy.'],
    ['飲みすぎた', 'I had one too many.'],
    ['食べすぎた', 'I ate way too much.'],
    ['ちやほやされたい', 'I just want to be fussed over.'],
    ['楽をしたい', 'I was looking for a shortcut.'],
    ['うぬぼれる', 'It went straight to my head.'],
    ['既読スルー', 'I left them on read.'],
    ['ドタキャン', 'I bailed at the last minute.'],
    ['夜更かし', 'I stayed up way too late.'],
    ['一夜漬け', 'I crammed the night before.'],
    ['陰口を叩く', 'I talked behind his back.'],
    ['マウントを取る', "He's always one-upping people."],
    ['猫をかぶる', "She's on her best behavior."],
    ['話を盛る', 'I may have exaggerated a little.'],
    ['逆恨み', 'He blames me for his own mess.'],
    ['ぐずぐずする', 'I keep dragging my feet.'],
    ['高をくくる', "I didn't take it seriously enough."],
    ['調子に乗る', 'I got carried away.'],
    ['すねる', "Now he's sulking."],
    ['しらを切る', 'He played dumb.'],
    ['目移りする', "I can't make up my mind."],
    ['未練がましい', "I just can't let it go."],
    ['ひがむ', "I'm just being bitter."],
    ['油を売る', 'I was goofing off.'],
    ['元を取ろうとする', "I wanted my money's worth."],
    ['天狗になる', 'He got a big head.'],
    ['見て見ぬふり', 'I looked the other way.'],
    ['ずる休み', 'I played hooky.'],
];
const LAST: Bonno = { ja: '来年こそ', en: 'Next year, for real this time.' };

/** 動画の言葉と年の瀬の言葉を1つおきに。同じ動画が続かないよう、棚は横に1つずつ取る */
const fromShelf: Bonno[] = [0, 1, 2, 3, 4].flatMap((k) => SHELF.map((s) => ({ ...s.ex[k], v: s.v })));
const own: Bonno[] = OWN.map(([ja, en]) => ({ ja, en }));
const mix: Bonno[] = [];
for (let k = 0; k < Math.max(fromShelf.length, own.length); k++) { if (fromShelf[k]) mix.push(fromShelf[k]); if (own[k]) mix.push(own[k]); }
export const TOTAL = 108;
export const BONNO: Bonno[] = [...mix.slice(0, TOTAL - 1), LAST];
