'use client';
/**
 * 演出を見る場所。左下が自分の子、右上が相手。
 * 2026-12-11 作り直し: 151体のどれでも選んで、その子だけの技を 育ちの3段・連撃・必殺 で流せる。言葉は日本語と英語を切りかえられる。
 * 音はこのページでは旅の設定に関係なく鳴らす(sndForce)。最初にボタンを押した時から鳴る。?mute を付けると鳴らさない。
 */
import { useEffect, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { cast, aura, vanish, summon, encounter, ready, ail, victory, ambient, grandEntry, evolveFx, sealFx, levelFx, slotFx, type FxEl, type Air } from '../Fx';
import { sndForce, sndWarm } from '../FxSound';
import { fxQuality } from '../FxGL';
import { kitOf, setDuelLang, monName, sigName, mvName } from '../MonKit';

type M = { id: string; no: number; name: string; type: string; art?: string; stage: number; stages: number };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: M[] };
const MONS = D.mons, BY: Record<string, M> = Object.fromEntries(MONS.map(m => [m.id, m]));
const img = (m: M) => m.art || `/monster/${m.id}.webp`;
const BIG: Record<string, string> = { fire: '紅蓮の一節', water: '大うねり', grass: '森の合唱', thunder: '落雷', ice: '吹雪', earth: '地割れ', sky: '竜巻', poison: '猛毒の牙', dark: '奈落', spirit: '言霊' };
const GOLD = '#F6C85F';
const sleep = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));

