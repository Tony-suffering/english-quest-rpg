'use client';
/**
 * 音の試聴(開発室 サウンドの課題2「曲と効果音を1つずつ鳴らせる試聴」)。
 * 旅で鳴る曲・効果音・鳴き声を1つずつ鳴らし、本人が耳で「よい / だめ」を付ける。印は /duel-studio の e:<種類>:<名前> に残る。
 * 「どこで鳴るか」は 2026-12-09 に Quest.tsx・Battle.tsx・Skirmish.tsx を読んで書いた事実。旅の側を変えたら、ここも書きかえる。
 */
import { useEffect, useRef, useState } from 'react';
import { useStore, INK, SUB, LINE, GOLD } from '../Shell';

type Snd = { n: string; where: string; vol?: number };
const BGM: Snd[] = [
    { n: 'home', where: '題・野原・町(ふだんの曲)' },
    { n: 'battle', where: '草むらの野生との勝負 / 本編の野生' },
    { n: 'battle-2', where: 'ライバル・白紙団' },
    { n: 'battle-3', where: 'ジム戦・バッジ試験' },
    { n: 'battle-4', where: '団長' },
    { n: 'battle-5', where: '使っていない' },
    { n: 'battle-6', where: '使っていない' },
    { n: 'battle-7', where: '使っていない' },
    { n: 'victory', where: 'バッジ授与の場面だけ(1回きり、くり返さない)' },
];
// vol は本編の SFX_SET(DuelGame.tsx)の値。旅も同じ値で鳴る(x0.8)
const SFX: Snd[] = [
    { n: 'win', vol: 1.3, where: '相手を倒した / 宝箱 / バッジ授与 / 進化の終わり / 名無しの子の名前 / 一騎の会心 / 一騎・技の戦いの勝ち(6役以上)' },
    { n: 'strike', vol: .85, where: '自分の技が当たった / 3D の山場の入り / 正解 / 草むらで飛び出した' },
    { n: 'die', vol: .95, where: '相手の技を受けた / 外した(3役)' },
    { n: 'ward', vol: 1.0, where: '言葉を刻んだ / バッジの光 / 札が当たって仲間にした' },
    { n: 'end', vol: 1.1, where: '負け・逃げた' },
    { n: 'draw', vol: 1.0, where: '技の戦いで交代した' },
    { n: 'heal', vol: 1.3, where: '進化の始まり' },
    { n: 'swing', vol: 1.4, where: '札を投げた' },
    { n: 'click', vol: 1.5, where: '投げた札が外れた' },
    { n: 'hit', vol: .95, where: '本編の野生で当てた' },
    { n: 'select', vol: 1.5, where: '旅では使っていない(本編のみ)' },
    { n: 'play', vol: .85, where: '旅では使っていない(本編のみ)' },
    { n: 'face', vol: .85, where: '旅では使っていない(本編のみ)' },
    { n: 'turn', vol: 1.0, where: '旅では使っていない(本編のみ)' },
    { n: 'lose', vol: .95, where: '旅では使っていない(本編のみ)' },
];

