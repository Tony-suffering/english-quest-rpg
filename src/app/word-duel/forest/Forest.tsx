'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from 'react';
import Battle, { baseOf, type BUnit, type BQ, type Mods } from '../quest/Battle';
import { playSfx, loadSfx } from '@/app/english/duel/DuelGame';
import DEX from '@/data/monster-dex-lite.json';
import STORY from '@/data/quest-story.json';
import { TX, type BoonId, type EvId, type UpId } from './text';

/**
 * はじまりの森の1ラン(2026-12-10 本人「ローグライク的な要素とRPG要素をまぜたい」「作って」。手本は Hades)。
 *   1回の挑戦 = 分かれ道の地図を下から上へ。野生・札使い・出来事・店・焚き火・宝、てっぺんがセノエのジム
 *   勝つと 加護(ジムリーダーたちの力)か仲間か回復を1つ選ぶ。加護は重ねると強くなり、その回だけの戦い方になる
 *   倒れたら挑戦は終わり、拾った物は消える。持ち帰った灯でホサクに道具をこしらえてもらう(ずっと残る)
 *   帰るたびにホサクの家の会話が1つ進む。相棒のLvもずっと残る
 *   戦いは旅の戦い(quest/Battle.tsx)そのまま。本人「今のクイズのまま」
 */

type DM = { id: string; name: string; type: string; land: number; line: number; stage: number; stages: number; rarity: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: DM[] };
const MON: Record<string, DM> = Object.fromEntries(D.mons.map(m => [m.id, m]));
const ST = STORY as unknown as { cast: Record<string, { name: string }>; scenes: Record<string, [string, string][]> };
type W = { i: string; w: string; j: string; b: number; p: string; l: string; lj: string };
type Line = readonly [string, string];