export default function Reel() {
    const me = useRef<HTMLImageElement>(null), foe = useRef<HTMLImageElement>(null), root = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null);
    const [label, setLabel] = useState('下のボタンを押す'), [busy, setBusy] = useState(false), [air, setAir] = useState<Air | ''>(''), [q, setQ] = useState(1);
    const [mine, setMine] = useState('m003'), [them, setThem] = useState('m012'), [en, setEn] = useState(false), [sound, setSound] = useState(true);
    const stop = useRef(false);
    useEffect(() => { const p = new URLSearchParams(location.search); if (p.has('mute')) setSound(false); if (p.get('me') && BY[p.get('me')!]) setMine(p.get('me')!); if (p.get('foe') && BY[p.get('foe')!]) setThem(p.get('foe')!); if (p.has('en')) setEn(true); }, []);
    useEffect(() => { sndForce(sound); if (sound) sndWarm(); return () => sndForce(false); }, [sound]);
    useEffect(() => { setDuelLang(en ? 'en' : 'ja'); return () => setDuelLang('ja'); }, [en]);
    useEffect(() => { if (!air) return; const iv = window.setInterval(() => ambient(air), 420); return () => window.clearInterval(iv); }, [air]);
    useEffect(() => { const iv = window.setInterval(() => setQ(fxQuality()), 1000); return () => window.clearInterval(iv); }, []);
    const A = BY[mine], B = BY[them], kA = kitOf(mine), kB = kitOf(them);
    const nm = (m: M) => (en ? monName(m.id, m.name) : m.name);

    const run = async (name: string, f: () => number | void, wait = 1500) => { setLabel(name); if (sound) sndWarm(); const t = f(); await sleep(Math.max(wait, typeof t === 'number' ? t + 1300 : 0)); };
    const guard = async (f: () => Promise<void>) => { if (busy) { stop.current = true; return; } stop.current = false; setBusy(true); try { await f(); } finally { setBusy(false); } };
    /** その子の技。kind: type(段 1〜3)/ rush / big。rev = 相手が撃つ */
    const sig = (m: M, kind: 'type' | 'rush' | 'big', tier = 2, rev = false, extra: { eff?: number; crit?: boolean; kill?: boolean } = {}) => {
        const from = rev ? foe.current : me.current, to = rev ? me.current : foe.current, el = m.type as FxEl;
        const name = kind === 'big' ? mvName(BIG[m.type] || '') : kind === 'rush' ? undefined : sigName(m.id, tier - 1) || '';
        return run(`${nm(m)} ・ ${name || (en ? 'Rush' : '連撃')}`, () => cast(kind, from, to, el, { mon: m.id, tier, power: kind === 'big' ? 3 : tier, text: kind === 'big' ? '-148' : kind === 'rush' ? '1 HIT -9' : `-${18 * tier}`, name, img: from?.src, root: root.current, hurt: rev, ...extra }), kind === 'big' ? 3600 : 1500);
    };
    const tour = () => guard(async () => { for (const m of MONS) { setMine(m.id); await sleep(260); await sig(m, 'type', Math.min(3, m.stage + (m.stages === 1 ? 1 : 0))); if (stop.current) return; } });
    const all = () => guard(async () => {
        await run('戦いに入る', () => encounter(A.type as FxEl, true), 1600); if (stop.current) return;
        for (const t of [1, 2, 3]) { await sig(A, 'type', t); if (stop.current) return; }
        await sig(A, 'rush'); if (stop.current) return;
        await sig(B, 'type', 2, true); if (stop.current) return;
        await sig(A, 'type', 2, false, { eff: 1 }); if (stop.current) return;
        await sig(A, 'type', 3, false, { crit: true }); if (stop.current) return;
        await sig(B, 'big', 3, true); if (stop.current) return;
        await sig(A, 'big'); if (stop.current) return;
        await sig(A, 'type', 3, false, { kill: true }); if (stop.current) return;
        await run('倒れる', () => vanish(foe.current, B.type as FxEl), 1600); if (stop.current) return;
        await run('勝ち', () => victory(me.current, A.type as FxEl, true), 2600);
    });
    const btn = (t: string, f: () => void, on = false, k?: string) => <button key={k || t} onClick={f} style={{ border: `1px solid ${on ? GOLD : 'rgba(255,246,200,.35)'}`, background: on ? 'rgba(246,200,95,.22)' : 'rgba(11,9,7,.82)', color: '#FFF6C8', borderRadius: 10, padding: '7px 10px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{t}</button>;
    const solo = (name: string, f: () => number | void, wait?: number) => btn(name, () => { void guard(() => run(name, f, wait)); });
    const step = (cur: string, set: (s: string) => void, d: number) => { const i = MONS.findIndex(m => m.id === cur); set(MONS[(i + d + MONS.length) % MONS.length].id); };
    const pick = (cur: string, set: (s: string) => void, t: string) => (
        <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, opacity: .8 }}>{t}</span>
            {btn('‹', () => step(cur, set, -1))}
            <select value={cur} onChange={e => set(e.target.value)} style={{ background: 'rgba(11,9,7,.9)', color: '#FFF6C8', border: '1px solid rgba(255,246,200,.35)', borderRadius: 10, padding: '7px 6px', fontSize: 12.5, fontWeight: 800, maxWidth: 170 }}>
                {MONS.map(m => <option key={m.id} value={m.id}>{String(m.no).padStart(3, '0')} {nm(m)} ・ {en ? mvName(D.types[m.type].ja) : D.types[m.type].ja}</option>)}
            </select>
            {btn('›', () => step(cur, set, 1))}
        </span>
    );
    const elA = A.type as FxEl;

    return (
        <div ref={root} data-fx-root style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0B0907', color: '#FFF6C8', fontFamily: '"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/study-monster/battle.webp)', backgroundSize: 'cover', backgroundPosition: '50% 38%' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,6,2,.35), rgba(8,6,2,0) 12%, rgba(8,6,2,0) 48%, rgba(8,6,2,.9) 70%)' }} />
            <div style={{ position: 'absolute', top: 10, left: 0, right: 0, textAlign: 'center', fontWeight: 900, fontSize: 15, letterSpacing: 2, textShadow: '0 2px 0 #000' }}>{label}<span style={{ marginLeft: 10, fontSize: 11, opacity: .7 }}>粒の量 {Math.round(q * 100)}%</span></div>
            <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto', height: '56%' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={foe} src={img(B)} alt="" style={{ position: 'absolute', right: '8%', top: '14%', width: 150, height: 150, objectFit: 'contain', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.6))' }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={me} src={img(A)} alt="" style={{ position: 'absolute', left: '8%', bottom: '0%', width: 170, height: 170, objectFit: 'contain', transform: 'scaleX(-1)', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.6))' }} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '43%', overflowY: 'auto', padding: '8px 10px 14px', boxSizing: 'border-box' }}>
                <div style={{ maxWidth: 620, margin: '0 auto', display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        {pick(mine, setMine, '自分')}{pick(them, setThem, '相手')}
                    </div>
                    <div style={{ fontSize: 12, lineHeight: 1.6, opacity: .92 }}>
                        {A.name} / {kA?.en} ・ 技「{kA?.sig}」 {kA?.sigEn}　|　{B.name} / {kB?.en} ・ 技「{kB?.sig}」 {kB?.sigEn}
                    </div>
                    <div ref={row} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {btn('技 1段', () => { void guard(() => sig(A, 'type', 1)); }, true)}
                        {btn('技 2段', () => { void guard(() => sig(A, 'type', 2)); }, true)}
                        {btn('技 3段', () => { void guard(() => sig(A, 'type', 3)); }, true)}
                        {btn('連撃', () => { void guard(() => sig(A, 'rush')); })}
                        {btn('必殺', () => { void guard(() => sig(A, 'big')); }, true)}
                        {btn('相手の技', () => { void guard(() => sig(B, 'type', 2, true)); })}
                        {btn('相手の必殺', () => { void guard(() => sig(B, 'big', 3, true)); })}
                        {btn('よく効いた', () => { void guard(() => sig(A, 'type', 2, false, { eff: 1 })); })}
                        {btn('効きがうすい', () => { void guard(() => sig(A, 'type', 2, false, { eff: -1 })); })}
                        {btn('会心', () => { void guard(() => sig(A, 'type', 3, false, { crit: true })); })}
                        {btn('とどめ', () => { void guard(() => sig(A, 'type', 3, false, { kill: true })); })}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {btn(busy ? '止める' : 'この2体で通しを流す', all, busy, 'all')}
                        {btn(busy ? '止める' : '151体の技を順に', tour, busy, 'tour')}
                        {btn(sound ? '音: 鳴らす' : '音: 切', () => setSound(v => !v), sound)}
                        {btn(en ? 'English' : '日本語', () => setEn(v => !v), en)}
                        {(['', 'leaf', 'sea', 'gear', 'snow', 'royal'] as const).map(a => btn(a ? `空気 ${({ leaf: '森', sea: '港', gear: '塔', snow: '峠', royal: '城' } as const)[a]}` : '空気なし', () => setAir(a), air === a))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {solo('入る(野生)', () => encounter('grass', false), 1300)}
                        {solo('入る(人)', () => encounter('fire', true), 1600)}
                        {solo('伝説の登場', () => grandEntry(foe.current, B.type as FxEl, root.current), 3000)}
                        {solo('体当たり', () => cast('tackle', me.current, foe.current, 'light', { power: 2, text: '-12', name: mvName('ぶつかる'), root: root.current }), 1400)}
                        {solo('構え', () => { ready(me.current, elA); window.setTimeout(() => ready(me.current, elA, true), 700); }, 1600)}
                        {solo('回復', () => aura('heal', me.current, foe.current, 'grass'), 1500)}
                        {solo('しびれ', () => { aura('para', me.current, foe.current, 'thunder'); for (let i = 0; i < 8; i++) window.setTimeout(() => ail(foe.current, 'para'), 600 + i * 300); }, 3200)}
                        {solo('やけど', () => { aura('burn', me.current, foe.current, 'fire'); for (let i = 0; i < 8; i++) window.setTimeout(() => ail(foe.current, 'burn'), 600 + i * 300); }, 3200)}
                        {solo('毒', () => { aura('poison', me.current, foe.current, 'poison'); for (let i = 0; i < 8; i++) window.setTimeout(() => ail(foe.current, 'poison'), 600 + i * 300); }, 3200)}
                        {solo('倒れる', () => { vanish(foe.current, B.type as FxEl); window.setTimeout(() => summon(foe.current, B.type as FxEl), 900); }, 2200)}
                        {solo('勝ち', () => victory(me.current, elA, true), 2600)}
                        {solo('封じる', () => sealFx(foe.current, null, B.type as FxEl), 2800)}
                        {solo('進化', () => evolveFx(me.current, elA), 4000)}
                        {solo('レベルアップの光', () => levelFx(row.current), 1200)}
                        {solo('スロット リーチ', () => slotFx(row.current, 'reach'), 1200)}
                        {solo('スロット スーパーリーチ', () => slotFx(row.current, 'super'), 1800)}
                        {solo('スロット 復活', () => slotFx(row.current, 'revive'), 1400)}
                        {solo('スロット 当たり', () => slotFx(row.current, 'jack'), 2600)}
                    </div>
                </div>
            </div>
        </div>
    );
}
