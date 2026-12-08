'use client';
/**
 * 演出を順に流す。左下が自分の子、右上が相手。下のボタンで1つずつ、または全部を順に。
 * 音はこのページでは旅の設定に関係なく鳴らす(sndForce)。最初にボタンを押した時から鳴る。
 */
import { useEffect, useRef, useState } from 'react';
import { cast, aura, vanish, summon, encounter, ready, ail, victory, ambient, grandEntry, evolveFx, sealFx, levelFx, slotFx, type FxEl, type Air } from '../Fx';
import { sndForce } from '../FxSound';
import { fxQuality } from '../FxGL';

const ELS: [FxEl, string][] = [['fire', '火'], ['water', '水'], ['grass', '草'], ['thunder', '雷'], ['ice', '氷'], ['earth', '地'], ['sky', '風'], ['poison', '毒'], ['dark', '闇'], ['spirit', '霊']];
const GOLD = '#F6C85F';
const sleep = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));

export default function Reel() {
    const me = useRef<HTMLImageElement>(null), foe = useRef<HTMLImageElement>(null), root = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null);
    const [label, setLabel] = useState('下のボタンを押す'), [busy, setBusy] = useState(false), [air, setAir] = useState<Air | ''>(''), [q, setQ] = useState(1);
    const stop = useRef(false);
    const [synth, setSynth] = useState(false);
    useEffect(() => { sndForce(synth); return () => sndForce(false); }, [synth]);
    useEffect(() => { if (!air) return; const iv = window.setInterval(() => ambient(air), 420); return () => window.clearInterval(iv); }, [air]);
    useEffect(() => { const iv = window.setInterval(() => setQ(fxQuality()), 1000); return () => window.clearInterval(iv); }, []);

    const run = async (name: string, f: () => number | void, wait = 1500) => { setLabel(name); const t = f(); await sleep(Math.max(wait, typeof t === 'number' ? t + 1100 : 0)); };
    const one = (el: FxEl, ja: string, big: boolean, rev = false) => run(`${ja} ・ ${big ? '大技' : '技'}${rev ? '(受ける側)' : ''}`,
        () => cast(big ? 'big' : 'type', rev ? foe.current : me.current, rev ? me.current : foe.current, el, { power: big ? 3 : 2, text: big ? '-48' : '-21', name: big ? `${ja}の大技` : `${ja}の技`, img: (rev ? foe.current : me.current)?.src, root: root.current, hurt: rev }), big ? 3300 : 1700);
    const guard = async (f: () => Promise<void>) => { if (busy) { stop.current = true; return; } stop.current = false; setBusy(true); try { await f(); } finally { setBusy(false); setLabel(stop.current ? '止めた' : '終わり'); } };
    const all = () => guard(async () => {
        await run('戦いに入る(野生)', () => encounter('grass', false), 1300); if (stop.current) return;
        await run('戦いに入る(人との勝負)', () => encounter('fire', true), 1600); if (stop.current) return;
        await run('伝説の相手の登場', () => grandEntry(foe.current, 'ice', root.current), 3000); if (stop.current) return;
        await run('体当たり', () => cast('tackle', me.current, foe.current, 'light', { power: 2, text: '-12', name: 'ぶつかる', root: root.current }), 1400); if (stop.current) return;
        for (const [el, ja] of ELS) { await one(el, ja, false); if (stop.current) return; }
        for (const [el, ja] of ELS) { await one(el, ja, true); if (stop.current) return; }
        await run('よく効いた', () => cast('type', me.current, foe.current, 'water', { power: 2, text: '-36', eff: 1, name: '水の技', root: root.current }), 1900); if (stop.current) return;
        await run('効きがうすい', () => cast('type', me.current, foe.current, 'grass', { power: 2, text: '-4', eff: -1, name: '草の技', root: root.current }), 1700); if (stop.current) return;
        await run('会心', () => cast('tackle', me.current, foe.current, 'light', { power: 3, text: '会心 -52', crit: true, eff: 1, name: 'ぶつかる', root: root.current }), 1900); if (stop.current) return;
        await run('とどめ', () => cast('type', me.current, foe.current, 'fire', { power: 3, text: '-40', kill: true, name: '火の技', root: root.current }), 2300); if (stop.current) return;
        await run('倒れる → 次が出る', () => { vanish(foe.current, 'fire'); window.setTimeout(() => summon(foe.current, 'thunder'), 900); }, 2200); if (stop.current) return;
        await run('相手の大技を受ける', () => cast('big', foe.current, me.current, 'thunder', { power: 3, text: '-33', name: '落雷', img: foe.current?.src, root: root.current, hurt: true }), 3300); if (stop.current) return;
        await run('勝ち', () => victory(me.current, 'earth', true), 2600); if (stop.current) return;
        await run('封じる', () => sealFx(foe.current, null, 'thunder'), 2800); if (stop.current) return;
        await run('進化', () => evolveFx(me.current, 'earth'), 4000);
    });
    const btn = (t: string, f: () => void, on = false) => <button key={t} onClick={f} style={{ border: `1px solid ${on ? GOLD : 'rgba(255,246,200,.35)'}`, background: on ? 'rgba(246,200,95,.22)' : 'rgba(11,9,7,.82)', color: '#FFF6C8', borderRadius: 10, padding: '7px 10px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{t}</button>;
    const solo = (name: string, f: () => number | void, wait?: number) => btn(name, () => { void guard(() => run(name, f, wait)); });

    return (
        <div ref={root} data-fx-root style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0B0907', color: '#FFF6C8', fontFamily: '"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/study-monster/battle.webp)', backgroundSize: 'cover', backgroundPosition: '50% 38%' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,6,2,.35), rgba(8,6,2,0) 12%, rgba(8,6,2,0) 48%, rgba(8,6,2,.9) 70%)' }} />
            <div style={{ position: 'absolute', top: 10, left: 0, right: 0, textAlign: 'center', fontWeight: 900, fontSize: 15, letterSpacing: 2, textShadow: '0 2px 0 #000' }}>{label}<span style={{ marginLeft: 10, fontSize: 11, opacity: .7 }}>粒の量 {Math.round(q * 100)}%</span></div>
            <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto', height: '58%' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={foe} src="/monster/m010.webp" alt="" style={{ position: 'absolute', right: '8%', top: '12%', width: 150, height: 150, objectFit: 'contain', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.6))' }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={me} src="/monster/m114.webp" alt="" style={{ position: 'absolute', left: '8%', bottom: '0%', width: 170, height: 170, objectFit: 'contain', transform: 'scaleX(-1)', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.6))' }} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '40%', overflowY: 'auto', padding: '8px 10px 14px', boxSizing: 'border-box' }}>
                <div style={{ maxWidth: 560, margin: '0 auto', display: 'grid', gap: 8 }}>
                    <div ref={row} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {btn(busy ? '止める' : '全部を順に流す(約1分半)', all, true)}
                        {btn(synth ? '合成の音: 鳴らす' : '合成の音: 切(ゲームでも切)', () => setSynth(v => !v), synth)}
                        {(['', 'leaf', 'sea', 'gear', 'snow', 'royal'] as const).map(a => btn(a ? `空気 ${({ leaf: '森', sea: '港', gear: '塔', snow: '峠', royal: '城' } as const)[a]}` : '空気なし', () => setAir(a), air === a))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {ELS.map(([el, ja]) => btn(`${ja}`, () => { void guard(() => one(el, ja, false)); }))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {ELS.map(([el, ja]) => btn(`${ja} 大技`, () => { void guard(() => one(el, ja, true)); }))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {solo('入る(野生)', () => encounter('grass', false), 1300)}
                        {solo('入る(人)', () => encounter('fire', true), 1600)}
                        {solo('伝説の登場', () => grandEntry(foe.current, 'ice', root.current), 3000)}
                        {solo('体当たり', () => cast('tackle', me.current, foe.current, 'light', { power: 2, text: '-12', name: 'ぶつかる', root: root.current }), 1400)}
                        {solo('よく効いた', () => cast('type', me.current, foe.current, 'water', { power: 2, text: '-36', eff: 1, name: '水の技', root: root.current }), 1900)}
                        {solo('効きがうすい', () => cast('type', me.current, foe.current, 'grass', { power: 2, text: '-4', eff: -1, name: '草の技', root: root.current }), 1700)}
                        {solo('会心', () => cast('tackle', me.current, foe.current, 'light', { power: 3, text: '会心 -52', crit: true, eff: 1, name: 'ぶつかる', root: root.current }), 1900)}
                        {solo('とどめ', () => cast('type', me.current, foe.current, 'fire', { power: 3, text: '-40', kill: true, name: '火の技', root: root.current }), 2300)}
                        {solo('受ける', () => cast('big', foe.current, me.current, 'thunder', { power: 3, text: '-33', name: '落雷', img: foe.current?.src, root: root.current, hurt: true }), 3300)}
                        {solo('構え', () => { ready(me.current, 'earth'); window.setTimeout(() => ready(me.current, 'earth', true), 700); }, 1600)}
                        {solo('回復', () => aura('heal', me.current, foe.current, 'grass'), 1500)}
                        {solo('しびれ', () => { aura('para', me.current, foe.current, 'thunder'); for (let i = 0; i < 8; i++) window.setTimeout(() => ail(foe.current, 'para'), 600 + i * 300); }, 3200)}
                        {solo('やけど', () => { aura('burn', me.current, foe.current, 'fire'); for (let i = 0; i < 8; i++) window.setTimeout(() => ail(foe.current, 'burn'), 600 + i * 300); }, 3200)}
                        {solo('毒', () => { aura('poison', me.current, foe.current, 'poison'); for (let i = 0; i < 8; i++) window.setTimeout(() => ail(foe.current, 'poison'), 600 + i * 300); }, 3200)}
                        {solo('倒れる', () => { vanish(foe.current, 'fire'); window.setTimeout(() => summon(foe.current, 'thunder'), 900); }, 2200)}
                        {solo('勝ち', () => victory(me.current, 'earth', true), 2600)}
                        {solo('封じる', () => sealFx(foe.current, null, 'thunder'), 2800)}
                        {solo('進化', () => evolveFx(me.current, 'earth'), 4000)}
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