const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const KEY = 'duel:forest:v1';
const PROG = 'duel:progress:v1:toeic-500';
const MUTE = 'duel:quest:mute:v1';
const FACE: Record<string, string> = { haru: '/quest/haru.webp', kai: '/study-monster/rival.webp', g500: '/quest/g500.webp', g600: '/quest/g600.webp', g700: '/quest/g700.webp', g800: '/quest/g800.webp', g900: '/quest/g900.webp' };
const nameOf = (k: string) => (k === 'narr' ? '' : ST.cast[k]?.name || '');
const LEADS = ['m001', 'm004', 'm007'];
const POOL = D.mons.filter(m => m.land === 500 && m.stage === 1 && !['legend', 'myth', 'partner'].includes(m.rarity)).map(m => m.id);
const ACE = 'm021';
const img = (k: string) => MON[k]?.art || `/monster/${k}.webp`;
const lvOf = (xp: number) => 1 + Math.floor(Math.sqrt(xp / 12));
const XP0 = 192;   // Lv5 から
const ROWS = 7;
const COST: Record<UpId, number[]> = { hp: [6, 10, 16], gold: [4, 8, 12], boon: [12], seat: [15] };
const BOON_IDS = Object.keys(TX.boons) as BoonId[];
const EV_IDS = Object.keys(TX.events) as EvId[];
const rnd = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const mix = <T,>(a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

type NT = 'wild' | 'trainer' | 'event' | 'shop' | 'rest' | 'treasure' | 'gym';
type Node = { t: NT; x: number; next: number[]; ev?: EvId; foe?: string[] };
type Mem = { k: string; lv: number; hp: number };
type Run = { map: Node[][]; row: number; col: number; party: Mem[]; gold: number; boons: Partial<Record<BoonId, number>>; right: number; wins: number; train: number };
type Save = { lead?: string; xp: number; runs: number; scene: number; embers: number; up: Record<UpId, number>; clears: number; best: number; run?: Run };
type Reward = { t: 'boon'; id: BoonId } | { t: 'mate'; k: string } | { t: 'heal' };
type Scr =
    | { s: 'home' }
    | { s: 'map' }
    | { s: 'boon'; offer: BoonId[]; text: string }
    | { s: 'event'; ev: EvId }
    | { s: 'shop'; sold: string[] }
    | { s: 'rest' }
    | { s: 'reward'; gold: number; heal: number; lvup: number; offer: Reward[] }
    | { s: 'battle'; kind: 'wild' | 'rival' | 'gym'; foe: BUnit[]; owner?: string; n: number }
    | { s: 'end'; clear: boolean; row: number; got: number; right: number };

const SHORT: Record<NT, string> = { wild: '野生', trainer: '札使い', event: '出来事', shop: 'ソマキチの店', rest: '焚き火', treasure: '宝', gym: 'セノエのジム' };
const NODE: Record<NT, { g: string; c: string }> = {
    wild: { g: '野', c: '#7BC47F' }, trainer: { g: '札', c: '#E58B5B' }, event: { g: '謎', c: '#A98BE0' },
    shop: { g: '店', c: '#E8C35A' }, rest: { g: '火', c: '#F08A4B' }, treasure: { g: '宝', c: '#F6C85F' }, gym: { g: '城', c: '#F6C85F' },
};

function genMap(): Node[][] {
    const W = [3, 2, 3, 3, 3, 2];   // 390幅で札の名が重ならない数
    const rows: Node[][] = W.map(w => Array.from({ length: w }, (_, i) => ({ t: 'wild' as NT, x: Math.min(.92, Math.max(.08, (i + .5) / w + (Math.random() - .5) * .06)), next: [] as number[] })));
    rows.push([{ t: 'gym', x: .5, next: [] }]);
    for (let r = 0; r < rows.length - 1; r++) {
        const a = rows[r], b = rows[r + 1];
        a.forEach(n => { n.next = b.map((m, j) => ({ j, d: Math.abs(m.x - n.x) })).sort((p, q) => p.d - q.d).filter((p, i) => i === 0 || p.d < .3).slice(0, 2).map(p => p.j); });
        b.forEach((m, j) => { if (!a.some(n => n.next.includes(j))) a.reduce((p, q) => (Math.abs(q.x - m.x) < Math.abs(p.x - m.x) ? q : p)).next.push(j); });
    }
    const pick = (r: number): NT => {
        const w: [NT, number][] = [['wild', 40], ['trainer', r >= 2 ? 22 : 0], ['event', 24], ['shop', r >= 2 ? 9 : 0], ['treasure', 4], ['rest', r >= 3 ? 6 : 0]];
        let x = Math.random() * w.reduce((s, [, v]) => s + v, 0);
        for (const [t, v] of w) { x -= v; if (x < 0) return t; }
        return 'wild';
    };
    rows.forEach((row, r) => row.forEach(n => { if (r > 0 && r < 5) n.t = pick(r); if (r === 5) n.t = Math.random() < .6 ? 'rest' : 'shop'; }));
    if (!rows[3].some(n => n.t === 'treasure')) rnd(rows[3]).t = 'treasure';
    if (!rows[5].some(n => n.t === 'rest')) rows[5][0].t = 'rest';
    rows.forEach(row => row.forEach(n => {
        if (n.t === 'event') n.ev = rnd(EV_IDS);
        if (n.t === 'wild') n.foe = [rnd(POOL)];
        if (n.t === 'trainer') n.foe = mix(POOL).slice(0, 2);
    }));
    return rows;
}

const fresh = (): Save => ({ xp: XP0, runs: 0, scene: 0, embers: 0, up: { hp: 0, gold: 0, boon: 0, seat: 0 }, clears: 0, best: 0 });
function load(): Save {
    try {
        const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Save | null;
        if (s && s.up) return s;
        const q = JSON.parse(localStorage.getItem('duel:quest:v1') || 'null') as { party?: string[] } | null;
        const lead = q?.party?.[0];
        return { ...fresh(), lead: lead && MON[lead] ? lead : undefined };
    } catch { return fresh(); }
}

function unit(k: string, lv: number): BUnit {
    const m = MON[k], t = D.types[m?.type || 'grass'];
    return { id: k, name: m?.name || '', img: img(k), type: m?.type || 'grass', el: t?.ja || '', color: t?.color || GOLD, lv, base: baseOf(m) };
}

/** 問題を出す。旅(Quest.tsx mkAsk)と同じ考え: 知ってる語 65% / 新しい語 35% / 外した語は当てるまで戻る */
function mkAsk(words: W[]): (hard: 0 | 1 | 2, wordId?: string) => BQ | null {
    let pw: Record<string, { ok?: string[]; last?: number }> = {};
    try { pw = (JSON.parse(localStorage.getItem(PROG) || '{}') || {}).words || {}; } catch { /* 空で */ }
    const known = (id: string) => (pw[id]?.ok || []).length > 0;
    const by = new Map(words.map(x => [x.i, x]));
    const band = words.filter(w => w.b === 500);
    const nw = mix(band.filter(w => !known(w.i)).map(w => w.i)), old = mix(words.filter(w => known(w.i)).map(w => w.i)).slice(0, 60);
    const retry = mix(Object.keys(pw).filter(id => pw[id]?.last === 0 && by.has(id)));
    let n = 0, o = 0, r = 0;
    const recent: string[] = [];
    const pick1 = () => (retry.length && Math.random() < .3 ? retry[r++ % retry.length] : old.length >= 3 && (!nw.length || Math.random() < .65) ? old[o++ % old.length] : nw.length ? nw[n++ % nw.length] : rnd(band).i);
    return (hard, wordId) => {
        let id = (wordId && by.has(wordId) && wordId) || pick1();
        for (let t = 0; t < 12 && recent.includes(id); t++) id = pick1();
        const x = by.get(id); if (!x) return null;
        recent.push(x.i); if (recent.length > 8) recent.shift();
        const pool = words.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j && y.w !== x.w), same = pool.filter(y => y.p === x.p);
        const others = mix(same.length >= 3 ? same : pool).slice(0, hard === 0 ? 2 : 3);
        const fr = !known(x.i), again = retry.includes(x.i);
        if (hard === 2) return { id: x.i, prompt: x.j, tag: again ? 'もう一度 ・ 英語では？' : fr ? 'NEW ・ 英語では？' : '英語では？', choices: mix([x.w, ...others.map(y => y.w)]), answer: x.w, word: x.w, ja: x.j, line: x.l, lineJa: x.lj, rev: true, fresh: fr };
        return { id: x.i, prompt: x.w, tag: again ? 'もう一度 ・ 意味は？' : fr ? 'NEW ・ 意味は？' : '意味は？', choices: mix([x.j, ...others.map(y => y.j)]), answer: x.j, word: x.w, ja: x.j, line: x.l, lineJa: x.lj, fresh: fr };
    };
}
/** 当てた・外したを、旅や塔と同じ台帳に書く */
function logWords(right: string[], wrong: string[]) {
    try {
        const p = JSON.parse(localStorage.getItem(PROG) || 'null') || { words: {} };
        p.words = p.words || {};
        const put = (id: string, ok: boolean) => {
            const o = p.words[id] || { seen: 0, ok: [], miss: 0 };
            o.seen = (o.seen || 0) + 1;
            if (ok) { o.ok = [...new Set([...(o.ok || []), 'forest'])]; o.last = 1; } else { o.miss = (o.miss || 0) + 1; o.last = 0; }
            p.words[id] = o;
        };
        right.forEach(id => put(id, true)); wrong.forEach(id => put(id, false));
        localStorage.setItem(PROG, JSON.stringify(p));
    } catch { /* 保存できない端末は、その場の遊びだけ */ }
}