export default function SoundPage() {
    const { data, put, ready } = useStore();
    const cur = useRef<HTMLAudioElement | null>(null);
    const [on, setOn] = useState('');
    const [cry, setCry] = useState(1);
    const stop = () => { const a = cur.current; if (a) { a.pause(); a.currentTime = 0; } cur.current = null; setOn(''); };
    useEffect(() => () => { cur.current?.pause(); }, []);
    const play = (key: string, src: string, vol = 1, loop = false) => {
        if (on === key) { stop(); return; }
        stop();
        const a = new Audio(src); a.volume = Math.min(1, vol); a.loop = loop;
        a.onended = () => { if (cur.current === a) { cur.current = null; setOn(''); } };
        a.play().catch(() => setOn(''));
        cur.current = a; setOn(key);
    };
    const mark = (key: string, v: 'ok' | 'ng') => put(`e:${key}`, data[`e:${key}`] === v ? '' : v);
    const counts = (keys: string[]) => ({ ok: keys.filter(k => data[`e:${k}`] === 'ok').length, ng: keys.filter(k => data[`e:${k}`] === 'ng').length });

    const row = (key: string, label: string, where: string, src: string, vol: number, loop: boolean) => {
        const v = data[`e:${key}`], playing = on === key;
        return (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderBottom: `1px solid ${LINE}`, flexWrap: 'wrap' }}>
                <button onClick={() => play(key, src, vol, loop)} aria-label={playing ? `${label}を止める` : `${label}を鳴らす`} style={{ width: 64, minHeight: 44, borderRadius: 10, border: `1px solid ${playing ? GOLD : LINE}`, background: playing ? '#FEF9E7' : '#fff', color: INK, fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>{playing ? '止める' : '鳴らす'}</button>
                <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ fontWeight: 800, fontSize: 14, fontFamily: 'Arial, sans-serif' }}>{label}</div>
                    <div style={{ fontSize: 12, color: SUB, lineHeight: 1.6 }}>{where}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                    {(['ok', 'ng'] as const).map(x => (
                        <button key={x} disabled={!ready} onClick={() => mark(key, x)} style={{ minWidth: 56, minHeight: 44, borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 800, border: `1px solid ${v === x ? (x === 'ok' ? '#10B981' : '#DC2626') : LINE}`, background: v === x ? (x === 'ok' ? '#ECFDF5' : '#FEF2F2') : '#fff', color: v === x ? (x === 'ok' ? '#047857' : '#B91C1C') : SUB }}>{x === 'ok' ? 'よい' : 'だめ'}</button>
                    ))}
                </div>
            </div>
        );
    };
    const head = (t: string, keys: string[], note: string) => {
        const c = counts(keys);
        return (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '28px 0 8px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: 0, letterSpacing: '.04em' }}>{t}</h2>
                <span style={{ fontSize: 12, color: SUB }}>{keys.length}本 ・ よい {c.ok} ・ だめ {c.ng} ・ まだ {keys.length - c.ok - c.ng}</span>
                <span style={{ fontSize: 12, color: SUB, width: '100%' }}>{note}</span>
            </div>
        );
    };
    const cid = `m${String(cry).padStart(3, '0')}`;
    return (
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '24px 16px 80px', color: INK }}>
            <h1 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 6px', letterSpacing: '.05em' }}>音の試聴</h1>
            <p style={{ fontSize: 13, color: SUB, lineHeight: 1.8, margin: 0 }}>旅で鳴る音を1つずつ鳴らして、耳で「よい / だめ」を付ける。押した印は開発室に残り、サウンド部門の次の仕事になる。もう一度押すと印が消える。</p>

            {head('曲', BGM.map(x => `bgm:${x.n}`), '曲はくり返す(victory だけ1回)。音量は旅と同じく最大で鳴らす。')}
            <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 14, overflow: 'hidden' }}>
                {BGM.map(x => row(`bgm:${x.n}`, x.n, x.where, `/duel/bgm/${x.n}.mp3`, 1, x.n !== 'victory'))}
            </div>

            {head('効果音', SFX.map(x => `sfx:${x.n}`), '音量は旅と同じ割合(本編の設定 x0.8)。win が6役以上、die が3役を兼ねている。')}
            <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 14, overflow: 'hidden' }}>
                {SFX.map(x => row(`sfx:${x.n}`, x.n, x.where, `/duel/sfx/${x.n}.mp3`, (x.vol || 1) * .8, false))}
            </div>

            {head('鳴き声', Array.from({ length: 151 }, (_, i) => `cry:m${String(i + 1).padStart(3, '0')}`), '151体。出会いの場面で鳴る。番号を変えて1体ずつ。')}
            <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: `1px solid ${LINE}` }}>
                    <button onClick={() => { stop(); setCry(c => Math.max(1, c - 1)); }} style={{ minWidth: 44, minHeight: 44, borderRadius: 10, border: `1px solid ${LINE}`, background: '#fff', fontWeight: 800, cursor: 'pointer' }} aria-label="前の子">前</button>
                    <input type="number" min={1} max={151} value={cry} onChange={e => { stop(); setCry(Math.max(1, Math.min(151, Number(e.target.value) || 1))); }} style={{ width: 80, minHeight: 44, borderRadius: 10, border: `1px solid ${LINE}`, padding: '0 10px', fontSize: 15, fontWeight: 800 }} />
                    <button onClick={() => { stop(); setCry(c => Math.min(151, c + 1)); }} style={{ minWidth: 44, minHeight: 44, borderRadius: 10, border: `1px solid ${LINE}`, background: '#fff', fontWeight: 800, cursor: 'pointer' }} aria-label="次の子">次</button>
                    <span style={{ fontSize: 12, color: SUB }}>だめを付けた子: {Array.from({ length: 151 }, (_, i) => `m${String(i + 1).padStart(3, '0')}`).filter(k => data[`e:cry:${k}`] === 'ng').join(' ') || 'なし'}</span>
                </div>
                {row(`cry:${cid}`, cid, '出会いの場面', `/duel/cry/${cid}.mp3`, 1, false)}
            </div>
            <p style={{ fontSize: 12, color: SUB, marginTop: 18, lineHeight: 1.8 }}>無音になっている所(素材が無い): 戦いの入り、技の溜め・属性ごとの当たり、回復・守り・毒、レベルアップ、ボタンを押した音。ここに無い音は、まだ鳴らない。</p>
        </div>
    );
}
