'use client';
/**
 * はじく場面の試し場。1回終わるたびに結果を出して、相手を替えて次へ。
 * 元の案に加えて、趣旨を変えた別案3つを選べる(?game=pool|bowl|curl)。
 * ?land=700 ?foe=m125 ?mute で固定できる。音は元からある録音(/duel/sfx)だけ。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Flick, { type CapRes } from '../Flick';
import Arcade, { type ArcadeKind } from './Arcade';
import type { Q, GameRes } from './kit';
import type { BUnit } from '../Battle';
import DEX from '@/data/monster-dex-lite.json';

type DM = { id: string; type: string; land: number; stage: number; name: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: DM[] };
const img = (m: DM) => m.art || `/monster/${m.id}.webp`;
const unit = (m: DM, lv: number): BUnit => ({ id: m.id, name: m.name, img: img(m), type: m.type, el: D.types[m.type]?.ja || '', color: D.types[m.type]?.color || '#F6C85F', lv });
const BG: Record<number, string> = { 500: '/study-monster/battle.webp', 600: '/quest/bg600.webp', 700: '/quest/bg700.webp', 800: '/quest/bg800.webp', 900: '/quest/bg900.webp' };
const LAND_JA: Record<number, string> = { 500: '森', 600: '港', 700: '時計塔', 800: '雪原', 900: '王城' };
const GIM: Record<number, string> = { 500: '結晶', 600: '渡り門', 700: 'ゆれる盾', 800: '割れる氷', 900: '渡り門とゆれる盾' };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const GOLD = '#F6C85F';
type Kind = 'flick' | ArcadeKind;
const GAMES: { id: Kind; ja: string; sub: string; how: string; img: string }[] = [
    { id: 'pool', ja: '玉突き', sub: '意味の合う子を 金の穴へ落とす', how: '相棒を引っぱって突く。続けて決めるほど倍率が上がる。相棒が止まった場所から次を狙う', img: '/quest/bg900.webp' },
    { id: 'bowl', ja: 'ボウリング', sub: '正しい意味の山だけを 倒す', how: '上へなぞって投げる。転がるあいだ、指を置いた側へ曲がる', img: '/duel/flick/lane.webp' },
    { id: 'curl', ja: '氷すべり', sub: '正しい意味の輪の中で 止める', how: '引っぱって出す。すべるあいだ、こすると遠くまでのびる', img: '/duel/flick/sheet.webp' },
    { id: 'flick', ja: 'はじく(元の案)', sub: 'ぶつけて目盛りをためる', how: '単語は使わない。土地ごとに仕掛けが変わる', img: '/study-monster/battle.webp' },
];

export default function FlickLab({ qs }: { qs: Q[] }) {
    const [round, setRound] = useState(0), [land, setLand] = useState(500), [mute, setMute] = useState(false), [res, setRes] = useState<CapRes | null>(null), [on, setOn] = useState(false);
    const [fix, setFix] = useState<{ foe?: string }>({}), [game, setGame] = useState<Kind>('pool'), [ares, setAres] = useState<GameRes | null>(null), [poolV, setPoolV] = useState<'pool' | 'pool1'>('pool');
    const bufs = useRef<Record<string, HTMLAudioElement[]>>({});
    useEffect(() => {
        const q = new URLSearchParams(location.search);
        const l = Number(q.get('land')); if (BG[l]) setLand(l);
        if (q.has('mute')) setMute(true);
        const g = q.get('game') as Kind | null; if (g === 'pool1') { setGame('pool'); setPoolV('pool1'); } else if (g && GAMES.some(x => x.id === g)) setGame(g);
        if (q.get('foe')) setFix({ foe: q.get('foe') || undefined });
        if (q.has('go')) setOn(true);
    }, []);
    const sfx = (n: string) => {
        if (mute) return;
        try { const pool = (bufs.current[n] ||= []); let a = pool.find(x => x.paused || x.ended); if (!a) { if (pool.length >= 4) return; a = new Audio(`/duel/sfx/${n}.mp3`); a.volume = n === 'click' ? .35 : .6; pool.push(a); } a.currentTime = 0; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ }
    };
    const cast = useMemo(() => {
        const pool = D.mons.filter(m => m.land === land), foe = D.mons.find(m => m.id === fix.foe) || pick(pool.length ? pool : D.mons);
        const others = D.mons.filter(m => m.id !== foe.id && m.stage >= 2), team: DM[] = [];
        while (team.length < 3) { const m = pick(others); if (!team.some(t => t.type === m.type)) team.push(m); }
        return { foe: unit(foe, 3 + Math.floor(Math.random() * 30)), team: team.map(m => unit(m, 12)), strip: [foe, ...team, ...pool.slice(0, 3)].map(m => ({ id: m.id, img: img(m) })), mons: [...(pool.length >= 8 ? pool : D.mons)].sort(() => Math.random() - .5).slice(0, 14).map(m => unit(m, 5)) };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [round, land, fix.foe]);

    if (on && game !== 'flick') return <Arcade key={round} kind={game === 'pool' ? poolV : game} debug qs={qs} team={cast.team} foe={cast.foe} mons={cast.mons} bg={BG[land]} sfx={sfx} onDone={r => { setAres(r); setOn(false); }} />;
    if (on) return <Flick key={round} debug mode="bonus" land={land} foe={cast.foe} team={cast.team} kind="wild" bonus={0} sure={false} fresh strip={cast.strip} bg={BG[land]} prize="経験 +30" sfx={sfx} onDone={r => { setRes(r); setOn(false); }} />;
    return (
        <div style={{ minHeight: '100dvh', background: `linear-gradient(180deg, rgba(8,7,12,.72), rgba(8,7,12,.94)), url(${BG[land]}) center/cover`, color: '#FFF6C8', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 20, boxSizing: 'border-box' }}>
            <div style={{ fontSize: 12, letterSpacing: 4, color: GOLD, fontWeight: 900 }}>WORD DUEL ・ 試し場</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 420 }}>
                {GAMES.map(g => <button key={g.id} type="button" data-lab-game={g.id} onClick={() => setGame(g.id)} style={{ position: 'relative', overflow: 'hidden', height: 118, borderRadius: 16, border: `2px solid ${g.id === game ? GOLD : 'rgba(255,255,255,.18)'}`, background: `linear-gradient(180deg, rgba(8,7,12,.15), rgba(8,7,12,.88)), url(${g.img}) center/cover`, color: '#fff', cursor: 'pointer', padding: 10, textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', boxShadow: g.id === game ? '0 0 22px rgba(246,200,95,.55)' : 'none' }}>
                    <span style={{ fontSize: 17, fontWeight: 900, textShadow: '0 2px 6px #000' }}>{g.ja}</span>
                    <span style={{ fontSize: 11, color: '#F3E7C0', textShadow: '0 1px 4px #000' }}>{g.sub}</span>
                </button>)}
            </div>
            <div style={{ fontSize: 12, color: '#C9BB94', textAlign: 'center', maxWidth: 360 }}>{GAMES.find(g => g.id === game)?.how}{game !== 'flick' && <><br />灯は3つ。外すと1つ消える。たまに確変に入る</>}</div>
            {game !== 'flick' && ares && <div data-lab-ares style={{ textAlign: 'center', padding: '12px 22px', borderRadius: 16, border: `1px solid ${GOLD}88`, background: 'rgba(0,0,0,.5)' }}>
                <div style={{ fontSize: 30, fontWeight: 900, color: GOLD }}>{ares.score.toLocaleString()}</div>
                <div style={{ fontSize: 13, marginTop: 4, color: '#E8D9A8' }}>正解 {ares.correct} ・ 最大れんさ {ares.maxChain.toLocaleString()} ・ 確変 {ares.fever}回</div>
            </div>}
            {game === 'flick' && res && <div data-lab-res style={{ textAlign: 'center', padding: '12px 22px', borderRadius: 16, border: `1px solid ${GOLD}88`, background: 'rgba(0,0,0,.5)' }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: res.slot === 'jack' ? GOLD : '#fff' }}>{res.slot === 'jack' ? '大当たり' : res.slot === 'reach' ? 'おしい' : 'はずれ'}</div>
                <div style={{ fontSize: 13, marginTop: 4, color: '#E8D9A8' }}>目盛り {res.gauge}% ・ {res.hits} HIT ・ 最大 {res.maxCombo} 連続</div>
            </div>}
            {game === 'pool' && <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: '#C9BB94' }}>版</span>
                {([['pool', '2版め(金の台)'], ['pool1', '1版め(土地の絵と渡り門)']] as const).map(([id, ja]) => <button key={id} type="button" data-lab-poolv={id} onClick={() => setPoolV(id)} style={{ padding: '7px 12px', borderRadius: 12, border: `1.5px solid ${id === poolV ? GOLD : 'rgba(255,255,255,.2)'}`, background: id === poolV ? 'rgba(246,200,95,.18)' : 'rgba(255,255,255,.05)', color: '#fff', fontWeight: 900, fontSize: 12, cursor: 'pointer' }}>{ja}</button>)}
            </div>}
            {(game === 'flick' || game === 'pool') && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                {[500, 600, 700, 800, 900].map(l => <button key={l} type="button" onClick={() => setLand(l)} style={{ padding: '8px 12px', borderRadius: 12, border: `1.5px solid ${l === land ? GOLD : 'rgba(255,255,255,.2)'}`, background: l === land ? 'rgba(246,200,95,.18)' : 'rgba(255,255,255,.05)', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>{LAND_JA[l]}</button>)}
            </div>}
            {game === 'flick' && <div style={{ fontSize: 12, color: '#C9BB94' }}>この土地の仕掛け: {GIM[land]}</div>}
            <button type="button" data-lab-go onClick={() => { setRound(r => r + 1); setOn(true); }} style={{ padding: '16px 44px', borderRadius: 99, border: '2px solid #fff', background: 'linear-gradient(180deg,#FFE9A8,#D4AF37)', color: '#1c1917', fontWeight: 900, fontSize: 19, letterSpacing: 3, cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,.5), 0 0 24px rgba(246,200,95,.5)' }}>{(game === 'flick' ? res : ares) ? 'もう1回' : 'はじめる'}</button>
            <button type="button" onClick={() => setMute(m => !m)} style={{ padding: '6px 14px', borderRadius: 99, border: '1px solid rgba(255,255,255,.25)', background: 'transparent', color: '#C9BB94', fontSize: 12, cursor: 'pointer' }}>音 {mute ? 'なし' : 'あり'}</button>
        </div>
    );
}