const panel: React.CSSProperties = { width: '100%', maxWidth: 460, borderRadius: 18, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg,#1E170C,#0B0907)', color: '#FFF8E2', padding: '18px 16px 16px', boxShadow: '0 20px 60px rgba(0,0,0,.6)', boxSizing: 'border-box' };
const goldBtn: React.CSSProperties = { border: 'none', borderRadius: 14, padding: '14px 18px', background: 'linear-gradient(180deg,#FFE7A0,#F6C85F 45%,#B8841E)', color: '#2A1A04', fontWeight: 900, fontSize: 17, letterSpacing: 2, fontFamily: serif, cursor: 'pointer', boxShadow: '0 4px 0 #7A5410, 0 8px 22px rgba(246,200,95,.35)' };
const darkBtn = (c = GOLD, off = false): React.CSSProperties => ({ border: `1.5px solid ${off ? 'rgba(255,255,255,.15)' : c}`, borderRadius: 12, padding: '12px 14px', background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(16,12,4,.98))', color: off ? 'rgba(255,248,226,.35)' : '#FFF8E2', fontWeight: 800, fontSize: 14, cursor: off ? 'default' : 'pointer', textAlign: 'left', width: '100%' });
const CSS = `
@keyframes fr-in { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
@keyframes fr-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(246,200,95,.65), 0 6px 16px rgba(0,0,0,.5) } 50% { box-shadow: 0 0 0 9px rgba(246,200,95,0), 0 6px 16px rgba(0,0,0,.5) } }
@keyframes fr-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
@keyframes fr-glow { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
`;

export default function Forest() {
    const [save, setSave] = useState<Save | null>(null);
    const [scr, setScr] = useState<Scr>({ s: 'home' });
    const [talk, setTalk] = useState<{ lines: readonly Line[]; i: number; then?: () => void } | null>(null);
    const [words, setWords] = useState<W[] | null>(null);
    const [mute, setMute] = useState(true);
    const audio = useRef<HTMLAudioElement | null>(null);
    const mapRef = useRef<HTMLDivElement | null>(null);
    const saveRef = useRef<Save | null>(null); saveRef.current = save;   // 会話のあとで終わるとき、古い save を読まないように

    useEffect(() => {
        const s = load(); setSave(s);
        try { setMute(localStorage.getItem(MUTE) === '1'); } catch { /* 既定は無音 */ }
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setWords(d.words)).catch(() => setWords([]));
        if (s.run) setScr({ s: 'map' });
        else if (s.scene === 0 && s.lead) { setTalk({ lines: TX.scenes[0], i: 0 }); setSave({ ...s, scene: 1 }); }
    }, []);
    useEffect(() => { if (save) try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 保存できなくても遊べる */ } }, [save]);
    useEffect(() => { if (scr.s === 'map') window.setTimeout(() => mapRef.current?.querySelector('[data-fr-open="1"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); }, [scr.s]);

    const sfx = (n: string) => { if (!mute) playSfx(n); };
    const say = (id: string) => { if (mute) return; try { audio.current?.pause(); const a = new Audio(`/duel/voice/w-${id}.mp3`); a.volume = .9; audio.current = a; a.play().catch(() => { /* 鳴らなくても進む */ }); } catch { /* 同上 */ } };
    const ask = useMemo(() => (words && words.length > 20 && scr.s === 'battle' ? mkAsk(words) : null), [words, scr]);
    const edit = (f: (s: Save) => void) => setSave(s => { if (!s) return s; const n = structuredClone(s); f(n); return n; });

    if (!save) return <div style={{ position: 'fixed', inset: 0, background: '#0B0907' }} />;
    const run = save.run;
    const leadLv = lvOf(save.xp) + (run?.train || 0);
    const bl = (id: BoonId) => run?.boons[id] || 0;
    const mods: Mods = {
        hp: 1 + save.up.hp * .1,
        taken: [1, .8, .6][bl('wall')], combo: [0, 1.5, 2][bl('legion')] || undefined,
        graze: [.3, .6, .9][bl('omen')], gauge: bl('frost'), dmg: [1, 1.25, 1.5][bl('vein')],
    };
    const healAll = (r: Run, f: number) => { r.party.forEach(m => { m.hp = Math.min(1, m.hp + f); }); };
    const hurtAll = (r: Run, f: number) => { r.party.forEach(m => { if (m.hp > 0) m.hp = Math.max(.05, m.hp - f); }); };
    const offerBoons = (r: Run | undefined, n: number) => mix(BOON_IDS.filter(id => (r?.boons[id] || 0) < 2)).slice(0, n);

    const startRun = () => {
        loadSfx();
        const party: Mem[] = [{ k: save.lead!, lv: lvOf(save.xp), hp: 1 }];
        if (save.up.seat) party.push({ k: rnd(POOL), lv: 4, hp: 1 });
        const r: Run = { map: genMap(), row: -1, col: 0, party, gold: 20 + save.up.gold * 20, boons: {}, right: 0, wins: 0, train: 0 };
        edit(s => { s.run = r; });
        if (save.up.boon) setScr({ s: 'boon', offer: offerBoons(r, 3), text: '森の口で、ホサクが札を三枚ひろげた。ひとつ持っていけ。' });
        else setScr({ s: 'map' });
    };
    const endRun = (clear: boolean, more = 0) => {
        const r = (saveRef.current || save).run!; const row = Math.max(0, r.row + 1), right = r.right + more;
        const got = 2 + row * 2 + Math.floor(right / 4) + r.wins + (clear ? 15 : 0);
        edit(s => { s.embers += got; s.runs += 1; s.best = Math.max(s.best, row); if (clear) s.clears += 1; delete s.run; });
        setScr({ s: 'end', clear, row, got, right });
    };
    const goHome = (clear: boolean) => {
        setScr({ s: 'home' });
        if (clear) { setTalk({ lines: TX.clearScene, i: 0 }); return; }
        const k = save.scene;
        if (k < TX.scenes.length) { setTalk({ lines: TX.scenes[k], i: 0 }); edit(s => { s.scene = k + 1; }); }
        else setTalk({ lines: TX.idle, i: 0 });
    };
    const fight = (kind: 'wild' | 'rival' | 'gym', foe: BUnit[], owner?: string) => setScr({ s: 'battle', kind, foe, owner, n: Date.now() });
    const enter = (row: number, col: number) => {
        sfx('tap');
        const n = run!.map[row][col];
        edit(s => { s.run!.row = row; s.run!.col = col; });
        if (n.t === 'wild') fight('wild', [unit(n.foe![0], 2 + row)]);   // 森の口 Lv2 → 5段目 Lv7
        else if (n.t === 'trainer') fight('rival', [unit(n.foe![0], 2 + row), unit(n.foe![1], 3 + row)], TX.nodes.trainer);   // 札使いは3段目から。1戦目でタイプ負けの Lv6 に2発で倒された(12/10 確かめ)
        else if (n.t === 'gym') setTalk({ lines: ST.scenes.gym_500_pre || [], i: 0, then: () => fight('gym', [unit(POOL[0], 9), unit(POOL[1], 9), unit(ACE, 11)], nameOf('g500')) });
        else if (n.t === 'event') setScr({ s: 'event', ev: n.ev || 'shrine' });
        else if (n.t === 'shop') setScr({ s: 'shop', sold: [] });
        else if (n.t === 'rest') setScr({ s: 'rest' });
        else setScr({ s: 'boon', offer: offerBoons(run, 3), text: TX.treasure.text });
    };
    const btDone = (win: boolean, right: string[], wrong: string[], _used: string[], downed: number[], _left?: number, mine?: number[]) => {
        logWords(right, wrong);
        if (scr.s !== 'battle' || !run) return;
        const kind = scr.kind, foe = scr.foe;
        const alive = run.party.map((m, i) => ({ m, i })).filter(x => x.m.hp > 0).slice(0, 3);
        const hp = run.party.map(m => m.hp);
        (mine || []).forEach((f, j) => { if (alive[j]) hp[alive[j].i] = f; });
        const lv0 = lvOf(save.xp);
        const gain = downed.reduce((s, l) => s + l * 8, 0);
        edit(s => { const r = s.run!; r.right += right.length; r.party.forEach((m, i) => { m.hp = hp[i]; }); s.xp += gain; r.party[0].lv = lvOf(s.xp); });
        if (!win) {
            if (hp.some(h => h > 0)) { setScr({ s: 'map' }); return; }   // 逃げた: 先へ進めるが、何ももらえない
            endRun(false, right.length); return;
        }
        if (kind === 'gym') { setTalk({ lines: ST.scenes.gym_500_win || [], i: 0, then: () => endRun(true) }); setScr({ s: 'map' }); return; }
        const gold = Math.round(((kind === 'rival' ? 22 : 10) + Math.floor(Math.random() * 7)) * [1, 1.5, 2][bl('rival')]);
        const heal = [0, .2, .4][bl('keeper')];
        const lvup = lvOf(save.xp + gain) - lv0;
        const offer: Reward[] = offerBoons(run, 2).map(id => ({ t: 'boon' as const, id }));
        offer.push(kind === 'wild' && run.party.length < 3 ? { t: 'mate', k: foe[0].id } : { t: 'heal' });
        edit(s => { const r = s.run!; r.gold += gold; r.wins += 1; if (heal) healAll(r, heal); r.party.slice(1).forEach(m => { if (m.hp > 0) m.lv += 1; }); });
        setScr({ s: 'reward', gold, heal, lvup, offer });
    };
    const takeBoon = (id: BoonId) => { sfx('win'); edit(s => { const r = s.run!; r.boons[id] = Math.min(2, (r.boons[id] || 0) + 1); }); setScr({ s: 'map' }); };
    const takeReward = (w: Reward) => {
        if (w.t === 'boon') { takeBoon(w.id); return; }
        sfx('win');
        if (w.t === 'mate') edit(s => { const r = s.run!; r.party.push({ k: w.k, lv: 3 + Math.max(0, r.row), hp: 1 }); });
        else edit(s => healAll(s.run!, .3));
        setScr({ s: 'map' });
    };

    // ---------- 共通の部品 ----------
    const Hud = () => run ? (
        <div data-fr-hud style={{ position: 'sticky', top: 0, zIndex: 20, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'linear-gradient(180deg, rgba(8,6,2,.92), rgba(8,6,2,.7))', borderBottom: '1px solid rgba(246,200,95,.3)', backdropFilter: 'blur(4px)' }}>
            <div style={{ display: 'flex', gap: 6 }}>
                {run.party.map((m, i) => (
                    <div key={i} data-fr-mem style={{ width: 44, textAlign: 'center', opacity: m.hp > 0 ? 1 : .35 }}>
                        <img src={img(m.k)} alt="" style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: '50%', background: 'rgba(255,255,255,.08)', border: `1.5px solid ${i === 0 ? GOLD : 'rgba(255,255,255,.25)'}` }} />
                        <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,.15)', overflow: 'hidden', marginTop: 2 }}><div style={{ width: `${Math.round(m.hp * 100)}%`, height: '100%', background: m.hp > .5 ? '#4ADE80' : m.hp > .25 ? '#FACC15' : '#EF4444' }} /></div>
                        <div style={{ fontSize: 9, color: 'rgba(255,248,226,.75)', marginTop: 1 }}>Lv{i === 0 ? leadLv : m.lv}</div>
                    </div>
                ))}
            </div>
            <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'flex-end' }}>
                {BOON_IDS.filter(id => bl(id)).map(id => (
                    <div key={id} title={TX.boons[id].name} style={{ position: 'relative', width: 26, height: 26 }}>
                        <img src={FACE[TX.boons[id].who]} alt="" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', objectPosition: '50% 18%', border: `1.5px solid ${GOLD}` }} />
                        {bl(id) === 2 && <div style={{ position: 'absolute', right: -3, bottom: -3, fontSize: 8, fontWeight: 900, background: GOLD, color: '#2A1A04', borderRadius: 6, padding: '0 3px' }}>II</div>}
                    </div>
                ))}
            </div>
            <div data-fr-gold style={{ fontFamily: serif, fontWeight: 900, color: GOLD, fontSize: 16, whiteSpace: 'nowrap' }}>金 {run.gold}</div>
        </div>
    ) : null;
    const Shade = ({ children }: { children: React.ReactNode }) => (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, background: 'rgba(6,5,4,.82)', backdropFilter: 'blur(3px)', animation: 'fr-in .25s both' }}>{children}</div>
    );
    const BoonCard = ({ id, onPick }: { id: BoonId; onPick: () => void }) => {
        const b = TX.boons[id], lv = bl(id);
        return (
            <button data-fr-boon={id} onClick={onPick} style={{ ...darkBtn(GOLD), display: 'flex', gap: 12, alignItems: 'center', padding: 12 }}>
                <img src={FACE[b.who]} alt="" style={{ width: 58, height: 58, flex: '0 0 58px', borderRadius: '50%', objectFit: 'cover', objectPosition: '50% 18%', border: `2px solid ${GOLD}`, boxShadow: '0 0 14px rgba(246,200,95,.35)' }} />
                <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span style={{ fontFamily: serif, fontSize: 17, fontWeight: 900, color: GOLD }}>{b.name}</span>
                        <span style={{ fontSize: 10, fontWeight: 900, padding: '1px 7px', borderRadius: 99, background: lv ? '#F6C85F' : 'rgba(255,255,255,.12)', color: lv ? '#2A1A04' : '#FFF8E2' }}>{lv ? '強まる II' : '新しく'}</span>
                    </span>
                    <span style={{ display: 'block', fontSize: 13, fontWeight: 800, marginTop: 3 }}>{lv ? b.d2 : b.d1}</span>
                    <span style={{ display: 'block', fontSize: 11.5, color: 'rgba(255,248,226,.65)', marginTop: 4, fontFamily: serif }}>{nameOf(b.who)} ・ {b.say}</span>
                </span>
            </button>
        );
    };

    // ---------- 画面 ----------
    const home = () => {
        const lead = save.lead;
        return (
            <div style={{ minHeight: '100%', padding: '18px 14px 40px', boxSizing: 'border-box', maxWidth: 520, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <a href="/word-duel/quest" style={{ color: 'rgba(255,248,226,.7)', fontSize: 12, textDecoration: 'none' }}>旅へ戻る</a>
                    <button onClick={() => { const v = !mute; setMute(v); try { localStorage.setItem(MUTE, v ? '1' : '0'); } catch { /* 切りかえだけ */ } }} style={{ background: 'none', border: '1px solid rgba(255,248,226,.3)', borderRadius: 99, color: '#FFF8E2', fontSize: 11, padding: '4px 10px' }}>{mute ? '音 OFF' : '音 ON'}</button>
                </div>
                <div style={{ textAlign: 'center', marginTop: 10 }}>
                    <div style={{ fontSize: 11, letterSpacing: 5, color: 'rgba(246,200,95,.8)' }}>はじまりの森</div>
                    <div style={{ fontFamily: serif, fontSize: 30, fontWeight: 900, color: '#FFF8E2', letterSpacing: 6, textShadow: '0 2px 12px rgba(0,0,0,.6)' }}>{TX.ui.home}</div>
                </div>
                <div style={{ position: 'relative', height: 230, marginTop: 6 }}>
                    <img src={FACE.haru} alt="" style={{ position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)', height: 230, objectFit: 'contain', filter: 'drop-shadow(0 8px 20px rgba(0,0,0,.6))' }} />
                    {lead && <img src={img(lead)} alt="" style={{ position: 'absolute', right: '4%', bottom: 4, width: 112, height: 112, objectFit: 'contain', animation: 'fr-float 2.6s ease-in-out infinite', filter: 'drop-shadow(0 6px 12px rgba(0,0,0,.6))' }} />}
                </div>
                {!lead ? (
                    <div style={{ ...panel, marginTop: 10 }}>
                        <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 900, textAlign: 'center' }}>相棒をえらぶ</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12 }}>
                            {LEADS.map(k => (
                                <button key={k} data-fr-lead={k} onClick={() => { edit(s => { s.lead = k; s.scene = 1; }); setTalk({ lines: TX.scenes[0], i: 0 }); }} style={{ ...darkBtn(D.types[MON[k].type].color), textAlign: 'center', padding: 8 }}>
                                    <img src={img(k)} alt="" style={{ width: '100%', height: 80, objectFit: 'contain' }} />
                                    <div style={{ fontFamily: serif, fontWeight: 900 }}>{MON[k].name}</div>
                                    <div style={{ fontSize: 11, color: D.types[MON[k].type].color }}>{D.types[MON[k].type].ja}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        <button data-fr-go onClick={startRun} style={{ ...goldBtn, width: '100%', marginTop: 12, fontSize: 20, padding: '16px 18px' }}>{TX.ui.go}</button>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 12 }}>
                            {[['相棒', `Lv${lvOf(save.xp)}`], ['挑んだ', `${save.runs}回`], ['最も奥', `${save.best}/${ROWS}`], ['抜けた', `${save.clears}回`]].map(([a, b]) => (
                                <div key={a} style={{ textAlign: 'center', padding: '8px 2px', borderRadius: 10, background: 'rgba(255,255,255,.05)', border: '1px solid rgba(246,200,95,.2)' }}>
                                    <div style={{ fontSize: 10, color: 'rgba(255,248,226,.6)' }}>{a}</div>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, color: GOLD }}>{b}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ ...panel, marginTop: 12, padding: '14px 14px 12px' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16 }}>ホサクにこしらえてもらう</div>
                                <div data-fr-embers style={{ fontFamily: serif, fontWeight: 900, color: GOLD, fontSize: 18 }}>{TX.ui.embers} {save.embers}</div>
                            </div>
                            <div style={{ fontSize: 11, color: 'rgba(255,248,226,.6)', marginTop: 2 }}>{TX.ui.embersd}</div>
                            <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
                                {(Object.keys(TX.upgrades) as UpId[]).map(id => {
                                    const lv = save.up[id], max = COST[id].length, cost = COST[id][lv], full = lv >= max, can = !full && save.embers >= cost;
                                    return (
                                        <button key={id} data-fr-up={id} disabled={!can} onClick={() => { sfx('win'); edit(s => { s.embers -= cost; s.up[id] += 1; }); }} style={{ ...darkBtn(GOLD, !can), display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
                                            <span style={{ flex: 1 }}>
                                                <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 14, color: can || full ? '#FFF8E2' : undefined }}>{TX.upgrades[id].name}</span>
                                                <span style={{ marginLeft: 6, fontSize: 10, letterSpacing: 2, color: GOLD }}>{'●'.repeat(lv)}{'○'.repeat(max - lv)}</span>
                                                <span style={{ display: 'block', fontSize: 11, fontWeight: 600, marginTop: 2 }}>{TX.upgrades[id].d}</span>
                                            </span>
                                            <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 14, color: full ? 'rgba(255,248,226,.4)' : GOLD, whiteSpace: 'nowrap' }}>{full ? '済み' : `灯 ${cost}`}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}
            </div>
        );
    };

    const map = () => {
        if (!run) return null;
        const H = 112, top = 70, total = top + ROWS * H + 30;
        const y = (r: number) => top + (ROWS - 1 - r) * H;
        const px = (x: number) => 15 + x * 70;   // 端の札が画面から切れないように内側へ寄せる
        const open = (r: number, c: number) => (run.row === -1 ? r === 0 : r === run.row + 1 && run.map[run.row][run.col].next.includes(c));
        const passed = (r: number, c: number) => r === run.row && c === run.col;
        return (
            <div ref={mapRef} style={{ position: 'relative', maxWidth: 520, margin: '0 auto', height: total }}>
                <svg width="100%" height={total} viewBox={`0 0 100 ${total}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
                    {run.map.map((row, r) => row.map((n, c) => n.next.map(j => {
                        const on = passed(r, c) && open(r + 1, j);
                        return <line key={`${r}-${c}-${j}`} x1={px(n.x)} y1={y(r)} x2={px(run.map[r + 1][j].x)} y2={y(r + 1)} stroke={on ? GOLD : 'rgba(255,248,226,.22)'} strokeWidth={on ? 1.1 : .5} strokeDasharray={on ? '0' : '1.2 1.6'} vectorEffect="non-scaling-stroke" style={{ strokeWidth: on ? 3 : 1.5 }} />;
                    })))}
                </svg>
                {run.map.map((row, r) => row.map((n, c) => {
                    const o = open(r, c), here = passed(r, c), gone = r <= run.row && !here, gym = n.t === 'gym';
                    const sz = gym ? 84 : 54;
                    const label = SHORT[n.t];
                    return (
                        <div key={`${r}-${c}`} style={{ position: 'absolute', left: `${px(n.x)}%`, top: y(r), transform: 'translate(-50%,-50%)', textAlign: 'center', zIndex: o ? 3 : 2 }}>
                            <button data-fr-node={n.t} data-fr-open={o ? '1' : undefined} disabled={!o} onClick={() => enter(r, c)} style={{ width: sz, height: sz, borderRadius: '50%', padding: 0, cursor: o ? 'pointer' : 'default', border: `2.5px solid ${o || here ? NODE[n.t].c : 'rgba(255,248,226,.25)'}`, background: gym ? `center 18% / cover url(${FACE.g500})` : here ? 'radial-gradient(circle, #3A2A0E, #140E04)' : 'radial-gradient(circle at 40% 35%, #2A2214, #0E0A05)', color: o ? '#FFF8E2' : 'rgba(255,248,226,.4)', fontFamily: serif, fontWeight: 900, fontSize: gym ? 0 : 24, opacity: gone ? .35 : 1, animation: o ? 'fr-pulse 1.6s ease-in-out infinite' : undefined, boxShadow: '0 6px 16px rgba(0,0,0,.5)' }}>
                                {!gym && (here ? <img src={img(run.party[0].k)} alt="" style={{ width: '88%', height: '88%', objectFit: 'contain' }} /> : NODE[n.t].g)}
                            </button>
                            <div style={{ marginTop: 3, fontSize: gym ? 13 : 10.5, fontWeight: 800, whiteSpace: 'nowrap', color: o ? '#FFF8E2' : 'rgba(255,248,226,.45)', textShadow: '0 1px 3px #000', fontFamily: gym ? serif : undefined }}>{label}</div>
                        </div>
                    );
                }))}
                {run.row === -1 && <div style={{ position: 'absolute', left: 0, right: 0, top: y(0) + 52, textAlign: 'center', fontSize: 12, color: 'rgba(255,248,226,.75)', animation: 'fr-glow 2s infinite' }}>森の口。進む道をえらぶ</div>}
            </div>
        );
    };

    const event = (ev: EvId) => {
        const e = TX.events[ev], r = run!;
        const offA = ev === 'stray' && r.party.length >= 3, offB = ev === 'sack' && !BOON_IDS.some(id => (r.boons[id] || 0) === 1);
        const pick = (a: boolean) => {
            sfx('tap');
            if (ev === 'shrine' && a) { edit(s => hurtAll(s.run!, .3)); setScr({ s: 'boon', offer: offerBoons(r, 3), text: '祠の奥から、ひやりと光がさした。' }); return; }
            if (ev === 'tag') edit(s => { if (a) s.run!.gold += Math.round(25 * [1, 1.5, 2][bl('rival')]); else healAll(s.run!, 1); });
            if (ev === 'stray' && a) edit(s => { s.run!.party.push({ k: rnd(POOL), lv: 3 + Math.max(0, s.run!.row), hp: 1 }); });
            if (ev === 'sack') edit(s => { if (a) { s.run!.gold += Math.round(40 * [1, 1.5, 2][bl('rival')]); hurtAll(s.run!, .2); } else { const ids = BOON_IDS.filter(id => s.run!.boons[id] === 1); if (ids.length) s.run!.boons[rnd(ids)] = 2; } });
            setScr({ s: 'map' });
        };
        return (
            <Shade>
                <div data-fr-event={ev} style={panel}>
                    <div style={{ fontSize: 11, letterSpacing: 4, color: 'rgba(246,200,95,.8)' }}>{TX.nodes.event}</div>
                    <div style={{ fontFamily: serif, fontSize: 22, fontWeight: 900, marginTop: 2 }}>{e.title}</div>
                    <div style={{ fontFamily: serif, fontSize: 14.5, lineHeight: 1.9, marginTop: 10, color: 'rgba(255,248,226,.9)' }}>{e.text}</div>
                    <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
                        <button data-fr-a disabled={offA} onClick={() => pick(true)} style={darkBtn(GOLD, offA)}><b style={{ fontFamily: serif, fontSize: 15 }}>{e.a}</b><span style={{ display: 'block', fontSize: 12, marginTop: 3, color: offA ? undefined : 'rgba(255,248,226,.75)' }}>{e.ad}</span></button>
                        <button data-fr-b disabled={offB} onClick={() => pick(false)} style={darkBtn('rgba(255,248,226,.45)', offB)}><b style={{ fontFamily: serif, fontSize: 15 }}>{e.b}</b><span style={{ display: 'block', fontSize: 12, marginTop: 3, color: offB ? undefined : 'rgba(255,248,226,.75)' }}>{e.bd}</span></button>
                    </div>
                </div>
            </Shade>
        );
    };

    const shop = (sold: string[]) => {
        const r = run!;
        const items: { id: string; name: string; d: string; cost: number; on: () => void }[] = [
            { id: 'potion', name: TX.shop.potion, d: TX.shop.potiond, cost: 15, on: () => edit(s => healAll(s.run!, .4)) },
            { id: 'elixir', name: TX.shop.elixir, d: TX.shop.elixird, cost: 30, on: () => edit(s => healAll(s.run!, 1)) },
            { id: 'boon', name: TX.shop.boon, d: TX.shop.boond, cost: 40, on: () => setScr({ s: 'boon', offer: offerBoons(r, 3), text: TX.shop.say }) },
        ];
        return (
            <Shade>
                <div data-fr-shop style={panel}>
                    <div style={{ fontFamily: serif, fontSize: 22, fontWeight: 900 }}>{TX.nodes.shop}</div>
                    <div style={{ fontFamily: serif, fontSize: 14, lineHeight: 1.8, marginTop: 6, color: 'rgba(255,248,226,.85)' }}>{TX.shop.text}</div>
                    <div style={{ fontFamily: serif, fontSize: 14, marginTop: 4, color: GOLD }}>ソマキチ ・ {TX.shop.say}</div>
                    <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
                        {items.map(it => {
                            const off = sold.includes(it.id) || r.gold < it.cost || (it.id === 'boon' && !offerBoons(r, 1).length);
                            return (
                                <button key={it.id} data-fr-buy={it.id} disabled={off} onClick={() => { sfx('win'); edit(s => { s.run!.gold -= it.cost; }); if (it.id !== 'boon') setScr({ s: 'shop', sold: [...sold, it.id] }); it.on(); }} style={{ ...darkBtn(GOLD, off), display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span style={{ flex: 1 }}><b style={{ fontFamily: serif, fontSize: 15 }}>{it.name}</b><span style={{ display: 'block', fontSize: 12, marginTop: 2 }}>{sold.includes(it.id) ? '売り切れ' : it.d}</span></span>
                                    <span style={{ fontFamily: serif, fontWeight: 900, color: off ? undefined : GOLD }}>金 {it.cost}</span>
                                </button>
                            );
                        })}
                    </div>
                    <button data-fr-leave onClick={() => setScr({ s: 'map' })} style={{ ...darkBtn('rgba(255,248,226,.4)'), textAlign: 'center', marginTop: 10 }}>小屋を出る</button>
                </div>
            </Shade>
        );
    };

    const rest = () => (
        <Shade>
            <div data-fr-rest style={panel}>
                <div style={{ fontFamily: serif, fontSize: 22, fontWeight: 900 }}>{TX.nodes.rest}</div>
                <div style={{ fontFamily: serif, fontSize: 14.5, lineHeight: 1.9, marginTop: 8 }}>{TX.rest.text}</div>
                <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
                    <button data-fr-a onClick={() => { sfx('win'); edit(s => healAll(s.run!, .5)); setScr({ s: 'map' }); }} style={darkBtn()}><b style={{ fontFamily: serif, fontSize: 15 }}>{TX.rest.a}</b><span style={{ display: 'block', fontSize: 12, marginTop: 3, color: 'rgba(255,248,226,.75)' }}>{TX.rest.ad}</span></button>
                    <button data-fr-b onClick={() => { sfx('win'); edit(s => { s.run!.train += 2; }); setScr({ s: 'map' }); }} style={darkBtn()}><b style={{ fontFamily: serif, fontSize: 15 }}>{TX.rest.b}</b><span style={{ display: 'block', fontSize: 12, marginTop: 3, color: 'rgba(255,248,226,.75)' }}>{TX.rest.bd}</span></button>
                </div>
            </div>
        </Shade>
    );

    const boonPick = (offer: BoonId[], text: string) => (
        <Shade>
            <div data-fr-pick style={panel}>
                <div style={{ fontFamily: serif, fontSize: 14.5, lineHeight: 1.8, color: 'rgba(255,248,226,.9)' }}>{text}</div>
                <div style={{ fontFamily: serif, fontSize: 20, fontWeight: 900, marginTop: 6, color: GOLD }}>加護をひとつ</div>
                <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
                    {offer.map(id => <BoonCard key={id} id={id} onPick={() => takeBoon(id)} />)}
                    {!offer.length && <button onClick={() => { edit(s => { s.run!.gold += 30; }); setScr({ s: 'map' }); }} style={darkBtn()}>加護はもう満ちている ・ 金 30 をもらう</button>}
                </div>
            </div>
        </Shade>
    );

    const reward = (x: Extract<Scr, { s: 'reward' }>) => (
        <Shade>
            <div data-fr-reward style={panel}>
                <div style={{ fontFamily: serif, fontSize: 24, fontWeight: 900, color: GOLD, textAlign: 'center', letterSpacing: 4 }}>勝った</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                    {[`金 +${x.gold}`, x.heal ? `体力 +${Math.round(x.heal * 100)}%` : '', x.lvup ? `${MON[run!.party[0].k]?.name} Lv${leadLv}` : ''].filter(Boolean).map(t => (
                        <span key={t} style={{ fontSize: 13, fontWeight: 900, padding: '4px 12px', borderRadius: 99, background: 'rgba(246,200,95,.15)', border: '1px solid rgba(246,200,95,.5)' }}>{t}</span>
                    ))}
                </div>
                <div style={{ fontSize: 12, textAlign: 'center', marginTop: 12, color: 'rgba(255,248,226,.7)' }}>ひとつ持っていく</div>
                <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
                    {x.offer.map((w, i) => w.t === 'boon' ? <BoonCard key={i} id={w.id} onPick={() => takeReward(w)} /> : (
                        <button key={i} data-fr-take={w.t} onClick={() => takeReward(w)} style={{ ...darkBtn(w.t === 'mate' ? '#7BC47F' : '#4ADE80'), display: 'flex', gap: 12, alignItems: 'center', padding: 12 }}>
                            {w.t === 'mate' ? <img src={img(w.k)} alt="" style={{ width: 58, height: 58, objectFit: 'contain' }} /> : <div style={{ width: 58, height: 58, borderRadius: '50%', display: 'grid', placeItems: 'center', fontFamily: serif, fontSize: 24, fontWeight: 900, color: '#4ADE80', border: '2px solid #4ADE80' }}>癒</div>}
                            <span><b style={{ fontFamily: serif, fontSize: 17 }}>{w.t === 'mate' ? `${MON[w.k]?.name}が 仲間になりたそうだ` : '傷の手当て'}</b><span style={{ display: 'block', fontSize: 13, marginTop: 3 }}>{w.t === 'mate' ? '手持ちに加わる(このあいだだけ)' : 'みんなの体力が3割もどる'}</span></span>
                        </button>
                    ))}
                </div>
            </div>
        </Shade>
    );

    const end = (x: Extract<Scr, { s: 'end' }>) => (
        <Shade>
            <div data-fr-end style={{ ...panel, textAlign: 'center' }}>
                <div style={{ fontSize: 11, letterSpacing: 4, color: 'rgba(246,200,95,.8)' }}>{save.runs}回目の森</div>
                <div style={{ fontFamily: serif, fontSize: 28, fontWeight: 900, letterSpacing: 6, marginTop: 4, color: x.clear ? GOLD : '#FFF8E2' }}>{x.clear ? TX.ui.clear : TX.ui.fell}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 14 }}>
                    {[[TX.ui.reached, `${x.row}/${ROWS}`], ['当てた言葉', `${x.right}`], ['持ち帰った灯', `+${x.got}`]].map(([a, b]) => (
                        <div key={a} style={{ padding: '10px 2px', borderRadius: 10, background: 'rgba(255,255,255,.05)', border: '1px solid rgba(246,200,95,.25)' }}>
                            <div style={{ fontSize: 10, color: 'rgba(255,248,226,.6)' }}>{a}</div>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, color: GOLD }}>{b}</div>
                        </div>
                    ))}
                </div>
                <div style={{ fontSize: 12, marginTop: 12, color: 'rgba(255,248,226,.7)', lineHeight: 1.7 }}>拾った加護と仲間は、森に置いてきた。<br />相棒のLvと灯は残る。</div>
                <button data-fr-home onClick={() => goHome(x.clear)} style={{ ...goldBtn, width: '100%', marginTop: 14 }}>ホサクの家へ帰る</button>
            </div>
        </Shade>
    );

    const T = talk ? talk.lines[talk.i] : null;
    return (
        <div data-forest data-fr-scr={scr.s} style={{ position: 'fixed', inset: 0, overflowY: 'auto', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', background: '#0B0907' }}>
            <style>{CSS}</style>
            <div aria-hidden style={{ position: 'fixed', inset: 0, backgroundImage: 'url(/study-monster/map.webp)', backgroundSize: 'cover', backgroundPosition: '50% 40%', filter: scr.s === 'home' ? 'brightness(.42) saturate(.9)' : 'brightness(.5) saturate(1.05)' }} />
            <div aria-hidden style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 50% 30%, rgba(0,0,0,0), rgba(0,0,0,.55) 80%)' }} />
            <div style={{ position: 'relative', minHeight: '100%' }}>
                {scr.s === 'home' ? home() : <>{Hud()}{map()}</>}
            </div>
            {scr.s === 'event' && event(scr.ev)}
            {scr.s === 'shop' && shop(scr.sold)}
            {scr.s === 'rest' && rest()}
            {scr.s === 'boon' && boonPick(scr.offer, scr.text)}
            {scr.s === 'reward' && reward(scr)}
            {scr.s === 'end' && end(scr)}
            {scr.s === 'battle' && ask && run && (
                <Battle key={scr.n} kind={scr.kind === 'rival' ? 'rival' : scr.kind} soft={scr.kind === 'gym'} owner={scr.owner}
                    me={run.party.filter(m => m.hp > 0).slice(0, 3).map((m, i) => unit(m.k, i === 0 && m.k === run.party[0].k ? leadLv : m.lv))}
                    hp0={run.party.filter(m => m.hp > 0).slice(0, 3).map(m => m.hp)} mods={mods}
                    foe={scr.foe} bg="/study-monster/battle.webp" air="leaf" types={D.types} ask={ask}
                    strip={mix(POOL).slice(0, 7).map(k => ({ id: k, img: img(k) }))}
                    onDone={btDone} say={say} sfx={sfx} />
            )}
            {talk && T && (
                <div data-fr-talk onClick={() => { const n = talk.i + 1; if (n < talk.lines.length) setTalk({ ...talk, i: n }); else { const f = talk.then; setTalk(null); f?.(); } }} style={{ position: 'fixed', inset: 0, zIndex: 200, cursor: 'pointer', background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.75))' }}>
                    {T[0] !== 'narr' && FACE[T[0]] && <img key={T[0]} src={FACE[T[0]]} alt="" style={{ position: 'absolute', left: '50%', bottom: 150, transform: 'translateX(-50%)', height: 'min(52vh, 380px)', objectFit: 'contain', filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.7))', animation: 'fr-in .3s both' }} />}
                    <div style={{ position: 'absolute', left: 12, right: 12, bottom: 16, maxWidth: 520, margin: '0 auto', borderRadius: 16, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg, rgba(30,23,12,.97), rgba(11,9,7,.98))', padding: '14px 16px 16px', minHeight: 96, boxSizing: 'border-box' }}>
                        {nameOf(T[0]) && <div style={{ fontFamily: serif, fontWeight: 900, color: GOLD, fontSize: 14, marginBottom: 4 }}>{nameOf(T[0])}</div>}
                        <div key={talk.i} style={{ fontFamily: serif, fontSize: 16, lineHeight: 1.85, animation: 'fr-in .25s both', fontStyle: T[0] === 'narr' ? 'normal' : undefined, color: T[0] === 'narr' ? 'rgba(255,248,226,.85)' : '#FFF8E2' }}>{T[1]}</div>
                        <div style={{ position: 'absolute', right: 14, bottom: 8, fontSize: 10, color: 'rgba(255,248,226,.5)', animation: 'fr-glow 1.4s infinite' }}>{talk.i + 1}/{talk.lines.length}</div>
                    </div>
                </div>
            )}
        </div>
    );
}
