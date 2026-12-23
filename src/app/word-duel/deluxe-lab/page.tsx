'use client';

/** 節目の場面(quest/Deluxe.tsx)を1つずつ試す所。?s=evo&id=m002 のように開くと、すぐ始まる */
import { useEffect, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { BadgeScene, EvoScene, LandScene, WinScene, WordLvScene, type DxMon, type WinRow, type WinWord } from '../quest/Deluxe';

type Mon = { id: string; name: string; type: string; stage: number; stages: number; art: string | null };
const D = DEX as unknown as { mons: Mon[]; types: Record<string, { color: string }> };
const at = (id: string) => D.mons.findIndex(m => m.id === id), art = (m: Mon) => m.art || `/monster/${m.id}.webp`;
const mon = (id: string): DxMon => { const m = D.mons[Math.max(0, at(id))]; return { id: m.id, name: m.name, img: art(m), color: D.types[m.type]?.color || '#F6C85F', el: m.type }; };
const WORDS: [string, string][] = [['postpone', '延期する'], ['reimburse', '払い戻す'], ['itinerary', '旅程'], ['accommodate', '収容する'], ['confidential', '機密の'], ['warranty', '保証'], ['negotiate', '交渉する'], ['subscription', '定期購読']];
const word = (k: WinWord['k'][]): WinWord[] => k.map((x, i) => ({ w: WORDS[i][0], j: WORDS[i][1], k: x }));
const row = (id: string, o: Partial<WinRow>): WinRow => ({ ...mon(id), lv0: 4, lv1: 5, p0: .55, p1: .3, add: 80, fought: true, ...o });
const LANDS = [{ name: 'はじまりの森', bg: '/study-monster/battle.webp', m: 'm009' }, { name: '港町', bg: '/quest/bg600.webp', m: 'm147' }, { name: '時計塔', bg: '/quest/bg700.webp', m: 'm148' }, { name: '雪の峠', bg: '/quest/bg800.webp', m: 'm149' }, { name: '王城', bg: '/quest/bg900.webp', m: 'm150' }];
const LINES = ['言葉の消えた森に、朝が来る。', '潮風のむこうで、だれかが 名前を呼んでいる。', '止まった針を、言葉で動かせ。', '吹雪の奥に、凍った声がある。', '最後の1枚は、玉座のうえ。'];
const BADGES = ['若葉のバッジ', '錨のバッジ', '時鐘のバッジ', '風見のバッジ', '王冠のバッジ'];
const SCENES: [string, string][] = [['evo&id=m002', '進化 ホムルガ'], ['evo&id=m006', '進化 リムナダ'], ['evo&id=m011', '進化 ライヌク'], ['evo&id=m018', '進化 ワタソラド'], ['win', '勝利'], ['win&k=short', '勝利 短い'], ['win&k=six', '勝利 6体'], ['win&k=one', '勝利 1体'], ['badge&n=0', 'バッジ 森'], ['badge&n=4', 'バッジ 最後'], ['land&n=1', '港町'], ['land&n=0', 'はじまりの森'], ['wlv&n=20', 'ことばLv 3'], ['wlv&n=400', 'ことばLv 41']];

export default function DeluxeLab() {
    const [q, setQ] = useState<string | null>(null), [pool, setPool] = useState<string[]>([]);
    useEffect(() => { setQ(window.location.search.replace(/^\?s=/, '') || ''); fetch('/quest/words.json').then(r => r.json()).then((d: { words: { w: string }[] }) => setPool(d.words.map(x => x.w))).catch(() => { /* 無ければ ことばLvだけ試せない */ }); }, []);
    if (q === null) return null;
    const p = new URLSearchParams(`s=${q}`), s = p.get('s'), n = Number(p.get('n') || 0), k = p.get('k'), done = () => setQ('');
    if (s === 'evo') { const i = Math.max(1, at(p.get('id') || 'm002')), m = D.mons[i], nx = m.stage < m.stages ? D.mons[i + 1] : null; return <EvoScene from={mon(D.mons[i - 1].id)} to={mon(m.id)} nextStage={nx ? { img: art(nx) } : null} lv={m.stage === 2 ? 5 : 9} nextLv={9} onDone={done} />; }
    if (s === 'win') {
        const brief = k === 'short', flat = { lv1: 4, p0: .3, p1: .62 }, base = [row('m002', { evo: k ? undefined : { name: 'グレンヴァ', img: '/study-monster/fire-3.webp' } }), row('m010', { lv0: 3, lv1: 5, move: '火花しっぽ' }), row('m016', { fought: false, lv1: 4, p1: .9 })];
        const rows = brief ? base.map(r => ({ ...r, lv0: 4, move: undefined, ...flat })) : k === 'six' ? [...base, row('m013', {}), row('m019', {}), row('m005', {})] : k === 'one' ? base.slice(0, 1) : base;
        return <WinScene rows={rows} words={word(brief ? ['ok', 'ok', 'miss'] : ['new', 'new', 'again', 'new', 'miss', 'new', 'ok', 'new'])} exp={brief ? 48 : 240} total={brief ? 128 : 134} totalBefore={128} next={k === 'one' ? { text: 'あと3勝で 若葉のバッジ', img: '/duel/quest/badge-500.webp' } : { text: 'あと Lv 4つで、この姿へ', img: '/study-monster/fire-3.webp', shadow: true }} onDone={done} />;
    }
    if (s === 'badge') { const nx = LANDS[n + 1]; return <BadgeScene badge={{ name: BADGES[n], img: `/duel/quest/badge-${500 + n * 100}.webp` }} all={BADGES.map((_, i) => ({ img: `/duel/quest/badge-${500 + i * 100}.webp`, got: i <= n }))} landName={LANDS[n].name} nextLand={nx ? { name: nx.name, bg: nx.bg, shadow: mon(nx.m).img } : null} onDone={done} />; }
    if (s === 'land') return <LandScene no={n + 1} name={LANDS[n].name} bg={LANDS[n].bg} shadow={mon(LANDS[n].m).img} line={LINES[n]} onDone={done} />;
    if (s === 'wlv' && pool.length) { const lv = 1 + Math.floor(n / 10); return <WordLvScene from={lv - 1} to={lv} all={n} title={n < 100 ? '旅の書き手' : '言葉の守り人'} sample={pool.slice(0, n)} onDone={done} />; }
    return <main data-lab style={{ minHeight: '100vh', padding: 20, background: '#0B0907', display: 'flex', flexWrap: 'wrap', gap: 10, alignContent: 'flex-start' }}>{SCENES.map(([u, t]) => <button key={u} onClick={() => setQ(u)} style={{ minHeight: 48, padding: '0 18px', border: 0, borderRadius: 12, background: '#2A1F08', color: '#FFF6C8', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>{t}</button>)}</main>;
}
